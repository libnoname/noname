import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	ol_sb_dongzhuo: {
		sex: "male",
		group: "qun",
		hp: 4,
		skills: ["olguanbian", "olxiongni", "olfengshang", "olzhibin"],
		isZhugong: true,
		dieAudios: ["3"],
	},
};

export const skill = {
	//谋董卓
	olguanbian: {
		audio: 2,
		trigger: {
			global: ["phaseBefore", "roundEnd"],
			player: ["enterGame", "olxiongniAfter", "olfengshangAfter"],
		},
		filter(event, player, name) {
			if (name == "roundEnd") {
				return game.roundNumber == 1;
			}
			return event.name != "phase" || game.phaseNumber == 0;
		},
		forced: true,
		async content(event, trigger, player) {
			if (event.triggername == "roundEnd" || ["olxiongni", "olfengshang"].includes(trigger.name)) {
				await player.removeSkills(event.name);
			} else {
				player.addMark(event.name, game.players.length + game.dead.length, false);
			}
		},
		mod: {
			maxHandcard(player, num) {
				return num + player.countMark("olguanbian");
			},
			globalFrom(from, to, current) {
				return current + from.countMark("olguanbian");
			},
			globalTo(from, to, current) {
				return current + to.countMark("olguanbian");
			},
		},
		intro: {
			content: "<li>手牌上限+#<br><li>计算与其他角色的距离+#<br><li>其他角色计算与你的距离+#",
		},
	},
	olxiongni: {
		audio: 6,
		trigger: {
			player: "phaseUseBegin",
		},
		filter(event, player) {
			if (!game.hasPlayer(target => target != player)) {
				return false;
			}
			return player.countCards("he", card => _status.connectMode || lib.filter.cardDiscardable(card, player));
		},
		async cost(event, trigger, player) {
			const skillName = event.name.slice(0, -5);
			event.result = await player
				.chooseToDiscard(get.prompt2(skillName), "he")
				.set("ai", card => {
					const player = get.player();
					if (!game.hasPlayer(target => player != target && get.damageEffect(target, player, player) > 0)) {
						return 0;
					}
					if (get.suit(card, player) == "heart") {
						return 8 - get.value(card);
					}
					return 7.5 - get.value(card);
				})
				.set("logSkill", [skillName, get.info(skillName).logTarget(trigger, player)])
				.forResult();
		},
		popup: false,
		logTarget: (event, player) => game.filterPlayer(target => target != player).sortBySeat(),
		async content(event, trigger, player) {
			player.changeSkin({ characterName: "ol_sb_dongzhuo" }, "ol_sb_dongzhuo_shadow1");
			const suit = get.suit(event.cards[0]);
			for (const target of event.targets) {
				const { bool } = await target
					.chooseToDiscard(`弃置一张${get.translation(suit)}牌，否则${get.translation(player)}对你造成1点伤害`, "he", (card, player) => {
						return get.event().suit == get.suit(card);
					})
					.set("ai", card => {
						const player = get.player(),
							target = get.event().getParent().player;
						if (get.damageEffect(player, target, player) > 0) {
							return 0;
						}
						return 7.5 - get.value(card);
					})
					.set("suit", suit)
					.forResult();
				if (!bool) {
					await target.damage();
				}
			}
		},
	},
	olfengshang: {
		audio: 6,
		getCards(player) {
			const cards = [];
			game.checkGlobalHistory("cardMove", evt => {
				if (evt.name != "cardsDiscard" && (evt.name != "lose" || evt.position != ui.discardPile)) {
					return;
				}
				cards.addArray(evt.cards.filter(card => !player.getStorage("olfengshang_clear").includes(get.suit(card))));
			});
			return cards.filterInD("d");
		},
		enable: "phaseUse",
		trigger: { global: "dying" },
		filter(event, player) {
			const cards = event.name == "chooseToUse" ? event.olfengshang_cards || [] : get.info("olfengshang").getCards(player);
			if (
				!cards
					.map(i => get.suit(i))
					.unique()
					.some(suit => cards.filter(card => get.suit(card) == suit).length > 1)
			) {
				return false;
			}
			return !player.hasSkill("olfengshang_" + (event.name === "chooseToUse" ? "used" : "round"), null, null, false);
		},
		onChooseToUse(event) {
			if (!game.online && !event.olfengshang_cards) {
				event.set("olfengshang_cards", get.info("olfengshang").getCards(event.player));
			}
		},
		prompt: event => (event.name === "chooseToUse" ? get.info("olfengshang").prompt2() : get.prompt("olfengshang")),
		prompt2: () => lib.translate["olfengshang_info"].split("你可以")[1],
		async content(event, trigger, player) {
			player.addTempSkill(event.name + (trigger ? "_round" : "_used"), trigger ? "phaseAfter" : "phaseUseAfter");
			if (_status.connectMode) {
				game.broadcastAll(() => (_status.noclearcountdown = true));
			}
			player.changeSkin({ characterName: "ol_sb_dongzhuo" }, "ol_sb_dongzhuo_shadow2");
			const cards = !trigger ? event.getParent(2).olfengshang_cards : get.info(event.name).getCards(player);
			const result = await player
				.chooseButtonTarget({
					createDialog: ["封赏：选择两张牌依次分配给两名角色", cards],
					forced: true,
					selectButton: 2,
					cardx: cards,
					filterButton(button) {
						const { link } = button;
						if (!ui.selected.buttons?.length) {
							return get.event().cardx.filter(card => get.suit(card) == get.suit(link)).length > 1;
						}
						return get.suit(link) == get.suit(ui.selected.buttons[0].link);
					},
					ai1(button) {
						return get.buttonValue(button);
					},
					complexSelect: true,
					filterTarget: true,
					selectTarget: 2,
					ai2(target) {
						const player = get.player(),
							att = get.attitude(player, target);
						let button = ui.selected.buttons[ui.selected.targets.length];
						if (!button?.link) {
							return 0;
						}
						if (get.value(button.link, player, "raw") < 0) {
							return Math.max(0.01, 100 - att);
						} else if (att > 0) {
							if (player.getUseValue({ name: "jiu" }) && player != target) {
								return 10;
							}
							return Math.max(0.1, att / Math.sqrt(1 + target.countCards("h")));
						} else {
							return Math.max(0.01, (100 + att) / 200);
						}
					},
				})
				.forResult();
			if (_status.connectMode) {
				game.broadcastAll(() => {
					delete _status.noclearcountdown;
					game.stopCountChoose();
				});
			}
			player.addTempSkill("olfengshang_clear", "roundStart");
			player.markAuto("olfengshang_clear", [get.suit(result.links[0])]);
			player.storage["olfengshang_clear"].sort((a, b) => lib.suit.indexOf(b) - lib.suit.indexOf(a));
			player.addTip("olfengshang_clear", ["olfengshang", ...player.getStorage("olfengshang_clear")].map(i => get.translation(i)).join(""));
			const gain_list = [];
			for (let i = 0; i < result.links.length; i++) {
				const source = result.targets[i];
				player.line(source, "green");
				game.log(source, "获得了", result.links[i]);
				gain_list.push([source, result.links[i]]);
			}
			await game
				.loseAsync({
					gain_list,
					giver: player,
					animate: "gain2",
				})
				.setContent("gaincardMultiple");
			await game.delayx();
			if (!player.hasHistory("gain", evt => evt.getParent(2) == event) && player.hasUseTarget({ name: "jiu", isCard: true }, true, false)) {
				await player.chooseUseTarget({ name: "jiu", isCard: true }, true, false);
			}
		},
		ai: {
			order: 7,
			result: { player: 1 },
		},
		subSkill: {
			used: { charlotte: true },
			round: { charlotte: true },
			clear: {
				marktext: "赏",
				charlotte: true,
				onremove(player, skill) {
					player.removeTip(skill);
					delete player.storage[skill];
				},
				intro: { content: "本轮已赏赐过$花色的牌" },
			},
		},
	},
	olzhibin: {
		audio: 6,
		getNum(player) {
			let num = 0;
			game.countPlayer2(current => {
				if (current != player && current.group == "qun") {
					num += current.getAllHistory("useCard", evt => get.color(evt.card) == "black").length;
				}
			});
			return num;
		},
		trigger: {
			player: "phaseZhunbeiBegin",
		},
		filter(event, player) {
			const num = get.info("olzhibin").getNum(player);
			return get.info("olzhibin").filterx(player, num) || get.info("olzhibin").filtery(player, num) || get.info("olzhibin").filterz(player, num);
		},
		filterx(player, num) {
			return num >= 3 && !game.getAllGlobalHistory("everything", evt => evt.name == "gainMaxHp" && evt.player == player && evt.getParent().name == "olzhibin").length;
		},
		filtery(player, num) {
			return num >= 6 && !player.hasSkill("dcfencheng", null, null, false) && !game.getAllGlobalHistory("everything", evt => evt.name == "changeSkills" && evt.player == player && evt.getParent().name == "olzhibin" && evt.addSkill.includes("dcfencheng")).length;
		},
		filterz(player, num) {
			return num >= 9 && !player.hasSkill("benghuai", null, null, false) && !game.getAllGlobalHistory("everything", evt => evt.name == "changeSkills" && evt.player == player && evt.getParent().name == "olzhibin" && evt.addSkill.includes("benghuai")).length;
		},
		zhuSkill: true,
		forced: true,
		async content(event, trigger, player) {
			const skillName = event.name,
				num = get.info(skillName).getNum(player);
			if (get.info(skillName).filterx(player, num)) {
				await player.gainMaxHp();
				await player.recover();
			}
			if (get.info(skillName).filtery(player, num)) {
				await player.addSkills("dcfencheng");
			}
			if (get.info(skillName).filterz(player, num)) {
				await player.addSkills("benghuai");
			}
		},
		derivation: ["dcfencheng", "benghuai"],
	},
};

export const translate = {
	ol_sb_dongzhuo: "OL谋董卓",
	ol_sb_dongzhuo_prefix: "OL谋",
	olguanbian: "观变",
	olguanbian_info: `锁定技。①游戏开始时，你的手牌上限、其他角色计算与你的距离、你计算与其他角色的距离+X（X为游戏人数）。②首轮结束时，或当你发动${get.poptip("olxiongni")}或${get.poptip("olfengshang")}后，你失去${get.poptip("olguanbian")}。`,
	olxiongni: "凶逆",
	olxiongni_info: "出牌阶段开始时，你可以弃置一张牌，然后所有其他角色选择一项：1.弃置一张与此牌花色相同的牌；2.受到你的1点伤害。",
	olfengshang: "封赏",
	olfengshang_info: "出牌阶段限一次或有角色进入濒死状态时（每回合限一次），你可以将两张本回合进入弃牌堆中的本轮未以此法选择过的相同花色的牌分配给等量角色。若你未以此法获得牌，你视为使用一张不计入次数的【酒】。",
	olzhibin: "执柄",
	olzhibin_info: `主公技，锁定技。准备阶段，若其他群势力角色累计使用黑色牌的次数达到：三张，你增加1点体力上限并回复1点体力；六张，你获得${get.poptip("dcfencheng")}；九张：你获得${get.poptip("benghuai")}。`,
	"#olguanbian1": "今日，老夫也想尝尝这鹿血的滋味！",
	"#olguanbian2": "这水搅的越浑，这鱼便越好捉！",
	"#olxiongni1": "不愿做我殿上宾客？哼哼！那便做我刀下鬼！",
	"#olxiongni2": "尔等，要试试我宝剑锋利否！",
	"#olxiongni3": "皇帝？哼！不过是老夫掌中玩物罢了！",
	"#olxiongni4": "人心隔肚皮，只有剖腹观心，方能辨其忠奸。",
	"#olxiongni5": "顺吾意者生，逆吾意者死！",
	"#olxiongni6": "总有人，不愿吃这敬酒，反去讨罚酒吃！",
	"#olfengshang1": "干了这杯酒，你便是老夫生死弟兄！",
	"#olfengshang2": "来来来，金杯共汝饮，荣华共汝享！",
	"#olfengshang3": "老夫身登大宝、位居尚父，人人皆有封赏！",
	"#olfengshang4": "顺我意者，当金玉加身，为人上人！",
	"#olfengshang5": "我以天地为酒爵，汝欲与我同醉否？",
	"#olfengshang6": "我与汝等共享天地繁华，岂不快哉！",
	"#olzhibin1": "老夫为这大汉江山，是操碎了心呐！",
	"#olzhibin2": "老夫言尽于此，哪个敢说半个不字！",
	"#olzhibin3": "什么礼制纲常？我说的，就是纲常！",
	"#olzhibin4": "天大地大，我董卓最大！",
	"#olzhibin5": "我为天下计，岂惜小民哉！",
	"#olzhibin6": "醉卧美人膝，醒掌天下权！",
	"#dcfencheng_ol_sb_dongzhuo1": "焚城为焰，炙脍犒三军。",
	"#ol_sb_dongzhuo1:die": "关东鼠辈，怎敢忤逆天命？",
	"#ol_sb_dongzhuo2:die": "悔不该踌躇不前呐……",
	"#ol_sb_dongzhuo3:die": "孟德举刀，意欲何为？",
};

export const characterTitle = {
	ol_sb_dongzhuo: "翦覆四海",
};

export const rank = "a";

export const rarity = "legend";
