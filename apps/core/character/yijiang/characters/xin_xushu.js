import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	xin_xushu: {
		sex: "male",
		group: "shu",
		hp: 3,
		skills: ["xinwuyan", "xinjujian"],
		groupBorder: "wei",
	},
};

export const skill = {
	xinwuyan: {
		audio: 2,
		trigger: { source: "damageBegin2", player: "damageBegin4" },
		forced: true,
		check(event, player) {
			if (player == event.player) {
				return true;
			}
			return false;
		},
		filter(event, player) {
			return get.type(event.card, "trick") == "trick";
		},
		async content(event, trigger, player) {
			trigger.cancel();
		},
		ai: {
			notrick: true,
			notricksource: true,
			effect: {
				target(card, player, target, current) {
					if (get.type(card) == "trick" && get.tag(card, "damage")) {
						return "zeroplayertarget";
					}
				},
				player(card, player, target, current) {
					if (get.type(card) == "trick" && get.tag(card, "damage")) {
						return "zeroplayertarget";
					}
				},
			},
		},
	},
	xinjujian: {
		trigger: { player: "phaseJieshuBegin" },
		audio: 2,
		filter(event, player) {
			return player.countCards("he") > player.countCards("he", { type: "basic" });
		},
		async cost(event, trigger, player) {
			event.result = await player
				.chooseCardTarget({
					filterTarget(card, player, target) {
						return player != target;
					},
					filterCard(card, player) {
						return get.type(card) != "basic" && lib.filter.cardDiscardable(card, player);
					},
					ai1(card) {
						if (get.tag(card, "damage") && get.type(card) == "trick") {
							return 20;
						}
						return 9 - get.value(card);
					},
					ai2(target) {
						var att = get.attitude(_status.event.player, target);
						if (att > 0) {
							if (target.isTurnedOver()) {
								att += 3;
							}
							if (target.hp == 1) {
								att += 3;
							}
						}
						return att;
					},
					position: "he",
					prompt: get.prompt2("xinjujian"),
				})
				.forResult();
		},
		logTarget: "targets",
		async content(event, trigger, player) {
			const target = event.targets[0];

			await player.discard(event.cards);

			const controls = ["draw_card"];
			if (target.hp < target.maxHp) {
				controls.push("recover_hp");
			}
			if (target.isLinked() || target.isTurnedOver()) {
				controls.push("reset_character");
			}

			let result;
			if (controls.length === 1) {
				result = { control: controls[0] };
			} else {
				result = await target
					.chooseControl({
						controls,
						ai() {
							const target = get.event().target;
							if (target.isTurnedOver()) {
								return "reset_character";
							} else if (target.hp == 1 && target.maxHp > 2) {
								return "recover_hp";
							} else if (target.hp == 2 && target.maxHp > 2 && target.countCards("h") > 1) {
								return "recover_hp";
							} else {
								return "draw_card";
							}
						},
					})
					.set("target", target)
					.forResult();
			}

			switch (result.control) {
				case "recover_hp":
					await target.recover();
					break;
				case "draw_card":
					await target.draw(2);
					break;
				case "reset_character":
					if (target.isTurnedOver()) {
						await target.turnOver();
					}
					if (target.isLinked()) {
						await target.link();
					}
					break;
			}
		},
		ai: {
			expose: 0.2,
			threaten: 1.4,
		},
	},
	jujian: {
		enable: "phaseUse",
		usable: 1,
		audio: 2,
		filterCard: true,
		position: "he",
		selectCard: [1, 3],
		check(card) {
			var player = get.owner(card);
			if (get.type(card) == "trick") {
				return 10;
			}
			if (player.countCards("h") - player.hp - ui.selected.cards.length > 0) {
				return 8 - get.value(card);
			}
			return 4 - get.value(card);
		},
		filterTarget(card, player, target) {
			return player != target;
		},
		async content(event, trigger, player) {
			const { cards, target } = event;
			target.draw(cards.length);
			if (cards.length == 3) {
				if (get.type(cards[0], "trick") == get.type(cards[1], "trick") && get.type(cards[0], "trick") == get.type(cards[2], "trick")) {
					player.recover();
				}
			}
		},
		ai: {
			expose: 0.2,
			order: 1,
			result: {
				target: 1,
			},
		},
	},
	yizhong: {
		trigger: { target: "shaBefore" },
		forced: true,
		audio: 2,
		filter(event, player) {
			if (!player.hasEmptySlot(2)) {
				return false;
			}
			return event.card.name == "sha" && get.color(event.card) == "black";
		},
		async content(event, trigger, player) {
			trigger.cancel();
		},
		ai: {
			effect: {
				target(card, player, target) {
					if (player == target && get.subtypes(card).includes("equip2")) {
						if (get.equipValue(card) <= 8) {
							return 0;
						}
					}
					if (!player.hasEmptySlot(2)) {
						return;
					}
					if (card.name == "sha" && get.color(card) == "black") {
						return "zeroplayertarget";
					}
				},
			},
		},
	},
};

export const translate = {
	xin_xushu: "徐庶",
	xinwuyan: "无言",
	jujian: "举荐",
	xinjujian: "举荐",
	yizhong: "毅重",
	xinwuyan_info: "锁定技，当你使用锦囊牌造成伤害时，你防止此伤害；锁定技，当你受到锦囊牌对你造成的伤害时，你防止此伤害。",
	jujian_info: "出牌阶段限一次，你可以弃至多三张牌，然后令一名其他角色摸等量的牌。若你以此法弃牌不少于三张且均为同一类别，你回复1点体力。",
	xinjujian_info: "结束阶段开始时，你可以弃置一张非基本牌并选择一名其他角色，令其选择一项：1.摸两张牌；2.回复1点体力；3.将其武将牌翻转至正面朝上并重置之。",
	yizhong_info: "锁定技，当你的防具栏为空时，黑色的【杀】对你无效。",
	"#xinwuyan1": "汝有良策，何必问我！",
	"#xinwuyan2": "吾，誓不为汉贼献一策！",
	"#xinjujian1": "卧龙之才，远胜于吾。",
	"#xinjujian2": "天下大任，望君莫辞！",
	"#xin_xushu:die": "忠孝不能两全，孩儿……",
};

export const characterTitle = {
	xin_xushu: "智勇侠义",
};

export const rank = "c";

export const rarity = "junk";
