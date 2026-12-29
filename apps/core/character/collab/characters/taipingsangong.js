import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	taipingsangong: {
		sex: "male",
		group: "qun",
		hp: 4,
		skills: ["oltiangong", "oldigong", "olrengong"],
		names: "张|角-张|宝-张|梁",
	},
};

export const skill = {
	//张角三兄弟
	oltiangong: {
		audio: 2,
		forced: true,
		trigger: {
			player: ["phaseBegin", "phaseEnd"],
			global: ["judgeAfter"],
		},
		filter(event, player) {
			if (event.name == "judge") {
				return event.result.suit == "spade";
			}
			return true;
		},
		async content(event, trigger, player) {
			if (trigger.name == "phase") {
				const name = event.triggername == "phaseBegin" ? "leigong" : "younan",
					card = get.autoViewAs({ name: name, isCard: true });
				if (player.hasUseTarget(card, false, false)) {
					await player.chooseUseTarget(card, true, false);
				}
			} else {
				const result = await player
					.chooseTarget(`天公：对一名不为${get.translation(trigger.player)}的角色造成1点雷电伤害`, true, (card, player, target) => {
						return get.event().sourcex != target;
					})
					.set("sourcex", trigger.player)
					.set("ai", target => get.damageEffect(target, get.player(), get.player(), "thunder"))
					.forResult();
				if (result?.targets) {
					const target = result.targets[0];
					player.line(target, "thunder");
					await target.damage("nocard", "thunder");
				}
			}
		},
	},
	oldigong: {
		init(player) {
			player.storage.oldigongCount = 0;
		},
		audio: 2,
		trigger: { player: "useCard" },
		forced: true,
		filter(event, player) {
			return game.hasPlayer2(target => {
				return target.hasHistory("lose", evt => {
					const evtx = evt.relatedEvent || evt.getParent();
					if (evtx != event) {
						return false;
					}
					return !Object.values(evt.gaintag_map).flat().includes("oldigong_tag");
				});
			});
		},
		async content(event, trigger, player) {
			if (player.storage.oldigongCount < 4) {
				player.storage.oldigongCount++;
				if (player.storage.oldigongCount == 4) {
					player.changeSkin({ characterName: "taipingsangong" }, "taipingsangong_ultimate");
				}
			}
			if (get.is.damageCard(trigger.card)) {
				trigger.baseDamage++;
			} else {
				player
					.when("useCardAfter")
					.filter(evt => evt == trigger)
					.step(async (event, trigger, player) => {
						const target = _status.currentPhase;
						if (!target?.isIn()) {
							return;
						}
						const result = await target
							.judge("oldigong", function (card) {
								if (get.color(card) == "red") {
									return 1;
								}
								return 0;
							})
							.forResult();
						if (result.color == "red") {
							await player.draw();
						}
					});
			}
		},
		group: ["oldigong_tag"],
		subSkill: {
			tag: {
				charlotte: true,
				silent: true,
				firstDo: true,
				trigger: { player: "gainBegin" },
				filter(event, player) {
					return event.cards?.length;
				},
				async content(event, trigger, player) {
					if (!trigger.gaintag) {
						trigger.gaintag = [];
					}
					trigger.gaintag.add("oldigong_tag");
					player.addTempSkill("oldigong_remove", "roundEnd");
				},
			},
			remove: {
				charlotte: true,
				onremove(player) {
					player.removeGaintag("oldigong_tag");
				},
			},
		},
	},
	olrengong: {
		audio: 2,
		trigger: { player: "useCardAfter" },
		forced: true,
		filter(event, player) {
			const last = player.getLastUsed(1);
			if (!last) {
				return false;
			}
			return get.type2(event.card) != get.type2(last.card) && player.countDiscardableCards(player, "he");
		},
		async content(event, trigger, player) {
			const last = player.getLastUsed(1),
				type = ["basic", "trick", "equip"].removeArray([get.type2(trigger.card), get.type2(last.card)])[0];
			if (!player.countDiscardableCards(player, "he")) {
				return false;
			}
			await player.chooseToDiscard(`人公：请弃置一张牌，然后从牌堆获得一张${get.translation(type)}牌`, "he", true);
			const card = get.cardPile2(card => get.type2(card) == type);
			if (card) {
				await player.gain(card, "gain2");
			} else {
				player.chat(`黄天在上，赐我${get.translation(type)}`);
			}
		},
		init(player) {
			player.addSkill("olrengong_mark");
		},
		onremove(player) {
			player.removeSkill("olrengong_mark");
		},
		subSkill: {
			mark: {
				charlotte: true,
				silent: true,
				init(player, skill) {
					const history = player.getLastUsed();
					if (!history) {
						return;
					}
					const card = history.card;
					player.storage[skill] = get.type2(card);
					player.markSkill(skill);
					game.broadcastAll(
						function (player, type) {
							if (player.marks.olrengong_mark) {
								player.marks.olrengong_mark.firstChild.innerHTML = get.translation(type).slice(0, 1);
							}
						},
						player,
						get.type2(card)
					);
				},
				intro: {
					content: "上次使用：$",
				},
				onremove: true,
				trigger: {
					global: "useCard1",
				},
				async content(event, trigger, player) {
					lib.skill[event.name].init(player, event.name);
				},
			},
		},
	},
};

export const translate = {
	taipingsangong: "张角三兄弟",
	oltiangong: "天公",
	oltiangong_info: `锁定技，回合开始时，你视为使用一张${get.poptip("leigong")}；回合结束时，你视为使用一张${get.poptip("younan")}。一名角色判定后，若为黑桃，你对另一名角色造成1点雷电伤害。`,
	oldigong: "地公",
	oldigong_info: "锁定技，你使用没有「地公」的牌时，若为伤害牌，此牌伤害+1，若不为伤害牌，结算后当前回合角色判定，若为红色，你摸一张牌。你获得牌时，标记为「地公」，本轮结束时移去此标记。",
	olrengong: "人公",
	olrengong_info: "锁定技，若你连续使用了两张类型不同的牌，此牌结算后，你弃置一张牌，然后从牌堆获得一张其余类型的牌。",
	"#oltiangong1": "此番受天书教化，当你我兄弟显名之时！",
	"#oltiangong2": "天地人本同一元气，分为三体。你我兄弟亦然。",
	"#oldigong1": "太平气出，今为元气纯纯之时！",
	"#oldigong2": "与道召道，以道求道，以道为兄弟。",
	"#olrengong1": "天父地母，人生象天属天，人卒象地属地。",
	"#olrengong2": "三弟谨记，天封人以道，地封人以养德。",
	"#taipingsangong:die": "大哥二哥，为何当生而不生，当养所不养……",
};

export const characterTitle = {
	taipingsangong: "太平鬼道",
};

export const characterIntro = {
	taipingsangong: "请分别查看「张角」、「张梁」和「张宝」的武将介绍。",
};
