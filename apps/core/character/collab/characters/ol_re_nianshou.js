import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	ol_re_nianshou: {
		sex: "male",
		group: "qun",
		hp: 4,
		skills: ["olsuizhong", "olnianyi", "dchuace", "olfuyou"],
	},
};

export const skill = {
	//粘兽
	olsuizhong: {
		trigger: { player: "damageEnd" },
		filter(event, player) {
			return player.getHp() <= 1 && player.getHistory("damage").indexOf(event) === 0;
		},
		forced: true,
		async content(event, trigger, player) {
			lib.skill.olsuizhong?.changeSkin(player, event.name);
			await player.recover();
			const targets = game
				.filterPlayer(target => {
					if (target === player) return false;
					return get.mode() === "identity" || player.getEnemies().includes(target);
				})
				.sortBySeat();
			if (targets.length > 0) {
				player.line(targets);
				for (const target of targets) {
					await player.discardPlayerCard(target, "h", true);
				}
			}
		},
		changeSkin(player, name) {
			player.storage[name] = true;
			const num = player.storage.olsuizhong + player.storage.olsuizhong + player.storage.olfuyou - 1;
			if (num > 0) {
				player.changeSkin({ characterName: "ol_re_nianshou" }, `ol_re_nianshou_level${num}`);
			}
		},
	},
	olnianyi: {
		mod: {
			targetInRange(card, player) {
				if (card) {
					return true;
				}
			},
		},
		trigger: {
			player: "phaseZhunbeiBegin",
			global: "phaseAfter",
		},
		filter(event, player) {
			if (event.name === "phaseZhunbei") {
				return player.countDiscardableCards(player, "j") > 0;
			}
			if (
				event.player === player ||
				!game.hasPlayer(target => {
					if (target === player) return false;
					return get.mode() === "identity" || player.getEnemies().includes(target);
				})
			) {
				return false;
			}
			let num = 0;
			player.getHistory("lose", evt => {
				num += evt.cards2.length;
			});
			return num >= 3;
		},
		logTarget(event, player) {
			return event.name === "phase"
				? game
						.filterPlayer(target => {
							if (target === player) return false;
							return get.mode() === "identity" || player.getEnemies().includes(target);
						})
						.sortBySeat()
				: [player];
		},
		forced: true,
		async content(event, trigger, player) {
			lib.skill.olsuizhong?.changeSkin(player, event.name);
			if (trigger.name === "phaseZhunbei") {
				await player.discard(player.getDiscardableCards(player, "j").randomGets(2));
			} else {
				for (const target of event.targets) {
					await target.damage();
				}
			}
		},
	},
	olfuyou: {
		trigger: {
			player: "useCard",
			source: "damageSource",
		},
		filter(event, player) {
			if (event.name === "damage" && event.getParent().type !== "card") {
				return false;
			}
			if (get.color(event.card) !== "red" || get.type(event.card) !== "trick") {
				return false;
			}
			return event.name === "useCard" ? lib.skill.dcshixian?.filterx(event) : !player.hasSkill("olfuyou_used");
		},
		forced: true,
		async content(event, trigger, player) {
			lib.skill.olsuizhong?.changeSkin(player, event.name);
			if (trigger.name === "useCard") {
				trigger.effectCount++;
				game.log(trigger.card, "额外结算一次");
			} else {
				player.addTempSkill("olfuyou_used");
				await player.draw();
			}
		},
		subSkill: {
			used: { charlotte: true },
		},
	},
};

export const translate = {
	ol_re_nianshou: "年兽",
	olsuizhong: "岁终",
	olnianyi: "年裔",
	olfuyou: "福佑",
	olfuyou_info: "锁定技。①你使用红色普通锦囊牌额外结算一次。②每回合限一次，你使用红色普通锦囊牌造成伤害后，你摸一张牌。",
};

export const characterTitle = {
	ol_re_nianshou: "凶兽",
};
