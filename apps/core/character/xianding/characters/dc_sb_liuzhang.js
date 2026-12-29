import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	dc_sb_liuzhang: {
		sex: "male",
		group: "qun",
		hp: 3,
		skills: ["dcsbjutu", "dcsbrenshan", "dcsbyizhi"],
	},
};

export const skill = {
	//谋刘璋
	dcsbjutu: {
		audio: 2,
		trigger: {
			player: "damageBegin4",
			global: "phaseEnd",
		},
		filter(event, player) {
			if (event.name === "phase") {
				return !player.hasHistory("damage") && player.countCards("h") <= player.getHp();
			}
			return player.countCards("h") > player.getHp() && player.countDiscardableCards(player, "he", { color: "red" });
		},
		async cost(event, trigger, player) {
			if (trigger.name === "phase") {
				event.result = await player.chooseBool(get.prompt(event.skill), `摸两张牌`).set("choice", true).forResult();
			} else {
				event.result = await player
					.chooseToDiscard(get.prompt(event.skill), "弃置一张红色牌防止该伤害", { color: "red" }, "chooseonly")
					.set("ai", card => {
						const { player, source, nature } = get.event().getTrigger();
						if (get.damageEffect(player, source, player, nature) < 0) {
							return 7 - get.value(card);
						}
						return 0;
					})
					.forResult();
			}
		},
		async content(event, trigger, player) {
			if (trigger.name === "phase") {
				await player.draw(2);
			} else {
				const { cards } = event;
				await player.modedDiscard(cards);
				trigger.cancel();
			}
		},
	},
	dcsbrenshan: {
		audio: 2,
		usable(skill, player) {
			return player.getHp();
		},
		trigger: {
			player: "gainAfter",
			global: "loseAsyncAfter",
		},
		filter(event, player) {
			return event.getParent(2).name !== "dcsbrenshan" && event.getg?.(player)?.length;
		},
		check(event, player) {
			return game.hasPlayer(target => target !== player && target.countCards("h") <= player.countCards("h") + 1 && get.attitude(player, target) > 0);
		},
		async content(event, trigger, player) {
			await player.draw();
			const targets = game.filterPlayer(target => target !== player && target.countCards("h") <= player.countCards("h"));
			if (player.countCards("he") > 0 && targets.length > 0) {
				const result = await player
					.chooseCardTarget({
						prompt: "仁善：将一张牌交给一名手牌数不大于你的其他角色",
						filterCard: true,
						forced: true,
						position: "he",
						filterTarget(card, player, target) {
							return get.event().targets.includes(target);
						},
						targets: targets,
						ai1(card) {
							return 1 / Math.max(0.1, get.value(card));
						},
						ai2(target) {
							const player = get.player();
							let att = get.attitude(player, target);
							if (target.hasSkillTag("nogain")) {
								att /= 9;
							}
							return 4 + att;
						},
					})
					.forResult();
				if (result?.cards?.length && result.targets?.length) {
					const {
						targets: [target],
						cards,
					} = result;
					player.line(target);
					await player.give(cards, target);
				}
			}
		},
	},
	dcsbyizhi: {
		audio: 2,
		zhuSkill: true,
		enable: "phaseUse",
		usable: 1,
		viewAs: {
			name: "wugu",
			isCard: true,
		},
		viewAsFilter(player) {
			return game.hasPlayer(target => target.group === "qun");
		},
		filterTarget(card, player, target) {
			return target.group === "qun";
		},
		filterCard: () => false,
		selectCard: 0,
	},
};

export const translate = {
	dc_sb_liuzhang: "新杀谋刘璋",
	dc_sb_liuzhang_prefix: "新杀谋",
	dcsbjutu: "据土",
	dcsbjutu_info: "若你手牌数大于体力值，当你受到伤害时，你可以弃置一张红色牌防止该伤害。每回合结束时，若你本回合未受到过伤害且手牌数不大于体力值，你可以摸两张牌。",
	dcsbrenshan: "仁善",
	dcsbrenshan_info: "每回合限X次，你不以此法获得牌后，你可以摸一张牌并交给一名手牌数不大于你的其他角色一张牌（X为你的体力值）。",
	dcsbyizhi: "益治",
	dcsbyizhi_info: "主公技，出牌阶段限一次，你可以视为对群势力角色使用一张【五谷丰登】。",
	"#dcsbjutu1": "蜀川岁岁熟，何必起刀兵？",
	"#dcsbjutu2": "益州天府之国，不知何为饥馑。",
	"#dcsbrenshan1": "既有宗族之情，何虑天下之争？",
	"#dcsbrenshan2": "善者不为人所欺，必有春风来报。",
	"#dcsbyizhi1": "此岁丰稔，当与诸君共浮一大白！",
	"#dcsbyizhi2": "凡入我益州之士，皆为我座上之宾。",
	"#dc_sb_liuzhang:die": "沃土养懦骨，一夕照胆寒。",
};

export const characterTitle = {
	dc_sb_liuzhang: "半圭黯暗",
};

export const rank = "bp";

export const rarity = "rare";
