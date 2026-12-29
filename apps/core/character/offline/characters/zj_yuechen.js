import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	zj_yuechen: {
		sex: "male",
		group: "wei",
		hp: 4,
		skills: ["zj_porui"],
		dieAudios: ["yuechen"],
	},
};

export const skill = {
	zj_porui: {
		audio: "dcporui",
		trigger: {
			global: "phaseJieshuBegin",
		},
		filter(event, player) {
			if (player === event.player) {
				return false;
			}
			if (player.countMark("zj_porui_round") >= 2 || player.countCards("he") <= 1) {
				return false;
			}
			return game.hasPlayer(current => {
				if (current === player) {
					return false;
				}
				return current.hasHistory("lose", evt => evt.cards2.length > 0);
			});
		},
		async cost(event, trigger, player) {
			const map = new Map();
			game.countPlayer(current => {
				if (current === player) {
					return false;
				}
				const num = current.getHistory("lose").reduce((sum, evt) => {
					if (evt?.cards2?.length) {
						return sum + evt.cards2.length;
					}
					return sum;
				}, 1);
				map.set(current, Math.min(5, num));
			});
			event.result = await player
				.chooseCardTarget({
					prompt: get.prompt2(event.skill),
					filterCard(card, player) {
						return lib.filter.cardDiscardable(card, player, "zj_porui");
					},
					selectCard: 2,
					position: "he",
					filterTarget(card, player, target) {
						const { map } = get.event();
						if (map.has(target) && map.get(target) > 1) {
							target.prompt(`破锐${map.get(target)}`);
							return true;
						}
						return false;
					},
					complexTarget: true,
					ai1(card) {
						return 7 - get.value(card);
					},
					ai2(target) {
						const { player, map } = get.event();
						const num = map.get(target);
						let eff = get.effect(target, { name: "sha" }, player, player);
						if (num > 1 && eff !== 0) {
							eff -= (10 / target.getHp()) * Math.pow(2, num);
						}
						return eff * num;
					},
				})
				.set("map", map)
				.forResult();
		},
		async content(event, trigger, player) {
			player.addTempSkill("zj_porui_round", "roundStart");
			player.addMark("zj_porui_round", 1, false);
			const {
				cards,
				targets: [target],
			} = event;
			await player.modedDiscard(cards);
			const num = Math.min(
				5,
				target.getHistory("lose").reduce((sum, evt) => {
					if (evt?.cards2?.length) {
						return sum + evt.cards2.length;
					}
					return sum;
				}, 1)
			);
			let count = 0;
			while (count < num) {
				count++;
				const card = new lib.element.VCard({ name: "sha", isCard: true });
				if (target?.isIn() && player.canUse(card, target, false)) {
					await player.useCard(card, target);
				}
			}
		},
		subSkill: {
			round: { charlotte: true, onremove: true },
		},
		ai: {
			expose: 0.4,
			threaten: 3.8,
		},
	},
};

export const translate = {
	zj_yuechen: "智将乐綝",
	zj_yuechen_prefix: "智将",
	zj_porui: "破锐",
	zj_porui_info: "每轮限两次，其他角色的结束阶段，你可以弃置两张牌并选择一名本回合失去过牌的角色，视为对其使用X+1张【杀】（X为其本回合失去过的牌数且至多为5）。",
};

export const characterTitle = {
	zj_yuechen: "广昌亭侯",
};

export const rank = "bp";

export const rarity = "rare";
