import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	wangling: {
		sex: "male",
		group: "wei",
		hp: 4,
		skills: ["xingqi", "xinzifu", "mibei"],
		clans: ["太原王氏"],
	},
};

export const skill = {
	//王凌
	xingqi: {
		audio: 2,
		trigger: { player: "useCard" },
		forced: true,
		locked: false,
		filter(event, player) {
			return get.type(event.card, null, false) !== "delay" && !player.getStorage("xingqi").includes(event.card.name);
		},
		async content(event, trigger, player) {
			player.markAuto("xingqi", [trigger.card.name]);
			game.log(player, "获得了一个", `#g【备(${get.translation(trigger.card.name)})】`);
		},
		marktext: "备",
		intro: {
			content: "$",
			onunmark(storage, player) {
				delete player.storage.xingqi;
			},
		},
		group: "xingqi_gain",
		subSkill: {
			gain: {
				trigger: { player: "phaseJieshuBegin" },
				direct: true,
				filter(event, player) {
					return player.getStorage("xingqi").length > 0;
				},
				async content(event, trigger, player) {
					player.removeSkill("mibei_mark");
					const result = await player
						.chooseButton({
							createDialog: ["星启：是否获得一张牌？", [player.getStorage("xingqi"), "vcard"]],
							ai(button) {
								const card = { name: button.link[2] };
								const player = get.player();
								if (!get.cardPile2(cardx => cardx.name === card.name)) {
									return 0;
								}
								return get.value(card, player) * player.getUseValue(card);
							},
						})
						.forResult();
					if (!result.bool || !result.links?.length) {
						return;
					}
					player.logSkill("xingqi");
					const name = result.links[0][2];
					game.log(player, "移去了一个", `#g【备(${get.translation(name)})】`);
					player.unmarkAuto("xingqi", [name]);
					const card = get.cardPile2(cardx => cardx.name === name);
					if (card) {
						await player.gain({
							cards: [card],
							animate: "gain2",
						});
					}
				},
			},
		},
	},
	xinzifu: {
		audio: "zifu",
		trigger: { player: "phaseUseEnd" },
		forced: true,
		filter(event, player) {
			return player.getStorage("xingqi").length > 0 && !player.hasHistory("useCard", evt => evt.getParent("phaseUse") === event);
		},
		async content(event, trigger, player) {
			game.log(player, "移去了所有", "#g【备】");
			player.unmarkSkill("xingqi");
			player.addTempSkill("xinzifu_limit");
			player.addMark("xinzifu_limit", 1, false);
		},
		ai: {
			neg: true,
			combo: "xingqi",
		},
		subSkill: {
			limit: {
				charlotte: true,
				onremove: true,
				markimage: "image/card/handcard.png",
				intro: {
					content(storage, player) {
						let num = -player.countMark("xinzifu_limit");
						return `手牌上限${num}`;
					},
				},
				mod: {
					maxHandcard(player, num) {
						return num - player.countMark("xinzifu_limit");
					},
				},
			},
		},
	},
	mibei: {
		audio: 2,
		trigger: { player: "useCardAfter" },
		dutySkill: true,
		forced: true,
		locked: false,
		filter(event, player) {
			if (!player.storage.xingqi || !player.storage.xingqi.length) {
				return false;
			}
			const map = { basic: 0, trick: 0, equip: 0 };
			for (const name of player.storage.xingqi) {
				const type = get.type(name);
				if (typeof map[type] === "number") {
					map[type]++;
				}
			}
			return Object.values(map).every(num => num >= 2);
		},
		logAudio: () => 1,
		skillAnimation: true,
		animationColor: "water",
		async content(event, trigger, player) {
			player.awakenSkill(event.name);
			game.log(player, "成功完成使命");
			const types = ["basic", "equip", "trick"];
			const cards = [];
			for (const type of types) {
				const card = get.cardPile2(card => get.type(card) === type);
				if (card) {
					cards.push(card);
				}
			}
			if (cards.length) {
				await player.gain({
					cards,
					animate: "gain2",
				});
			}
			player.addSkills("xinmouli");
		},
		ai: {
			combo: "xingqi",
		},
		group: ["mibei_fail", "mibei_silent"],
		derivation: "xinmouli",
		subSkill: {
			silent: {
				charlotte: true,
				trigger: { player: "phaseZhunbeiBegin" },
				silent: true,
				lastDo: true,
				filter(event, player) {
					return !player.getStorage("xingqi").length;
				},
				async content(event, trigger, player) {
					player.addTempSkill("mibei_mark");
				},
			},
			mark: { charlotte: true },
			fail: {
				audio: "mibei2.mp3",
				trigger: { player: "phaseJieshuBegin" },
				filter(event, player) {
					return !player.getStorage("xingqi").length && player.hasSkill("mibei_mark");
				},
				forced: true,
				async content(event, trigger, player) {
					game.log(player, "使命失败");
					player.awakenSkill("mibei");
					await player.loseMaxHp();
				},
			},
		},
	},
	xinmouli: {
		audio: "mouli",
		enable: "phaseUse",
		usable: 1,
		filter(event, player) {
			return player.getStorage("xingqi").length > 0;
		},
		filterTarget: lib.filter.notMe,
		async content(event, trigger, player) {
			const { target } = event;
			const result = await target
				.chooseButton({
					createDialog: ["谋立：是否获得一张牌？", [player.getStorage("xingqi"), "vcard"]],
					forced: true,
					ai(button) {
						const card = { name: button.link[2] };
						const currentPlayer = _status.event.player;
						return get.value(card, currentPlayer);
					},
				})
				.forResult();
			if (!result.bool || !result.links?.length) {
				return;
			}
			const name = result.links[0][2];
			game.log(player, "移去了一个", `#g【备(${get.translation(name)})】`);
			player.unmarkAuto("xingqi", [name]);
			const card = get.cardPile2(cardx => cardx.name === name);
			if (card) {
				await target.gain({
					cards: [card],
					animate: "gain2",
				});
			}
		},
		ai: {
			combo: "xingqi",
			order: 1,
			result: {
				target(player, target) {
					if (target.hasSkillTag("nogain")) {
						return 0;
					}
					return 1;
				},
			},
		},
	},
	mouli: {
		audio: 2,
		enable: "phaseUse",
		usable: 1,
		filter(event, player) {
			return player.countCards("h") > 0;
		},
		filterCard: true,
		position: "h",
		filterTarget: lib.filter.notMe,
		discard: false,
		lose: false,
		delay: false,
		check(card) {
			return 8 - get.value(card);
		},
		async content(event, trigger, player) {
			const { cards, target } = event;
			player.give(cards, target);
			if (!target.storage.mouli2) {
				target.storage.mouli2 = [];
			}
			if (!target.storage.mouli3) {
				target.storage.mouli3 = [];
			}
			target.storage.mouli2.add(player);
			target.storage.mouli3.push(player);
			target.addSkill("mouli_effect");
		},
		ai: {
			threaten: 1.2,
			order: 4,
			result: {
				target: 1,
			},
		},
		subSkill: {
			effect: {
				trigger: { player: "useCard" },
				forced: true,
				charlotte: true,
				filter(event, player) {
					if (event.card.name !== "sha" && event.card.name !== "shan") {
						return false;
					}
					for (const target of player.storage.mouli3) {
						if (target.isIn()) {
							return true;
						}
					}
					return false;
				},
				logTarget(event, player) {
					return player?.storage.mouli3;
				},
				async content(event, trigger, player) {
					const delay = game.delayx();
					const targets = player.storage.mouli3;
					targets.sortBySeat();
					if (targets.length === 1) {
						const target = targets[0];
						const draw = target.draw(3);
						targets.length = 0;
						await delay;
						await draw;
						return;
					}
					const draw = game.asyncDraw(targets, 3);
					await delay;
					await draw;
					targets.length = 0;
					await game.delayx();
				},
				group: ["mouli_sha", "mouli_shan", "mouli_clear"],
				mark: true,
				intro: {
					content: "已因$获得“谋立”效果",
				},
			},
			sha: {
				enable: "chooseToUse",
				viewAs: { name: "sha" },
				filterCard: { color: "black" },
				position: "he",
				prompt: "将一张黑色牌当做杀使用",
				check(card) {
					return 6 - get.value(card);
				},
				viewAsFilter(player) {
					return player.countCards("he", { color: "black" }) > 0;
				},
				ai: {
					respondSha: true,
					skillTagFilter(player) {
						return player.countCards("he", { color: "black" }) > 0;
					},
				},
			},
			shan: {
				enable: "chooseToUse",
				viewAs: { name: "shan" },
				filterCard: { color: "red" },
				position: "he",
				prompt: "将一张红色牌当做闪使用",
				check(card) {
					return 7 - get.value(card);
				},
				viewAsFilter(player) {
					return player.countCards("he", { color: "red" }) > 0;
				},
				ai: {
					respondShan: true,
					skillTagFilter(player) {
						return player.countCards("he", { color: "red" }) > 0;
					},
				},
			},
			clear: {
				trigger: { global: ["phaseBegin", "dieAfter"] },
				forced: true,
				silent: true,
				popup: false,
				lastDo: true,
				forceDie: true,
				filter(event, player) {
					if (event.name === "die" && player === event.player) {
						return true;
					}
					return player.storage.mouli2.includes(event.player);
				},
				async content(event, trigger, player) {
					if (trigger.name === "die" && player === trigger.player) {
						player.removeSkill("mouli_effect");
						delete player.storage.mouli2;
						delete player.storage.mouli3;
						return;
					}
					player.storage.mouli2.remove(trigger.player);
					while (player.storage.mouli3.includes(trigger.player)) {
						player.storage.mouli3.remove(trigger.player);
					}
					if (!player.storage.mouli2.length) {
						player.removeSkill("mouli_effect");
					}
				},
			},
		},
	},
	zifu: {
		audio: 2,
		trigger: { global: "dieAfter" },
		forced: true,
		filter(event, player) {
			return event.player.storage.mouli2 && event.player.storage.mouli2.includes(player);
		},
		async content(event, trigger, player) {
			await player.loseMaxHp(2);
		},
		ai: {
			combo: "mouli",
			neg: true,
		},
	},
};

export const translate = {
	wangling: "王凌",
	mouli: "谋立",
	mouli_info: "出牌阶段限一次，你可以将一张手牌交给一名其他角色，其获得如下效果直到你的下回合开始：其可以将黑色牌当做【杀】，红色牌当做【闪】使用。其第一次触发“使用【杀】/【闪】结算完成后”的时机时，你摸三张牌。",
	zifu: "自缚",
	zifu_info: "锁定技，当有角色死亡时，若其因你获得的“谋立”效果未过期，则你减2点体力上限。",
	xingqi: "星启",
	xingqi_info: "①当你使用牌时，若此牌不为延时锦囊牌且你没有同名的“备”，则你获得一枚与此牌名称相同的“备”。②结束阶段，你可移去一枚“备”，然后从牌堆中获得一张与此“备”名称相同的牌。",
	xinzifu: "自缚",
	xinzifu_info: "锁定技，出牌阶段结束时，若你本阶段内未使用牌，则你移去所有“备”且本回合的手牌上限-1。",
	mibei: "秘备",
	mibei_info: `使命技。①使命：当你使用的牌结算完成后，若你的“备”中包含的基本牌，锦囊牌，装备牌数量均大于1，则你从牌堆中获得这三种类型的牌各一张并获得技能${get.poptip("xinmouli")}。②失败：结束阶段开始时，若你没有“备”，且你于本回合的准备阶段开始时也没有“备”，则你减1点体力上限。`,
	xinmouli: "谋立",
	xinmouli_info: "出牌阶段限一次，你可以指定一名其他角色。其移去你的一个“备”，然后从牌堆中获得一张与此“备”名称相同的牌。",
	"#xingqi1": "司马氏虽权尊势重，吾等徐图亦无不可！",
	"#xingqi2": "先谋后事者昌，先事后谋者亡！",
	"#zifu1": "有心无力，请罪愿降。",
	"#zifu2": "舆榇自缚，只求太傅开恩！",
	"#mibei1": "密为之备，不可有失。",
	"#mibei2": "事以密成，语以泄败！",
	"#wangling:die": "一生尽忠事魏，不料今日晚节尽毁啊！",
	"#mouli1": "澄汰王室，迎立宗子！",
	"#mouli2": "僣孽为害，吾岂可谋而不行？",
};

export const characterTitle = {
	wangling: "风节格尚",
};

export const characterIntro = {
	wangling: "王凌（172年～251年6月15日），字彦云，太原郡祁县（今山西省祁县）人，三国时期曹魏将领，东汉司徒王允之侄。王凌出身太原王氏祁县房。举孝廉出身，授发干县令，迁中山太守。颇有政绩，迁司空（曹操）掾属。魏文帝曹丕即位，拜散骑常侍、兖州刺史。参加洞口之战，跟从张辽击败吴将吕范，加号建武将军，封宜城亭侯。太和二年（228年），王凌参与石亭之战，跟从曹休征伐东吴，力挽狂澜，历任扬豫二州刺史，治境有方。齐王曹芳继位，拜征东将军，联合孙礼击败吴将全琮，进封南乡侯，授车骑将军、仪同三司，正始九年（248年），代高柔为司空。嘉平元年（249年），代蒋济为太尉。嘉平三年（251年），不满太傅司马懿专擅朝政，联合兖州刺史令狐愚谋立楚王曹彪为帝，事泄自尽，时年八十岁，夷灭三族。",
};

export const rank = "b";

export const rarity = "rare";
