import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	std_nanhualaoxian: {
		sex: "male",
		group: "qun",
		hp: 3,
		skills: ["stdxianlu", "stdtianshu"],
		name: "null|null",
	},
};

export const skill = {
	//标南华老仙
	stdxianlu: {
		enable: "phaseUse",
		usable: 1,
		filter(event, player) {
			return game.hasPlayer(target => target.countCards("e", { type: "equip" }));
		},
		filterTarget(card, player, target) {
			return target.countCards("e", { type: "equip" });
		},
		async content(event, trigger, player) {
			const target = event.targets[0];
			if (!target.countCards("e", { type: "equip" })) {
				return false;
			}
			const result = await player.discardPlayerCard(target, "e", true, card => get.type(card) == "equip").forResult();
			if (result?.cards) {
				const card = result.cards[0];
				if (get.color(card, false) == "red") {
					if (player.canAddJudge("lebu")) {
						await player.addJudge("lebu", [card]);
					}
					await target.damage();
				}
			}
		},
		ai: {
			order: 8,
			result: {
				target(player, target, card) {
					return -1 / target.countCards("e");
				},
			},
		},
	},
	stdtianshu: {
		mod: {
			maxHandcard(player, num) {
				return num + game.countGroup() - 1;
			},
		},
	},
};

export const translate = {
	std_nanhualaoxian_prefix: "标",
	stdxianlu: "仙箓",
	stdxianlu_info: "出牌阶段限一次，你可以弃置一名角色场上的一张装备牌，若此牌为红色，你将此牌当【乐不思蜀】置于你的判定区内并对其造成1点伤害。",
	stdtianshu: "天书",
	stdtianshu_info: "锁定技，你的手牌上限+X（X为当前势力数-1）。",
};

export const characterTitle = {
	std_nanhualaoxian: "祓炁除煞",
};

export const rank = "bm";

export const rarity = "rare";
