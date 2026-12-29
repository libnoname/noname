import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	old_handang: {
		sex: "male",
		group: "wu",
		hp: 4,
		skills: ["oldgongji", "oldjiefan"],
		dieAudios: ["handang"],
	},
};

export const skill = {
	oldgongji: {
		audio: "gongji",
		enable: ["chooseToUse", "chooseToRespond"],
		locked: false,
		filterCard: { type: "equip" },
		position: "hes",
		viewAs: {
			name: "sha",
			storage: { oldgongji: true },
		},
		viewAsFilter(player) {
			if (!player.countCards("hes", { type: "equip" })) {
				return false;
			}
		},
		prompt: "将一张装备牌当无距离限制的【杀】使用或打出",
		check(card) {
			var val = get.value(card);
			if (_status.event.name == "chooseToRespond") {
				return 1 / Math.max(0.1, val);
			}
			return 5 - val;
		},
		mod: {
			targetInRange(card) {
				if (card.storage && card.storage.oldgongji) {
					return true;
				}
			},
		},
		ai: {
			respondSha: true,
			skillTagFilter(player) {
				if (!player.countCards("hes", { type: "equip" })) {
					return false;
				}
			},
		},
	},
	oldjiefan: {
		audio: "jiefan",
		trigger: { player: "chooseToUseBegin" },
		filter(event, player) {
			return event.type == "dying" && _status.currentPhase !== player;
		},
		direct: true,
		clearTime: true,
		async content(event, trigger, player) {
			const list = [event.name, trigger.dying];
			await player
				.chooseToUse({
					filterCard(card, player, event) {
						if (get.name(card) != "sha") {
							return false;
						}
						// @ts-ignore
						return lib.filter.filterCard.apply(this, arguments);
					},
					prompt: get.prompt2(...list),
				})
				.set("targetRequired", true)
				.set("complexSelect", true)
				.set("complexTarget", true)
				.set("filterTarget", function (card, player, target) {
					if (target != _status.currentPhase && !ui.selected.targets.includes(_status.currentPhase)) {
						return false;
					}
					return lib.filter.filterTarget.apply(this, arguments);
				})
				.set("logSkill", list)
				.set("oncard", function () {
					_status.event.player.addTempSkill("oldjiefan_recover");
				})
				.set("custom", {
					add: {},
					replace: {
						window: () => {
							ui.click.cancel();
						},
					},
				});
		},
		ai: {
			save: true,
			order: 3,
			result: { player: 1 },
		},
		subSkill: {
			recover: {
				// audio:'jiefan',
				trigger: { source: "damageBegin2" },
				filter(event, player) {
					return event.getParent(4).name == "oldjiefan";
				},
				forced: true,
				popup: false,
				charlotte: true,
				async content(event, trigger, player) {
					trigger.cancel();
					const evt = event.getParent("_save");
					const card = { name: "tao", isCard: true };
					if (evt && evt.dying && player.canUse(card, evt.dying)) {
						await player.useCard({
							card: get.autoViewAs(card),
							targets: [evt.dying],
							skill: "oldjiefan_recover",
						});
					}
				},
			},
		},
	},
};

export const translate = {
	old_handang: "旧韩当",
	old_handang_prefix: "旧",
	oldgongji: "弓骑",
	oldgongji_info: "你可以将一张装备牌当做无距离限制的【杀】使用或打出。",
	oldjiefan: "解烦",
	oldjiefan_info: "当一名角色A于你的回合外处于濒死状态时，你可以对当前回合角色使用一张【杀】。当此【杀】造成伤害时，你防止此伤害，视为对A使用一张【桃】。",
};

export const characterTitle = {
	old_handang: "冠军太守",
};

export const rank = "d";
