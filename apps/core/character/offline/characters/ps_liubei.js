import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	ps_liubei: {
		sex: "male",
		group: "shu",
		hp: 4,
		skills: ["pshuji", "pshoufa"],
	},
};

export const skill = {
	//风云际会刘备
	pshuji: {
		trigger: { global: "roundStart" },
		filter(event, player) {
			return game.hasPlayer(current => {
				if (current == player) {
					return false;
				}
				return !player.inRange(current) && !current.inRange(player);
			});
		},
		async cost(event, trigger, player) {
			event.result = await player
				.chooseTarget(get.prompt2(event.skill), (card, player, target) => {
					if (target == player) {
						return false;
					}
					return !player.inRange(target) && !target.inRange(player);
				})
				.set("ai", target => {
					const player = get.player();
					return -get.attitude(player, target) * (1 + target.countCards("h"));
				})
				.forResult();
		},
		async content(event, trigger, player) {
			const {
				targets: [target],
			} = event;
			if (target.countCards("h")) {
				const result = target.countCards("h") == 1 ? { bool: true, cards: target.getCards("h") } : await target.chooseCard(true, "h", `选择一张手牌赠予${get.translation(player)}`).forResult();
				if (result?.bool && result?.cards?.length) {
					await target.gift(result.cards, player);
				}
			}
			const effect = `${event.name}_effect`;
			player.addTempSkill(effect, "roundStart");
			target.addTempSkill(effect, "roundStart");
			player.markAuto(effect, [target]);
			target.markAuto(effect, [player]);
		},
		subSkill: {
			effect: {
				charlotte: true,
				onremove: true,
				trigger: { global: "phaseEnd" },
				filter(event, player) {
					return player.countDiscardableCards(player, "h") > 1 && game.hasPlayer(current => player.inRange(current) && player.getStorage("pshuji_effect").includes(current));
				},
				forced: true,
				popup: false,
				async content(event, trigger, player) {
					for (const target of game.filterPlayer(current => player.inRange(current) && player.getStorage(event.name).includes(current)).sortBySeat()) {
						if (!target.isIn() || player.countDiscardableCards(player, "h") < 2) {
							continue;
						}
						await player.chooseToDiscard("h", 2, true);
						await target.damage();
					}
				},
				intro: { content: "已和$陷入猜忌之中" },
			},
		},
	},
	pshoufa: {
		trigger: { source: "damageBegin1" },
		filter(event, player) {
			return player.countCards("h") < event.player.maxHp && player.getSeatNum() > event.player.getSeatNum();
		},
		usable: 1,
		async content(event, trigger, player) {
			await player.drawTo(trigger.player.maxHp);
		},
	},
};

export const translate = {
	ps_liubei: "风云刘备",
	ps_liubei_prefix: "风云",
	pshuji: "互忌",
	pshuji_info: "每轮开始时，你可以选择一名攻击范围内互不包含对方的其他角色，其赠予你一张手牌并与你获得以下效果直到本轮结束：本轮每名角色回合结束时，你与其攻击范围内包含对方的角色须弃置两张手牌对对方造成1点伤害。",
	pshoufa: "后发",
	pshoufa_info: "每回合限一次。当你对一名座次比你靠前的角色造成伤害时，你可以将手牌摸至其体力上限。",
};

export const characterTitle = {
	ps_liubei: "仁兵伐无道",
};

export const rank = "b";

export const rarity = "epic";
