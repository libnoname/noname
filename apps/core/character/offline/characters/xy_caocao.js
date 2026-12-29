import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	xy_caocao: {
		sex: "male",
		group: "wei",
		hp: 4,
		skills: ["xy_shengju", "xy_mintong"],
	},
};

export const skill = {
	//曹操
	xy_shengju: {
		forced: true,
		mod: {
			cardUsable(card, player, num) {
				if (get.name(card) === "sha") {
					return Math.min(
						5,
						game.countPlayer(current => current.group === "wei")
					);
				}
			},
			attackRange(player, num) {
				return Math.min(
					5,
					game.countPlayer(current => current.group === "wei")
				);
			},
		},
		trigger: { player: "phaseDrawBegin2" },
		filter(event, player) {
			return !event.numFixed;
		},
		async content(event, trigger, player) {
			trigger.num = Math.min(
				5,
				game.countPlayer(current => current.group === "wei")
			);
		},
	},
	xy_mintong: {
		trigger: { global: "useCardAfter" },
		usable: 1,
		check(event, player) {
			return get.effect(event.player, { name: "sha" }, player, player) > 0;
		},
		filter(event, player) {
			if (!get.is.damageCard(event.card) || event.targets?.length !== 1) {
				return false;
			}
			if (event.targets[0].group !== "wei") {
				return false;
			}
			const card = get.autoViewAs({ name: "sha", isCard: true });
			return player.canUse(card, event.player, false);
		},
		logTarget: "player",
		async content(event, trigger, player) {
			const sha = get.autoViewAs({ name: "sha", isCard: true });
			if (!player.canUse(sha, trigger.player, false)) {
				return;
			}
			player.useCard(sha, trigger.player, false);
		},
	},
};

export const translate = {
	xy_caocao_prefix: "徐兖",
	xy_caocao: "徐兖曹操",
	xy_shengju: "笙聚",
	xy_shengju_info: "锁定技，你的摸牌阶段摸牌数，攻击范围，每回合使用【杀】的次数改为X（X为场上魏势力角色数且至多为5）。",
	xy_mintong: "悯恸",
	xy_mintong_info: "每回合限一次，当一名角色对另一名魏势力角色使用仅指定一名角色的伤害牌结算结束后，你可视为对其使用一张【杀】。",
};

export const characterTitle = {
	xy_caocao: "与兵血仇",
};

export const rank = "c";

export const rarity = "rare";
