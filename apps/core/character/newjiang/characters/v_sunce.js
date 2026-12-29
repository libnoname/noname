import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	v_sunce: {
		sex: "male",
		group: "wu",
		hp: 5,
		skills: ["dczhifeng", "dcweijing"],
	},
};

export const skill = {
	//威孙策
	dczhifeng: {
		audio: 2,
		locked: false,
		mod: {
			cardUsable(card, player, num) {
				if (card.storage?.dczhifeng && card.name == "jiu") {
					return Infinity;
				}
			},
			targetInRange(card, player) {
				if (card.storage?.dczhifeng && card.name == "sha") {
					return true;
				}
			},
		},
		hiddenCard(player, name) {
			if ((player.getStat().skill.dczhifeng || 0) >= game.players.length + game.dead.length) {
				return false;
			}
			const [cards, bool] = get.info("dczhifeng").getFilter(player);
			if (_status.event.name == "chooseToRespond" && !["sha"].includes(name)) {
				//, "shan"
				return false;
			}
			return cards.some(namex => namex == name) && bool;
		},
		onChooseToUse(event) {
			if (game.online) {
				return;
			}
			event.set("dczhifeng", get.info("dczhifeng").getFilter(event.player));
		},
		onChooseToRespond(event) {
			if (game.online) {
				return;
			}
			event.set("dczhifeng", get.info("dczhifeng").getFilter(event.player));
		},
		enable: ["chooseToUse", "chooseToRespond"],
		usable() {
			return game.players.length + game.dead.length;
		},
		filter(event, player) {
			if (!event.dczhifeng?.length) {
				return false;
			}
			const [cards, bool] = event.dczhifeng;
			if (!bool || (event.name == "chooseToRespond" && cards.some(name => !["sha"].includes(name)))) {
				//, "shan"
				return false;
			}
			return (
				get.inpileVCardList(([_, __, name, nature]) => {
					if (!cards.some(namex => namex == name)) {
						return false;
					}
					const card = get.autoViewAs({ name, nature, storage: { dczhifeng: true } }, "unsure");
					return event.filterCard(card, player, event);
				}).length > 0
			);
		},
		chooseButton: {
			dialog(event, player) {
				const [cards] = event.dczhifeng;
				const vcards = get.inpileVCardList(([_, __, name, nature]) => {
					if (!cards.some(namex => namex == name)) {
						return false;
					}
					const card = get.autoViewAs({ name, nature, storage: { dczhifeng: true } }, "unsure");
					return event.filterCard(card, player, event);
				});
				const dialog = ui.create.dialog("猘锋", [vcards, "vcard"]);
				dialog.direct = true;
				return dialog;
			},
			check({ link: [_, __, name] }) {
				return get.order({ name }, get.player());
			},
			backup(links) {
				const backup = get.info("dczhifeng_backup");
				backup.audio = "dczhifeng";
				backup.viewAs = { name: links[0][2], nature: links[0][3], storage: { dczhifeng: true } };
				return backup;
			},
			prompt(links) {
				let str;
				if (["sha"].includes(links[0][2])) {
					//, "shan"
					str = "一张红色";
				} else if (links[0][2] == "jiu") {
					str = "至少一张黑色";
				} else {
					str = "任意张";
				}
				return `###猘锋###将${str}牌当做${get.translation(links[0][3]) || ""}${get.translation(links[0][2])}使用`;
			},
		},
		getFilter(player, toOther) {
			const hp = player.getHp(),
				num = player.countCards("h") - (toOther ? 1 : 0);
			if (num > hp) {
				return [["jiu"], player.countCards("hes", { color: "black" }) >= 1];
			} else if (num == hp) {
				return [["juedou"], player.countCards("hes")];
			}
			return [["sha"], player.countCards("hes", { color: "red" })]; //, "shan"
		},
		ai: {
			//respondShan: true,
			respondSha: true,
			skillTagFilter(player) {
				if ((player.getStat().skill.dczhifeng || 0) >= game.players.length + game.dead.length) {
					return false;
				}
				return (
					player.getHp() > player.countCards("h") &&
					player.hasCard(card => {
						if (get.position(card) === "h" && _status.connectMode) {
							return true;
						}
						return get.color(card) === "red";
					}, "hes")
				);
			},
			order(item, player) {
				player = player || get.player();
				const cards = get
					.info("dczhifeng")
					.getFilter(player)[0]
					.map(name => get.order({ name }, player));
				return Math.max(...cards) + 0.5;
			},
			result: {
				player: 1,
			},
		},
		subSkill: {
			backup: {
				position: "hes",
				selectCard() {
					const choice = get.info("dczhifeng_backup").viewAs.name;
					if (["sha"].includes(choice)) {
						//, "shan"
						return [1, 1];
					} else if (choice == "jiu") {
						return [1, Infinity];
					}
					return [1, Infinity];
				},
				filterCard(card, player) {
					const choice = get.info("dczhifeng_backup").viewAs.name;
					if (["sha"].includes(choice)) {
						//, "shan"
						return get.color(card, player) == "red";
					} else if (choice == "jiu") {
						return get.color(card, player) == "black";
					}
					return true;
				},
				selectTarget() {
					const card = get.card();
					if (card.name == "juedou") {
						return [1, 2];
					}
					const info = get.info(card);
					return get.select(get.copy(info.selectTarget));
				},
				popname: true,
				allowChooseAll: true,
				log: false,
				async precontent(event, trigger, player) {
					player.logSkill("dczhifeng");
					const name = event.result.card.name;
					if (["sha"].includes(name)) {
						//, "shan"
						player.addTempSkill("dczhifeng_draw");
					} else if (name == "jiu") {
						event.getParent().addCount = false;
					}
				},
				ai1(card) {
					const player = get.player(),
						name = get.info("dczhifeng_backup").viewAs.name,
						num = ui.selected.cards.length;
					if (num) {
						if (name == "jiu" && num > 1) {
							return 0;
						} else if (name == "juedou") {
							return 0;
						}
					}
					return 7 - get.value(card, player);
				},
			},
			draw: {
				charlotte: true,
				trigger: { player: ["useCard", "respond"] },
				filter(event) {
					return ["sha"].includes(event.card.name) && event.skill == "dczhifeng_backup"; //, "shan"
				},
				forced: true,
				popup: false,
				async content(event, trigger, player) {
					await player.drawTo(player.maxHp);
					player.removeSkill(event.name);
				},
			},
		},
	},
	dcweijing: {
		audio: 2,
		trigger: { global: "phaseBegin" },
		derivation: "dczhifeng",
		filter(event, player) {
			return event.player != player && event.player.group === "wu" && event.player.isIn();
		},
		async cost(event, trigger, player) {
			const choiceList = [`对${get.translation(trigger.player)}造成1点伤害`, `令${get.translation(trigger.player)}交给你一张牌然后其可发动一次〖猘锋〗`],
				choice = ["选项一", "选项二"];
			if (!trigger.player.countGainableCards(player, "he")) {
				choiceList[1] = `<span style="opacity:0.5">${choiceList[1]}</span>`;
				choice.remove("选项二");
			}
			const { control } = await player
				.chooseControl(choice, "cancel2")
				.set("choiceList", choiceList)
				.set("ai", (event, player) => {
					const target = event.getTrigger().player;
					if (get.damageEffect(target, player, player) > 0) {
						return 0;
					} else if (get.event().controls.includes("选项二")) {
						const cards = get
							.info("dczhifeng")
							.getFilter(player, target != player)[0]
							.flatMap(name => {
								const card = get.autoViewAs({ name, storage: { dczhifeng: name == "jiu" } }, "unsure");
								return target.hasUseTarget(card) ? [card] : [];
							});
						if (cards.some(card => target.getUseValue(card) * get.sgnAttitude(player, target) > 0)) {
							return 1;
						} else if (get.attitude(player, target) < 0 && !cards.length) {
							return 1;
						}
					}
					return "cancel2";
				})
				.forResult();
			event.result = {
				bool: control != "cancel2",
				targets: [trigger.player],
				cost_data: control,
			};
		},
		async content(event, trigger, player) {
			const {
				targets: [target],
				cost_data: control,
			} = event;
			if (control == "选项一") {
				await target.damage();
			} else {
				if (player !== target) {
					await target.chooseToGive(`威靖：交给${get.translation(player)}一张牌然后可发动一次【猘锋】`, player, "he", true);
				}
				const info = get.info("dczhifeng");
				const [cards, bool] = info.getFilter(target);
				const vcards = get.inpileVCardList(([_, __, name, nature]) => {
					if (nature || !cards.some(namex => namex == name)) {
						return false;
					}
					return target.hasUseTarget(get.autoViewAs({ name }, "unsure"));
				});
				if (!bool || !vcards.length) {
					return;
				}
				const choice = vcards[0][2];
				game.broadcastAll(
					function (skill, name) {
						lib.skill[skill].viewAs = { name };
						lib.skill[skill].prompt = lib.skill.dczhifeng.chooseButton.prompt([[null, null, name]]);
					},
					"dczhifeng_backup",
					choice
				);
				await target
					.chooseToUse()
					//.set("logSkill", "dczhifeng")
					.set("openskilldialog", info.chooseButton.prompt([[null, null, choice]]))
					.set("norestore", true)
					.set("_backupevent", "dczhifeng_backup")
					.set("custom", {
						add: {},
						replace: { window() {} },
					})
					.set("filterTarget", (card, player, target) => {
						if (card.name == "sha") {
							return lib.filter.targetEnabled.call(this, card, player, target);
						}
						return lib.filter.filterTarget.call(this, card, player, target);
					})
					.set("addCount", choice != "jiu")
					/*.set("oncard", () => {
						get.event().addSkillCount = false;
					})*/
					.backup("dczhifeng_backup");
			}
		},
	},
};

export const translate = {
	v_sunce: "威孙策",
	v_sunce_prefix: "威",
	dczhifeng: "猘锋",
	dczhifeng_info: "每回合限X次（X为游戏人数）。当你的手牌数：大于体力值时，你可将至少一张黑色牌当作不计入次数的【酒】使用；小于体力值时，你可将一张红色牌当作无距离限制的任意【杀】使用或打出，然后将手牌摸至体力上限；等于体力值时，你可将任意张牌当作【决斗】对至多两名角色使用。",
	dcweijing: "威靖",
	dcweijing_info: `其他吴势力角色的回合开始时，你可令其执行一项：1、受到你造成的1点伤害；2、交给你一张牌，然后其可发动一次对应条件的${get.poptip("dczhifeng")}。`,
	"#dczhifeng1": "千里江东地，谁敢独槊相向！",
	"#dczhifeng2": "饮江为酿，看我醉挑山河！",
	"#dcweijing1": "既称吴臣，方可免死！",
	"#dcweijing2": "天无二日，虎犬安能并列！",
	"#v_sunce:die": "恨，不见九鼎，尽刻吴纹。",
};

export const characterTitle = {
	v_sunce: "勇冠三江势",
};

export const rarity = "legend";
