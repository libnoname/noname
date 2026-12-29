import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	tw_yujin: {
		sex: "male",
		group: "qun",
		hp: 4,
		skills: ["xinzhenjun"],
	},
};

export const skill = {
	xinzhenjun: {
		audio: 2,
		trigger: {
			player: "phaseUseBegin",
		},
		filter(event, player) {
			return player.hasCards("he");
		},
		async cost(event, trigger, player) {
			event.result = await player
				.chooseCardTarget({
					filterCard: true,
					filterTarget: lib.filter.notMe,
					position: "he",
					prompt: get.prompt2(event.skill),
					ai1: card => {
						const player = _status.event.player;
						if (card.name === "sha" && get.color(card) === "red") {
							if (game.players.some(current => current !== player && get.attitude(player, current) > 0 && current.hasValueTarget(card))) {
								return 7;
							}
							return 0;
						}
						return 7 - get.value(card);
					},
					ai2: target => {
						const player = _status.event.player;
						const card = ui.selected.cards[0];
						const att = get.attitude(player, target);
						if (get.value(card) < 0) {
							return -att * 2;
						}
						if (target.hasCards("h", { name: "sha", color: "red" }) || target.hasSkill("wusheng") || target.hasSkill("new_rewusheng") || target.hasSkill("wushen") || (card.name === "sha" && get.color(card) === "red" && target.hasValueTarget(card))) {
							return att * 2;
						}
						let eff = 0;
						game.countPlayer(current => {
							if (target !== current && get.distance(target, current, "attack") > 1) {
								return;
							}
							const eff2 = get.damageEffect(current, player, player);
							if (eff2 > eff) {
								eff = eff2;
							}
						});
						if (att > 0 && eff > 0) {
							eff += 2 * att;
						}
						return eff;
					},
				})
				.forResult();
		},
		async content(event, trigger, player) {
			const target = event.targets[0];
			await player.give(event.cards, target);
			const useResult = await target
				.chooseToUse({
					filterCard: (card, player, event) => {
						return get.name(card) === "sha" && get.color(card) !== "black" && lib.filter.cardEnabled(card, player, event);
					},
					prompt: `请使用一张不为黑色的【杀】，否则${get.translation(player)}可以对你或你攻击范围内的一名其他角色造成1点伤害`,
				})
				.forResult();
			if (useResult.bool) {
				let num = 1;
				game.countPlayer2(current => {
					current.getHistory("damage", evt => {
						if (evt.getParent(evt.notLink() ? 4 : 8) === event) {
							num += evt.num;
						}
					});
				});
				await player.draw(num);
				return;
			}
			const targetResult = await player
				.chooseTarget({
					prompt: `是否对${get.translation(target)}或其攻击范围内的一名角色造成1点伤害？`,
					filterTarget: (card, player, target) => target === _status.event.targetx || _status.event.targetx.inRange(target),
					ai: target => {
						const player = _status.event.player;
						return get.damageEffect(target, player, player);
					},
				})
				.set("targetx", target)
				.forResult();
			if (targetResult.bool) {
				player.line(targetResult.targets);
				await targetResult.targets[0].damage({ nocard: true });
			}
		},
	},
};

export const translate = {
	tw_yujin: "SP于禁",
	tw_yujin_prefix: "SP",
	xinzhenjun: "镇军",
	xinzhenjun_info: "出牌阶段开始时，你可以将一张牌交给一名其他角色，令其选择是否使用一张不为黑色的【杀】。若其选择是，则你于此【杀】结算完成后摸X+1张牌（X为此【杀】造成的伤害总点数）。若其选择否，则你可以对其或其攻击范围内的一名其他角色造成1点伤害。",
	"#xinzhenjun1": "将怀其威，则镇其军。",
	"#xinzhenjun2": "治军之道，得之于严。",
	"#tw_yujin:die": "今即命归九泉，何颜……",
};

export const characterTitle = {
	tw_yujin: "逐皋定乱",
};

export const rank = "am";

export const rarity = "epic";
