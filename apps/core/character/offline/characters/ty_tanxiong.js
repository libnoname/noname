import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	ty_tanxiong: {
		sex: "male",
		group: "wu",
		hp: 4,
		skills: ["tylengjian", "tysheju"],
	},
};

export const skill = {
	//谭雄
	tylengjian: {
		trigger: {
			player: "useCardToTargeted",
		},
		filter(event, player) {
			if (event.card.name !== "sha") {
				return false;
			}
			return !player.getStorage("tylengjian").includes(event.target);
		},
		intro: {
			content: "本回合已对$使用过【杀】",
		},
		forced: true,
		logTarget: "target",
		async content(event, trigger, player) {
			const target = event.targets[0];
			if (!player.getStorage("tylengjian").length) {
				player.when({ global: "phaseEnd" }).step(async () => {
					player.unmarkSkill("tylengjian");
					delete player.storage.tylengjian;
				});
			}
			player.markAuto("tylengjian", target);
			if (player.inRange(target)) {
				const id = target.playerid;
				const map = trigger.getParent().customArgs;
				if (!map[id]) {
					map[id] = {};
				}
				if (typeof map[id].extraDamage !== "number") {
					map[id].extraDamage = 0;
				}
				map[id].extraDamage++;
			} else {
				trigger.getParent().directHit.push(target);
			}
		},
		mod: {
			targetInRange(card, player, target) {
				if (card.name === "sha" && !player.inRange(target)) {
					if (!player.getStorage("tylengjian").includes(target)) {
						return true;
					}
				}
			},
		},
	},
	tysheju: {
		trigger: { player: "useCardAfter" },
		filter(event, player) {
			if (event.card.name !== "sha") {
				return false;
			}
			return event.targets?.some(current => current.isIn() && current.countDiscardableCards(player, "he"));
		},
		async cost(event, trigger, player) {
			event.result = await player
				.chooseTarget(get.prompt2(event.skill), (card, player, target) => get.event().getTrigger().targets.includes(target) && target.countDiscardableCards(player, "he"))
				.set("ai", target => get.effect(target, { name: "guohe_copy2" }, get.player(), get.player()))
				.forResult();
		},
		async content(event, trigger, player) {
			const target = event.targets[0];
			const result = await player.discardPlayerCard(target, "he", true).forResult();
			if (!result?.bool || !result?.links?.length) {
				return;
			}
			const subtype = get.subtype(result.links[0]);
			if (subtype && ["equip3", "equip4", "equip6"].includes(subtype)) {
				return;
			}
			target.addTempSkill("tysheju_range");
			target.addMark("tysheju_range", 1, false);
			if (target.inRange(player)) {
				await target
					.chooseToUse(
						function (card, player, event) {
							if (get.name(card) !== "sha") {
								return false;
							}
							return lib.filter.filterCard.apply(this, arguments);
						},
						`是否对${get.translation(player)}使用一张杀？`
					)
					.set("targetRequired", true)
					.set("complexSelect", true)
					.set("complexTarget", true)
					.set("filterTarget", function (card, player, target) {
						if (target !== _status.event.sourcex && !ui.selected.targets.includes(_status.event.sourcex)) {
							return false;
						}
						return lib.filter.targetEnabled.apply(this, arguments);
					})
					.set("sourcex", player);
			}
		},
		subSkill: {
			range: {
				charlotte: true,
				onremove: true,
				mark: true,
				intro: { content: "本回合攻击范围+#" },
				mod: {
					attackFrom(from, to, distance) {
						return distance - from.countMark("tysheju_range");
					},
				},
			},
		},
	},
};

export const translate = {
	ty_tanxiong: "谭雄",
	tylengjian: "冷箭",
	tylengjian_info: "锁定技，你对攻击范围内/外的角色每回合首次使用【杀】的伤害+1/无距离限制且不能被响应。",
	tysheju: "射驹",
	tysheju_info: "当你使用【杀】结算结束后，你可以弃置其中一名目标角色的一张牌，若此牌不为坐骑牌，其本回合攻击范围+1，然后若其攻击范围内含有你，其可以对你使用一张【杀】。",
};

export const characterTitle = {
	ty_tanxiong: "暗箭难防",
};

export const rank = "b";

export const rarity = "rare";
