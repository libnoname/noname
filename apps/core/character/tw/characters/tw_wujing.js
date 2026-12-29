import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	tw_wujing: {
		sex: "male",
		group: "wu",
		hp: 4,
		skills: ["twfenghan", "twcongji"],
		dieAudios: ["wujing"],
	},
};

export const skill = {
	//吴景
	twfenghan: {
		audio: "liubing",
		trigger: { player: "useCardToPlayered" },
		usable: 1,
		filter(event, player) {
			return event.isFirstTarget && event.targets.length > 0 && (event.card.name == "sha" || (get.type(event.card, null, false) == "trick" && get.tag(event.card, "damage") > 0));
		},
		async cost(event, trigger, player) {
			const num = trigger.targets.length;
			event.result = await player
				.chooseTarget([1, num], get.prompt(event.name.slice(0, -5)), `令至多${get.cnNumber(num)}名角色各摸一张牌`)
				.set("ai", target => {
					return Math.sqrt(5 - Math.min(4, target.countCards("h"))) * get.attitude(get.player(), target) * (target.hasSkillTag("nogain") ? 0.1 : 1);
				})
				.forResult();
		},
		async content(event, trigger, player) {
			await game.asyncDraw(event.targets.sortBySeat());
			await game.delayx();
		},
	},
	twcongji: {
		audio: "heji",
		trigger: {
			player: "loseAfter",
			global: "loseAsyncAfter",
		},
		filter(event, player) {
			if (player === _status.currentPhase || event.type !== "discard" || event.getlx === false || !game.hasPlayer(current => current !== player)) {
				return false;
			}
			const evt = event.getl(player);
			for (const card of evt.cards2) {
				if (get.color(card, player) === "red" && get.position(card, true) === "d") {
					return true;
				}
			}
			return false;
		},
		async cost(event, trigger, player) {
			const cards = trigger.getl(player).cards2.filter(card => get.color(card, player) === "red" && get.position(card, true) === "d");
			const goon = game.hasPlayer(current => current !== player && get.attitude(player, current) > 0);
			const buttonResult = await player
				.chooseButton({
					createDialog: ["从击：选择任意张牌交给其他角色", cards],
					selectButton: [1, cards.length],
					ai: button => (goon ? get.value(button.link) : button.link.name === "du" ? 1 : 0),
				})
				.forResult();
			if (!buttonResult.bool) {
				event.result = { bool: false };
				return;
			}

			const selectedCards = buttonResult.links;
			const targetResult = await player
				.chooseTarget({
					prompt: "选择一名角色获得以下牌：",
					prompt2: get.translation(selectedCards),
					forced: true,
					filterTarget: lib.filter.notMe,
					ai(target) {
						if (selectedCards[0].name === "du") {
							return -get.attitude(player, target);
						}
						let att = get.attitude(player, target);
						if (att <= 0) {
							return 0;
						}
						if (target.hasSkillTag("nogain")) {
							att /= 10;
						}
						if (target.hasJudge("lebu")) {
							att /= 4;
						}
						return get.value(selectedCards, target) * att;
					},
				})
				.forResult();
			event.result = {
				bool: targetResult.bool,
				cards: selectedCards,
				targets: targetResult.targets,
			};
		},
		async content(event, trigger, player) {
			await event.targets[0].gain({
				cards: event.cards,
				animate: "gain2",
			});
		},
	},
};

export const translate = {
	tw_wujing: "TW吴景",
	tw_wujing_prefix: "TW",
	twfenghan: "锋捍",
	twfenghan_info: "每回合限一次。当你使用【杀】或伤害类锦囊牌指定第一个目标后，你可令至多X名角色各摸一张牌（X为此牌的目标数）。",
	twcongji: "从击",
	twcongji_info: "当你的红色牌于回合外因弃置而进入弃牌堆后，你可令一名其他角色获得这些牌。",
};

export const characterTitle = {
	tw_wujing: "坚攻勉策",
};

export const rank = "s";

export const rarity = "legend";
