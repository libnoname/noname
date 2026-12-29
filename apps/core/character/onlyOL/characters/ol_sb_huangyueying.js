import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	ol_sb_huangyueying: {
		sex: "female",
		group: "shu",
		hp: 3,
		skills: ["olsblixian", "olsbbingcai"],
	},
};

export const skill = {
	//OL谋黄月英
	olsblixian: {
		audio: 2,
		trigger: {
			player: ["damageEnd", "phaseZhunbeiBegin", "phaseJieshuBegin"],
		},
		filter(event, player) {
			if (!player.countCards("hes")) {
				return false;
			}
			if (event.name == "damage") {
				return event.num;
			}
			return player.getStorage("olsblixian_triggers").includes(event.name);
		},
		async cost(event, trigger, player) {
			const list = ["wuzhong", ...player.getStorage("olsblixian_names")].map(name => ["", "", name]);
			if (!list.length) {
				return;
			}
			const result = await player
				.chooseButton([get.prompt2(event.skill), [list, "vcard"]])
				.set("viewAs", (button, cards) => get.autoViewAs({ name: button.link[2] }, cards ? cards : "unsure"))
				.set("filterButton", button => {
					const player = get.player();
					const cards = player.getCards("hes");
					return cards.some(card => player.hasUseTarget(get.event().viewAs(button, [card]), true, false));
				})
				.set("ai", button => get.player().getUseValue(get.event().viewAs(button)))
				.forResult();
			if (result?.links?.length) {
				event.result = {
					bool: true,
					cost_data: result.links[0][2],
				};
			}
		},
		async content(event, trigger, player) {
			const name = event.cost_data;
			game.broadcastAll(name => {
				lib.skill.olsblixian_backup.viewAs = { name: name };
			}, name);
			await player
				.chooseToUse(true)
				.set("openskilldialog", `将一张牌当作【${get.translation(name)}】使用`)
				.set("norestore", true)
				.set("_backupevent", `${event.name}_backup`)
				.set("custom", {
					add: {},
					replace: { window() {} },
				})
				.backup(`${event.name}_backup`)
				.set("targetRequired", true)
				.set("complexTarget", true)
				.set("complexSelect", true)
				.set("addCount", false);
		},
		group: ["olsblixian_addTrigger"],
		subSkill: {
			addTrigger: {
				audio: "olsblixian",
				forced: true,
				locked: false,
				trigger: { player: "useCardAfter" },
				filter(event, player) {
					return (
						event.skill == "olsblixian_backup" &&
						!player.getStorage("olsblixian_triggers").includes("phaseJieshu") &&
						player
							.getAllHistory("useCard", evt => evt.skill == event.skill)
							.map(evt => evt.card.name)
							.unique().length >= 3
					);
				},
				async content(event, trigger, player) {
					player.markAuto("olsblixian_triggers", "phaseJieshu");
					game.log(player, "的", "#g【理贤】", "于", "#y结束阶段", "也可发动");
				},
			},
			backup: {
				log: false,
				filterCard(card) {
					return get.itemtype(card) == "card";
				},
				position: "hes",
				check(card) {
					return 7 - get.value(card);
				},
			},
		},
	},
	olsbbingcai: {
		audio: 2,
		trigger: {
			global: "useCard",
		},
		filter(event, player) {
			if (!player.countCards("he")) {
				return false;
			}
			return game.getGlobalHistory("everything", evt => evt.name === "useCard" && get.type(evt.card) === "basic").indexOf(event) === 0;
		},
		async cost(event, trigger, player) {
			event.result = await player
				.chooseCard("he")
				.set("prompt", get.prompt(event.name.slice(0, -5)))
				.set("prompt2", "你可重铸一张牌。若重铸牌为" + (get.tag(trigger.card, "damage") ? "" : "非") + "伤害类，则" + get.translation(trigger.card) + "对相同目标再结算一次。")
				.set("ai", card => {
					const [isDamagCard, eff] = get.event().eff;
					if (Boolean(get.tag(card, "damage")) === isDamagCard) {
						if (eff < 0) {
							return 0;
						}
						return 6 - get.value(card) + eff;
					}
					return 6 - get.value(card);
				})
				.set("eff", [
					Boolean(get.tag(trigger.card, "damage")),
					trigger.targets.reduce((acc, target) => {
						if (trigger.card.name === "tao" && target.getDamagedHp() < 2) {
							return acc;
						}
						return acc + get.effect(target, trigger.card, trigger.player, player);
					}, 0),
				])
				.forResult();
		},
		async content(event, trigger, player) {
			await player.recast(event.cards);
			const card = event.cards[0];
			if (Boolean(get.tag(card, "damage")) === Boolean(get.tag(trigger.card, "damage"))) {
				trigger.effectCount++;
				if (
					(get.mode() !== "identity" || player.identity !== "nei") &&
					trigger.targets.reduce((acc, target) => {
						if (trigger.card.name === "tao" && target.getDamagedHp() < 2) {
							return acc;
						}
						return acc + get.effect(target, trigger.card, trigger.player, player);
					}, 0) > 6
				) {
					player.addExpose(0.16);
				}
			}
			if (get.type2(card, player) == "trick" && player.getStorage("olsblixian_names").length < 3) {
				const list = ["shunshou", "guohe", "tiesuo"].removeArray(player.getStorage("olsblixian_names")).map(i => ["trick", "", i]);
				let result;
				list.length == 1
					? (result = { bool: true, links: list })
					: (result = await player
							.chooseButton([`并才：为【理贤】添加一个牌名`, [list, "vcard"]], true)
							.set("ai", button => get.player().getUseValue(get.autoViewAs({ name: button.link[2] })))
							.forResult());
				if (result?.links?.length) {
					const name = result.links[0][2];
					player.markAuto("olsblixian_names", name);
					game.log(player, "的", "#g【理贤】", "增加牌名", "#y" + get.translation(name));
					if (player.getStorage("olsblixian_names").length >= 3) {
						player.markAuto("olsblixian_triggers", "phaseZhunbei");
						game.log(player, "的", "#g【理贤】", "于", "#y准备阶段", "也可发动");
					}
				}
			}
		},
	},
	old_olsblixian: {
		mod: {
			cardEnabled(card, player, result) {
				const evt = get.event();
				if (get.itemtype(card) == "vcard" && Array.isArray(card.cards)) {
					if (card.cards.some(c => c.hasGaintag("old_olsblixian")) && !["old_olsblixian_sha", "old_olsblixian_shan"].includes(evt.skill)) {
						return false;
					}
				}
				if (card.hasGaintag("old_olsblixian") && !["old_olsblixian_sha", "old_olsblixian_shan"].includes(evt.skill)) {
					return false;
				}
			},
		},
		group: ["old_olsblixian_gain", "old_olsblixian_sha", "old_olsblixian_shan"],
		subSkill: {
			gain: {
				audio: "old_olsblixian",
				trigger: {
					global: "phaseJieshuBegin",
				},
				forced: true,
				filter(event, player) {
					const gain = [];
					game.getGlobalHistory("useCard").forEach(evt => {
						if (get.type2(evt.card) != "trick" || get.position(evt.card) != "d") {
							return false;
						}
						if (!evt.targets || !evt.targets.includes(player)) {
							return false;
						}
						gain.addArray(evt.cards);
					});
					return gain.length;
				},
				async content(event, trigger, player) {
					const gain = [];
					game.getGlobalHistory("useCard").forEach(evt => {
						if (get.type2(evt.card) != "trick" || get.position(evt.card) != "d") {
							return false;
						}
						if (!evt.targets || !evt.targets.includes(player)) {
							return false;
						}
						gain.addArray(evt.cards);
					});
					await player.gain(gain, "draw").gaintag.add("old_olsblixian");
				},
			},
			sha: {
				audio: "old_olsblixian",
				enable: ["chooseToUse", "chooseToRespond"],
				filterCard(card) {
					return card.hasGaintag("old_olsblixian");
				},
				viewAs: {
					name: "sha",
				},
				viewAsFilter(player) {
					if (!player.countCards("hs", lib.skill["old_olsblixian_sha"].filterCard)) {
						return false;
					}
				},
				position: "hs",
				prompt: "将一张“理贤”牌当杀使用或打出",
				check() {
					return 1;
				},
				ai: {
					respondSha: true,
					skillTagFilter(player) {
						if (!player.countCards("hs", lib.skill["old_olsblixian_sha"].filterCard)) {
							return false;
						}
					},
					order() {
						return get.order({ name: "sha" }) - 0.1;
					},
				},
			},
			shan: {
				audio: "old_olsblixian",
				enable: ["chooseToRespond", "chooseToUse"],
				filterCard(card) {
					return card.hasGaintag("old_olsblixian");
				},
				viewAs: {
					name: "shan",
				},
				prompt: "将一张“理贤”牌当闪打出",
				check() {
					return 1;
				},
				viewAsFilter(player) {
					if (!player.countCards("hs", lib.skill["old_olsblixian_sha"].filterCard)) {
						return false;
					}
				},
				position: "hs",
				ai: {
					respondShan: true,
					skillTagFilter(player) {
						if (!player.countCards("hs", lib.skill["old_olsblixian_sha"].filterCard)) {
							return false;
						}
					},
				},
			},
		},
	},
};

export const translate = {
	ol_sb_huangyueying: "OL谋黄月英",
	ol_sb_huangyueying_prefix: "OL谋",
	olsblixian: "理贤",
	olsblixian_info: "当你受到伤害后，你可将一张牌当【无中生有】使用。当你以此法使用过三种不同牌名的锦囊牌后，此技能于你的结束阶段也可发动。",
	olsbbingcai: "并才",
	olsbbingcai_info: `每回合第一张基本牌被使用时，你可重铸一张牌。若两张牌均为伤害类或非伤害类，则此牌额外结算一次。然后若重铸的牌为锦囊牌，你为${get.poptip("olsblixian")}添加一个牌名：【顺手牵羊】；【过河拆桥】；【铁索连环】。以上牌名均添加后，${get.poptip("olsblixian")}于你的准备阶段也可发动。`,
	old_olsblixian: "理贤",
	old_olsblixian_info: "锁定技，每个结束阶段，你获得弃牌堆中所有本回合目标包含你的锦囊牌。你以此法获得的牌仅可当作【杀】或【闪】使用。",
	"#olsbbingcai1": "举案并肩，良缘天定。",
	"#olsbbingcai2": "愿得一心人，白首不相离。",
	"#olsblixian1": "柴米油盐也是家国大事，马虎不得。",
	"#olsblixian2": "军师大人，妾身这步棋走得如何？",
	"#ol_sb_huangyueying:die": "五丈原上寒风起，从此不见夜归人。",
};

export const dynamicTranslate = {
	olsblixian(player) {
		let names =
			player
				.getStorage("olsblixian_names")
				.map((name, i, arr) => `${i == arr.length - 1 ? "或" : "、"}【${get.translation(name)}】`)
				.join("") || "";
		let triggers =
			player
				.getStorage("olsblixian_triggers")
				.map(i => get.translation(i))
				.join("、") + "或";
		if (triggers.length < 2) {
			triggers = "";
		}
		return `${triggers}当你受到伤害后，你可将一张牌当【无中生有】${names}使用。当你以此法使用过三种不同牌名的锦囊牌后，此技能于你的结束阶段也可发动。`;
	},
};

export const characterTitle = {
	ol_sb_huangyueying: "才惠双绝",
};

export const rank = "bp";

export const rarity = "rare";
