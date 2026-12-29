import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	scl_sunhanhua: {
		sex: "female",
		group: "wu",
		hp: 3,
		skills: ["scls_chongxu", "scls_miaojian", "scls_lianhua"],
		dieAudios: ["sunhanhua"],
	},
};

export const skill = {
	scls_chongxu: {
		audio: "chongxu",
		enable: "phaseUse",
		usable: 1,
		async content(event, trigger, player) {
			const cards = get.cards(3, true);
			await player.showCards(cards, `${get.translation(player)}发动了【冲虚】`);
			const {
				bool,
				links: [card],
			} = await player
				.chooseCardButton("冲虚：选择要获得的牌", true, cards)
				.set("ai", button => {
					const color = get.color(button.link);
					const need = get.event().color;
					if (need && color !== need) {
						return 0.1;
					}
					return get.buttonValue(button);
				})
				.set(
					"color",
					(() => {
						if (!player.hasSkill("scls_chongxu_lianhua")) {
							if (
								player.hp < 2 ||
								(player.hp + player.hujia < 3 &&
									!player.hasCard(i => {
										const name = get.name(i, player);
										return name === "shan" || name === "tao";
									})) ||
								get.threaten(player) > 2
							) {
								return "red";
							}
						}
						if (!player.hasSkill("scls_chongxu_miaojian")) {
							if (player.canUse({ name: "wuzhong" }, player)) {
								return "black";
							}
						}
						return false;
					})()
				)
				.forResult();
			if (!bool) {
				return;
			}
			const skill = get.color(card) === "red" ? "scls_lianhua" : "scls_miaojian";
			await player.gain(card, "gain2");
			if (!player.hasMark(skill)) {
				player.addMark(skill, 1, false);
			}
			if (skill === "scls_miaojian") {
				player.addTempSkill("scls_chongxu_miaojian");
			}
			player.addTempSkill("scls_chongxu_lianhua", { player: "phaseBegin" });
			game.log(player, "修改了技能", `#g【${get.translation(skill)}】`);
		},
		ai: {
			order: 10,
			result: {
				player: 1,
			},
		},
		subSkill: {
			miaojian: {
				charlotte: true,
				onremove(player) {
					player.removeMark("scls_miaojian", player.countMark("scls_miaojian"), false);
				},
			},
			lianhua: {
				charlotte: true,
				onremove(player) {
					player.removeMark("scls_lianhua", player.countMark("scls_lianhua"), false);
				},
			},
		},
	},
	scls_miaojian: {
		audio: "miaojian",
		enable: "phaseUse",
		usable: 1,
		filter(event, player) {
			const level = player.hasMark("scls_miaojian");
			if (event.filterCard({ name: "sha", nature: "stab" }, player, event)) {
				if (level) {
					return true;
				}
				return player.hasCard(card => get.type2(card) === "basic", "hs");
			}
			if (event.filterCard({ name: "wuzhong" }, player, event)) {
				if (level) {
					return true;
				}
				return player.hasCard(card => get.type2(card) !== "basic", "hes");
			}
			return false;
		},
		chooseButton: {
			dialog() {
				return ui.create.dialog("妙剑", [
					[
						["基本", "", "sha", "stab"],
						["锦囊", "", "wuzhong"],
					],
					"vcard",
				]);
			},
			filter(button, player) {
				const event = _status.event.getParent();
				const level = player.hasMark("scls_miaojian");
				if (button.link[2] === "sha") {
					if (!event.filterCard({ name: "sha", nature: "stab" }, player, event)) {
						return false;
					}
					if (level) {
						return true;
					}
					return player.hasCard(card => get.type2(card) === "basic", "hs");
				}
				if (button.link[2] === "wuzhong") {
					if (!event.filterCard({ name: "wuzhong" }, player, event)) {
						return false;
					}
					if (level) {
						return true;
					}
					return player.hasCard(card => get.type2(card) !== "basic", "hes");
				}
			},
			check(button) {
				const card = { name: button.link[2], nature: button.link[3] };
				const player = _status.event.player;
				return get.value(card, player) * get.sgn(player.getUseValue(card));
			},
			backup(links, player) {
				const index = links[0][2] === "sha" ? 0 : 1;
				const level = player.countMark("scls_miaojian");
				const next = {
					audio: "miaojian",
					filterCard: [
						[card => get.type(card) === "basic", () => false],
						[card => get.type(card) !== "basic", () => false],
					][index][level],
					position: "hes",
					check(card) {
						if (card) {
							return 6.5 - get.value(card);
						}
						return 1;
					},
					viewAs: [
						{
							name: "sha",
							nature: "stab",
						},
						{
							name: "wuzhong",
						},
					][index],
				};
				if (level) {
					next.selectCard = -1;
					next.viewAs.isCard = true;
				}
				return next;
			},
			prompt(links, player) {
				const index = links[0][2] === "sha" ? 0 : 1;
				const level = player.countMark("scls_miaojian");
				return [
					["将一张基本牌当做刺【杀】使用", "请选择刺【杀】的目标"],
					["将一张非基本牌当做【无中生有】使用", "请选择【无中生有】的目标"],
				][index][level];
			},
		},
		ai: {
			order: 7,
			result: { player: 1 },
		},
		onremove: true,
		derivation: ["miaojian2"],
		subSkill: { backup: { audio: "miaojian" } },
	},
	scls_lianhua: {
		audio: "shhlianhua",
		trigger: {
			target: "useCardToTargeted",
		},
		filter: event => event.card.name === "sha",
		forced: true,
		locked: false,
		derivation: ["shhlianhua2"],
		async content(event, trigger, player) {
			await player.draw();
			if (!player.hasMark("scls_lianhua")) {
				return;
			}
			const result = await trigger.player
				.chooseToDiscard("he", `弃置一张牌，或令${get.translation(trigger.card)}对${get.translation(player)}无效`)
				.set("ai", card => {
					if (_status.event.eff > 0) {
						return 9 - get.value(card);
					}
					return 0;
				})
				.set("eff", get.effect(player, trigger.card, trigger.player, trigger.player))
				.forResult();
			if (result.bool === false) {
				trigger.getParent().excluded.add(player);
			}
		},
		ai: {
			effect: {
				target_use(card, player, target, current) {
					if (card.name === "sha" && current < 0) {
						return [target.hasMark("scls_lianhua") ? 0.7 : 1, 1, 1, 0];
					}
				},
			},
		},
	},
};

export const translate = {
	scl_sunhanhua: "SCL孙寒华",
	scl_sunhanhua_prefix: "SCL",
	scls_chongxu: "冲虚",
	scls_chongxu_info: `出牌阶段限一次，你可以展示牌堆顶三张牌，然后获得其中一张，若此牌为：黑色，本回合你修改${get.poptip("scls_miaojian")}；红色，直到你下回合开始前，你修改${get.poptip("scls_lianhua")}。`,
	scls_miaojian: "妙剑",
	scls_miaojian_info: `出牌阶段限一次，你可将一张基本牌当做刺【杀】使用，或将一张非基本牌当做【无中生有】使用。若你修改${get.poptip("scls_miaojian")}，改为你可视为使用一张刺【杀】或【无中生有】。`,
	scls_lianhua: "莲华",
	scls_lianhua_info: `当你成为【杀】的目标后，你摸一张牌，然后若你修改${get.poptip("scls_lianhua")}，使用者需弃置一张牌，否则此【杀】对你无效。`,
};

export const dynamicTranslate = {
	scls_miaojian(player) {
		if (player.hasMark("scls_miaojian")) {
			return "出牌阶段限一次，你可视为使用一张刺【杀】或【无中生有】。";
		}
		return "出牌阶段限一次，你可将一张基本牌当做刺【杀】使用，或将一张非基本牌当做【无中生有】使用。";
	},
	scls_lianhua(player) {
		if (player.hasMark("scls_lianhua")) {
			return "当你成为【杀】的目标后，你摸一张牌。然后此【杀】的使用者需弃置一张牌，否则此【杀】对你无效。";
		}
		return "当你成为【杀】的目标后，你摸一张牌。";
	},
};

export const characterTitle = {
	scl_sunhanhua: "威灵尽显",
};

export const rank = "bp";

export const rarity = "rare";
