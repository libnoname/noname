import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	lx_guanqiujian: {
		sex: "male",
		group: "wei",
		hp: 4,
		skills: ["lxcuizhen", "lxkuili"],
		dieAudios: ["mb_sp_guanqiujian"],
		names: "毌丘|俭",
	},
};

export const skill = {
	//毌丘俭
	lxcuizhen: {
		audio: "mbcuizhen",
		trigger: { player: "phaseBegin" },
		filter(event, player) {
			return player.hasCards("he", card => get.type(card) == "equip");
		},
		async cost(event, trigger, player) {
			event.result = await player
				.chooseToDiscard({
					prompt: get.prompt2(event.skill),
					filterCard(card) {
						return get.type(card) == "equip";
					},
					selectCard: [1, Infinity],
					position: "he",
					check(card) {
						return 6 - get.value(card);
					},
					chooseonly: true,
				})
				.forResult();
		},
		async content(event, trigger, player) {
			const { cards } = event;
			await player.modedDiscard({ cards });
			const num = cards.length,
				subtypes = cards.map(card => get.subtype(card)).unique();
			if (!game.hasPlayer(current => subtypes.concat(["equip1"]).some(subtype => current.hasEnabledSlot(subtype)))) {
				return;
			}
			const result = await player
				.chooseButtonTarget({
					createDialog: [
						"摧阵：请选择一项",
						[
							[
								["one", `废除一名角色的${get.translation(subtypes)}栏`],
								["two", `废除至多${get.cnNumber(num)}名角色的武器栏`],
							],
							"textbutton",
						],
					],
					complexSelect: true,
					forced: true,
					filterTarget(card, player, target) {
						const link = ui.selected.buttons?.[0]?.link;
						if (link == "one") {
							return get.event().subtypes.some(subtype => target.hasEnabledSlot(subtype));
						}
						return target.hasEnabledSlot("equip1");
					},
					selectTarget() {
						const link = ui.selected.buttons?.[0]?.link;
						if (link == "one") {
							return 1;
						}
						return [1, get.event().num];
					},
					ai1(button) {
						return 1 + Math.random();
					},
					ai2(target) {
						return -get.attitude(get.player(), target);
					},
				})
				.set("subtypes", subtypes)
				.set("num", num)
				.forResult();
			if (result?.bool && result.targets?.length && result.links?.length) {
				const targets = result.targets.sortBySeat(),
					link = result.links[0];
				player.line(targets);
				if (link == "one") {
					await targets[0].disableEquip(subtypes);
				} else {
					await game.doAsyncInOrder(targets, async target => {
						await target.disableEquip(["equip1"]);
					});
				}
			}
		},
		group: "lxcuizhen_draw",
		subSkill: {
			draw: {
				audio: "lxcuizhen",
				forced: true,
				locked: false,
				trigger: { player: "phaseDrawBegin2" },
				filter(event, player) {
					return !event.numFixed && game.hasPlayer(current => current.hasDisabledSlot());
				},
				async content(event, trigger, player) {
					const num = Math.min(
						3,
						game.countPlayer(current => current.hasDisabledSlot())
					);
					trigger.num += num;
				},
			},
		},
	},
	lxkuili: {
		audio: "mbkuili",
		forced: true,
		trigger: { player: "damageEnd" },
		filter(event, player) {
			return event.source?.isIn() && event.source.hasDisabledSlot();
		},
		logTarget: "source",
		async content(event, trigger, player) {
			const target = event.targets[0];
			await target.chooseToEnable();
		},
	},
};

export const translate = {
	lx_guanqiujian: "PE毌丘俭",
	lx_guanqiujian_prefix: "PE",
	lxcuizhen: "摧阵",
	lxcuizhen_info: "回合开始时，你可弃置任意张装备牌，然后选择一项：1.废除一名角色对应副类别的装备栏；2.废除至多等量名角色的武器栏。摸牌阶段，你额外摸X张牌（X为场上被废除装备栏的角色数且至多为3）。",
	lxkuili: "溃离",
	lxkuili_info: "锁定技，当你受到伤害后，若伤害来源有装备栏被废除，其选择一个恢复。",
};

export const characterTitle = {
	lx_guanqiujian: "才识拔干",
};

export const rank = "bp";

export const rarity = "rare";
