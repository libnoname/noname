import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	zj_lukang: {
		sex: "male",
		group: "wu",
		hp: 4,
		skills: ["drlt_qianjie", "zj_jueyan", "zj_huairou"],
		dieAudios: ["lukang"],
		clans: ["吴郡陆氏"],
	},
};

export const skill = {
	//陆抗
	zj_jueyan: {
		audio: "drlt_jueyan",
		enable: "phaseUse",
		usable: 1,
		filter(event, player) {
			return player.hasEnabledSlot(1) || player.hasEnabledSlot(2) || player.hasEnabledSlot(5) || player.hasEnabledSlot("horse");
		},
		async content(event, trigger, player) {
			const { control } = await player
				.chooseToDisable(true)
				.set("ai", (event, player, list) => {
					if (list.includes("equip2")) {
						return "equip2";
					}
					if (list.includes("equip1") && player.countCards("h", card => get.name(card, player) === "sha" && player.hasUseTarget(card)) - player.getCardUsable("sha") > 1) {
						return "equip1";
					}
					if (list.includes("equip5") && player.countCards("h", card => get.type2(card, player) === "trick" && player.hasUseTarget(card)) > 1) {
						return "equip5";
					}
				})
				.forResult();
			switch (control) {
				case "equip1":
					player.addTempSkill("zj_jueyan_limit");
					break;
				case "equip2": {
					await player.draw(3);
					const evt = event.getParent("phase", true);
					if (evt?.player === player) {
						for (const [index, phase] of evt.phaseList.entries()) {
							if (index < evt.num) {
								continue;
							}
							if (phase.startsWith("phaseDiscard")) {
								evt.phaseList[index] = phase.replace("phaseDiscard", `skipDiscard-${event.name}`);
							}
						}
					}
					break;
				}
				case "equip3_4":
					player.addTempSkill("zj_jueyan_distance");
					break;
				case "equip5":
					await player.addTempSkills("rejizhi");
					break;
			}
		},
		ai: {
			order: 13,
			result: {
				player(player) {
					if (player.hasEnabledSlot("equip2")) {
						return 1;
					}
					if (player.hasEnabledSlot("equip1") && player.countCards("h", card => get.name(card, player) === "sha" && player.hasValueTarget(card)) - player.getCardUsable("sha") > 1) {
						return 1;
					}
					if (player.hasEnabledSlot("equip5") && player.countCards("h", card => get.type2(card, player) === "trick" && player.hasUseTarget(card)) > 1) {
						return 1;
					}
					return -1;
				},
			},
		},
		derivation: "rejizhi",
		subSkill: {
			limit: {
				mod: {
					cardUsable: () => Infinity,
				},
				mark: true,
				marktext: "决",
				charlotte: true,
				locked: false,
				intro: {
					name: "决堰 - 武器",
					content: "本回合使用牌无次数限制",
				},
			},
			distance: {
				trigger: {
					player: "useCard",
				},
				forced: true,
				async content(event, trigger, player) {
					trigger.directHit.addArray(game.players);
				},
				mod: {
					targetInRange: () => true,
				},
				mark: true,
				marktext: "决",
				charlotte: true,
				locked: false,
				intro: {
					name: "决堰 - 坐骑",
					content: "本回合使用牌无距离限制且不可被响应",
				},
			},
		},
	},
	zj_huairou: {
		audio: "drlt_huairou",
		enable: "phaseUse",
		position: "he",
		filter(event, player) {
			return player.hasCard(card => get.info("zj_huairou").filterCard(card, player), "he");
		},
		filterCard(card, player) {
			return get.type(card) === "equip" && player.canRecast(card);
		},
		check(card) {
			if (get.position(card) === "e") {
				return 0.5 - get.value(card, get.player());
			}
			if (!get.player().hasEquipableSlot(get.subtype(card))) {
				return 5;
			}
			return 3 - get.value(card);
		},
		async content(event, trigger, player) {
			const next = player.recast(event.cards).set("skill", event.name);
			await next;
			if (
				game
					.getGlobalHistory("everything", evt => {
						if (evt.name !== "recast") {
							return false;
						}
						return evt.player === player && evt.skill === event.name;
					})
					.indexOf(next) !== 0
			) {
				return;
			}
			const cards = get.inpileVCardList(info => info[0] === "trick" && player.hasUseTarget(info[2]));
			if (!cards?.length) {
				return;
			}
			const result = await player
				.chooseButton(["怀柔：是否视为使用一张普通锦囊牌？", [cards, "vcard"]])
				.set("ai", button => get.player().getUseValue(button.link[2]))
				.forResult();
			if (result?.bool) {
				const card = new lib.element.VCard({ name: result.links[0][2], isCard: true });
				if (player.hasUseTarget(card)) {
					await player.chooseUseTarget(card, true);
				}
			}
		},
		discard: false,
		lose: false,
		delay: false,
		ai: {
			order: 10,
			result: {
				player: 1,
			},
		},
	},
};

export const translate = {
	zj_lukang: "智将陆抗",
	zj_lukang_prefix: "智将",
	zj_jueyan: "决堰",
	zj_jueyan_info: `出牌阶段限一次，你可以废除一种装备栏，并执行对应效果：武器栏，本回合使用牌无次数限制；防具栏：摸三张牌并跳过本回合弃牌阶段；坐骑栏：本回合使用牌无距离限制且不可被响应；宝物栏：本回合获得${get.poptip("rejizhi")}。`,
	zj_huairou: "怀柔",
	zj_huairou_info: "出牌阶段，你可以重铸一张装备牌，若为本回合首次以此法重铸牌，你可以视为使用一张普通锦囊牌。",
};

export const characterTitle = {
	zj_lukang: "社稷之瑰宝",
};

export const rank = "am";

export const rarity = "epic";
