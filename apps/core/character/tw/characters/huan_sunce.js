import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	huan_sunce: {
		sex: "male",
		group: "wu",
		hp: 4,
		skills: ["twliwu", "twsaoting", "twjianyan"],
	},
};

export const skill = {
	//幻孙策
	twliwu: {
		audio: 4,
		logAudio(event, player) {
			if (player == event.player) {
				if (player.isDamaged()) {
					return ["twliwu2.mp3"];
				}
				return ["twliwu3.mp3"];
			}
			return ["twliwu1.mp3"];
		},
		forced: true,
		trigger: {
			global: ["changeHpAfter", "gainMaxHpAfter", "loseMaxHpAfter"],
		},
		filter(event, player) {
			return get.info("twguose").damageStatusChanged(event.player, event);
		},
		async content(event, trigger, player) {
			const result = await player.draw().forResult();
			if (result?.cards?.length) {
				if (result.cards.some(card => get.type(card) == "basic")) {
					player.addTempSkill(event.name + "_dam", "roundStart");
					player.addMark(event.name + "_dam", 1, false);
				}
			}
		},
		subSkill: {
			dam: {
				audio: "twliwu",
				logAudio: () => ["twliwu4.mp3"],
				charlotte: true,
				onremove: true,
				forced: true,
				locked: false,
				intro: { content: "本轮你下次造成伤害+#" },
				trigger: { source: "damageBegin2" },
				filter(event, player) {
					return player.hasMark("twliwu_dam");
				},
				async content(event, trigger, player) {
					trigger.num += player.countMark(event.name);
					player.removeSkill(event.name);
				},
			},
		},
	},
	twsaoting: {
		audio: 2,
		logAudio: index => (typeof index == "number" ? `twsaoting${index}.mp3` : 2),
		zhuanhuanji: true,
		marktext: "☯",
		mark: true,
		intro: {
			content(storage, player) {
				if (!storage) {
					return `转换技，你可将一张伤害牌当【决斗】使用。若你以此法使用牌指定了已受伤角色为目标，你摸一张牌`;
				}
				return `转换技，你可将一张伤害牌当【酒】使用。若你以此法使用牌指定了已受伤角色为目标，你摸一张牌`;
			},
		},
		enable: "chooseToUse",
		popup: false,
		filterCard(card) {
			return get.is.damageCard(card);
		},
		filter(event, player) {
			const name = player.storage.twsaoting ? "jiu" : "juedou";
			return player.hasCards("hes", card => get.is.damageCard(card)) && event.filterCard(get.autoViewAs({ name }, "unsure"), player, event);
		},
		position: "hes",
		viewAs(cards, player) {
			const storage = player.storage.twsaoting;
			const name = storage ? "jiu" : "juedou";
			return { name };
		},
		prompt(event, player) {
			return `你可以将一张伤害牌当做${player.storage.twsaoting ? "【酒】" : "【决斗】"}使用`;
		},
		check(card) {
			return 10 - get.value(card);
		},
		async precontent(event, trigger, player) {
			player.logSkill("twsaoting", null, null, null, [event.result.card.name == "jiu" ? 2 : 1]);
			player.changeZhuanhuanji("twsaoting");
			player
				.when({ player: "useCard" })
				.filter(evt => evt.getParent() == event.getParent())
				.step(async (event, trigger, player) => {
					if (trigger.targets?.some(target => target.isDamaged())) {
						await player.draw();
					}
				});
		},
		hiddenCard(player, name) {
			const storage = player.storage.twsaoting;
			const namex = storage ? "jiu" : "juedou";
			return name == namex && player.hasCards("hes", card => get.is.damageCard(card));
		},
		ai: {
			order(item, player) {
				player ??= get.player();
				return get.order({ name: player.storage.twsaoting ? "jiu" : "juedou" }, player) + 0.1;
			},
			result: { player: 1 },
		},
	},
	twjianyan: {
		audio: 3,
		logAudio: () => 1,
		derivation: ["twhuju", "twsuzhen", "twdangjiang", "twjizhi"],
		persevereSkill: true,
		forced: true,
		locked: false,
		trigger: {
			player: "enterGame",
			global: "phaseBefore",
		},
		filter(event, player) {
			return game.hasPlayer(current => !current.hasSkill("twhuju")) && (event.name != "phase" || game.phaseNumber == 0);
		},
		logTarget(event, player) {
			return game.filterPlayer(current => !current.hasSkill("twhuju")).sortBySeat();
		},
		async content(event, trigger, player) {
			const targets = event.targets;
			await game.doAsyncInOrder(targets, async target => {
				await target.addSkills("twhuju");
			});
		},
		group: "twjianyan_dying",
		subSkill: {
			dying: {
				audio: "twjianyan",
				logAudio: () => ["twjianyan2.mp3", "twjianyan3.mp3"],
				skillAnimation: true,
				animationColor: "wood",
				trigger: { global: "dying" },
				prompt2(event, player) {
					return "选择任意角色令其失去【虎踞】（可选择0），然后你回复等量体力，获得等量非伤害牌并入幻";
				},
				async content(event, trigger, player) {
					const targetx = game.filterPlayer(current => current.hasSkill("twhuju"));
					const result = targetx.length
						? await player
								.chooseTarget({
									prompt: "翦魇：选择任意其他角色令其失去【虎踞】，然后你回复等量体力，获得等量非伤害牌并入幻，或点击“取消”直接入幻",
									filterTarget(card, player, target) {
										return target.hasSkill("twhuju");
									},
									selectTarget: [1, Infinity],
									ai(target) {
										const { player, targetx } = get.event();
										if (game.hasPlayer(current => current.isDying() && current.hasSkill("twhuju"))) {
											return target.isDying() && target.hasSkill("twhuju");
										}
										if (player == targetx && ui.selected.targets.length < 1 - player.hp) {
											return Math.abs(get.attitude(player, target)) + 1;
										}
										return 0;
									},
								})
								.set("targetx", trigger.player)
								.forResult()
						: { bool: false };
					if (result?.bool && result.targets?.length) {
						const targets = result.targets.sortBySeat();
						targetx.removeArray(targets);
						await game.doAsyncInOrder(targets, async target => {
							await target.removeSkills("twhuju");
						});
						await player.recover(targets.length);
						const cards = [];
						for (let i = 0; i < targets.length; i++) {
							const card = get.cardPile(card => !get.tag(card, "damage") && !cards.includes(card));
							if (card) {
								cards.push(card);
							} else {
								break;
							}
						}
						if (cards.length) {
							await player.gain({ cards, animate: "draw" });
						}
					}
					if (targetx.length) {
						await game.doAsyncInOrder(targetx, async target => {
							if (!target.storage.twhuju) {
								target.changeZhuanhuanji("twhuju");
							}
						});
					}
					player.changeSkin({ characterName: "huan_sunce" }, "huan_sunce_shadow");
					await player.changeSkills(["twsuzhen", "twdangjiang", "twjizhi"], ["twliwu", "twsaoting", "twjianyan"]);
				},
			},
		},
	},
	twhuju: {
		zhuanhuanji: true,
		locked: true,
		marktext: "☯",
		mark: true,
		intro: {
			content(storage, player) {
				if (!storage) {
					return `锁定技，转换技，你令${get.poptip("twjianyan")}拥有者的手牌上限+1`;
				}
				return `锁定技，转换技，你令${get.poptip("twjizhi")}拥有者的出【杀】次数+1`;
			},
		},
		global: "twhuju_buff",
		subSkill: {
			buff: {
				mod: {
					maxHandcard(player, num) {
						if (player.hasSkill("twjianyan")) {
							return num + game.countPlayer(current => current.hasSkill("twhuju") && !current.storage.twhuju);
						}
					},
					cardUsable(card, player, num) {
						if (player.hasSkill("twjizhi") && card.name == "sha") {
							return num + game.countPlayer(current => current.hasSkill("twhuju") && current.storage.twhuju);
						}
					},
				},
			},
		},
	},
	twsuzhen: {
		audio: 3,
		logAudio: index => (typeof index == "number" ? `twsuzhen${index}.mp3` : 2),
		forced: true,
		trigger: {
			global: ["changeHpAfter", "gainMaxHpAfter", "loseMaxHpAfter"],
		},
		filter(event, player) {
			return get.info("twguose").damageStatusChanged(event.player, event) && event.player.hasCards("he");
		},
		popup: false,
		logTarget: "player",
		async content(event, trigger, player) {
			const target = event.targets[0];
			player.logSkill(event.name, null, null, null, [player == target ? 2 : 1]);
			const result =
				target == player
					? await player
							.chooseCard({
								forced: true,
								prompt: "肃阵：请展示一张牌",
								position: "he",
								ai(card) {
									if (get.type(card) == "basic") {
										return 1;
									}
									return -get.value(card);
								},
							})
							.forResult()
					: await player.gainPlayerCard({ forced: true, position: "he", target }).forResult();
			if (result?.bool && (result.cards?.length || result.links?.length)) {
				const cards = result.cards ?? result.links;
				if (player == target) {
					await player.showCards(cards, `${get.translation(player)}发动了【${get.translation(event.name)}】`);
				}
				if (cards.some(card => get.type(card) == "basic")) {
					player.logSkill(event.name, null, null, null, [3]);
					await player.recover();
				}
			}
		},
	},
	twdangjiang: {
		audio: 2,
		enable: "chooseToUse",
		zhuanhuanji: true,
		marktext: "☯",
		mark: true,
		locked: false,
		mod: {
			targetInRange(card) {
				if (card?.storage?.twdangjiang) {
					return true;
				}
			},
		},
		intro: {
			content(storage, player) {
				if (!storage) {
					return `转换技，你可将一张非伤害牌当【无中生有】使用。若你以此法使用牌指定了未受伤角色为目标，你摸一张牌`;
				}
				return `转换技，你可将一张非伤害牌当无距离限制的任意【杀】使用。若你以此法使用牌指定了未受伤角色为目标，你摸一张牌`;
			},
		},
		filter(event, player) {
			if (!player.hasCards("hes", card => !get.tag(card, "damage"))) {
				return false;
			}
			return get.inpileVCardList(info => {
				const name = player.storage.twdangjiang ? "sha" : "wuzhong";
				if (name != info[2]) {
					return false;
				}
				return event.filterCard(
					get.autoViewAs(
						{
							name: info[2],
							nature: info[3],
							storage: { twdangjiang: true },
						},
						"unsure"
					),
					player,
					event
				);
			}).length;
		},
		chooseButton: {
			dialog(event, player) {
				const list = get.inpileVCardList(info => {
					const name = player.storage.twdangjiang ? "sha" : "wuzhong";
					if (name != info[2]) {
						return false;
					}
					return event.filterCard(
						get.autoViewAs(
							{
								name: info[2],
								nature: info[3],
								storage: { twdangjiang: true },
							},
							"unsure"
						),
						player,
						event
					);
				});
				return ui.create.dialog("荡疆", [list, "vcard"]);
			},
			check(button) {
				if (_status.event.getParent().type != "phase") {
					return 1;
				}
				const player = get.player();
				return player.getUseValue({
					name: button.link[2],
					nature: button.link[3],
					storage: { twdangjiang: true },
				});
			},
			backup(links, player) {
				return {
					filterCard(card) {
						return !get.tag(card, "damage");
					},
					audio: "twdangjiang",
					popname: true,
					check(card) {
						return 10 - get.value(card);
					},
					position: "hse",
					viewAs: {
						name: links[0][2],
						nature: links[0][3],
						storage: { twdangjiang: true },
					},
					log: false,
					async precontent(event, trigger, player) {
						player.logSkill("twdangjiang", null, null, null, [event.result.card.name == "wuzhong" ? 1 : 2]);
						player.changeZhuanhuanji("twdangjiang");
						player
							.when({ player: "useCard" })
							.filter(evt => evt.getParent() == event.getParent())
							.step(async (event, trigger, player) => {
								if (trigger.targets?.some(target => !target.isDamaged())) {
									await player.draw();
								}
							});
					},
				};
			},
			prompt(links, player) {
				return "将一张非伤害牌当做" + (get.translation(links[0][3]) || "") + get.translation(links[0][2]) + "使用";
			},
		},
		hiddenCard(player, name) {
			if (!lib.inpile.includes(name)) {
				return false;
			}
			const namex = player.storage.twdangjiang ? "sha" : "wuzhong";
			return name == namex && player.hasCards("hes", card => !get.tag(card, "damage"));
		},
		ai: {
			order(item, player) {
				player ??= get.player();
				return get.order({ name: player.storage.twdangjiang ? "sha" : "wuzhong" }, player) + 0.1;
			},
			result: { player: 1 },
		},
	},
	twjizhi: {
		audio: 2,
		persevereSkill: true,
		trigger: { player: "dying" },
		skillAnimation: true,
		animationColor: "wood",
		derivation: ["twhuju", "twliwu", "twsaoting", "twjianyan"],
		filter(event, player) {
			return game.hasPlayer(current => current != player && current.hasSkill("twhuju"));
		},
		async cost(event, trigger, player) {
			event.result = await player
				.chooseTarget({
					prompt: get.prompt(event.skill),
					prompt2: "选择任意角色令其失去【虎踞】，然后你回复等量体力并获得等量伤害牌，然后你退幻",
					filterTarget(card, player, target) {
						return target.hasSkill("twhuju");
					},
					selectTarget: [1, Infinity],
					ai(target) {
						if (ui.selected.targets.length < 1 - player.hp) {
							return Math.abs(get.attitude(player, target)) + 1;
						}
						return 0;
					},
				})
				.forResult();
		},
		async content(event, trigger, player) {
			const targets = event.targets.sortBySeat();
			const targetx = game.filterPlayer(current => current != player && current.hasSkill("twhuju") && !targets.includes(current)).sortBySeat();
			await game.doAsyncInOrder(targets, async target => {
				await target.removeSkills("twhuju");
			});
			await player.recover(targets.length);
			const cards = [];
			for (let i = 0; i < targets.length; i++) {
				const card = get.cardPile(card => get.tag(card, "damage") && !cards.includes(card));
				if (card) {
					cards.push(card);
				} else {
					break;
				}
			}
			if (cards.length) {
				await player.gain({ cards, animate: "draw" });
			}
			if (targetx.length) {
				await game.doAsyncInOrder(targetx, async target => {
					if (target.storage.twhuju) {
						target.changeZhuanhuanji("twhuju");
					}
				});
			}
			player.changeSkin({ characterName: "huan_sunce" }, "huan_sunce");
			await player.changeSkills(["twliwu", "twsaoting", "twjianyan"], ["twsuzhen", "twdangjiang", "twjizhi"]);
		},
	},
};

export const translate = {
	huan_sunce: "幻孙策",
	huan_sunce_prefix: "幻",
	twliwu: "励伍",
	twliwu_info: `锁定技，有角色的${get.poptip("twguose_tip")}发生变化后，你摸一张牌，若其中有基本牌，你本轮下一次造成伤害+1。`,
	twsaoting: "扫庭",
	twsaoting_info: "转换技，阳：你可将一张伤害牌当【决斗】使用；阴：你可将一张伤害牌当【酒】使用。若你以此法使用牌指定了已受伤角色为目标，你摸一张牌。",
	twjianyan: "翦魇",
	twjianyan_info: `${get.poptip("rule_chihengji")}，游戏开始时，你令所有角色获得${get.poptip("twhuju")}。当有角色进入濒死状态时，你可以选择任意角色（数量可为0），你令这些角色失去${get.poptip("twhuju")}，然后你回复等量体力并获得等量的非伤害牌。将其余角色的${get.poptip("twhuju")}转化为“阴”，然后入幻。`,
	twhuju: "虎踞",
	twhuju_info: `锁定技，转换技，阳：你令${get.poptip("twjianyan")}拥有者的手牌上限+1；阴：你令${get.poptip("twjizhi")}拥有者的出【杀】次数+1。`,
	twsuzhen: "肃阵",
	twsuzhen_info: `锁定技，有角色的${get.poptip("twguose_tip")}发生变化后，你获得其一张牌（若目标为你，则改为展示），若其中有基本牌，你回复1点体力。`,
	twdangjiang: "荡疆",
	twdangjiang_info: "转换技，阳：你可将一张非伤害牌当【无中生有】使用；阴：你可以将一张非伤害牌当无距离限制的任意【杀】使用。若你以此法使用牌指定了未受伤角色为目标，你摸一张牌。",
	twjizhi: "寄志",
	twjizhi_info: `${get.poptip("rule_chihengji")}，当你进入濒死状态时，你可以选择任意角色，你令这些角色失去${get.poptip("twhuju")}，然后你回复等量体力并获得等量的伤害牌。将其余角色的${get.poptip("twhuju")}转化为“阳”，然后退幻。`,
	"#twliwu1": "终有一日，我必尽得江东！",
	"#twliwu2": "兵马在我之手，何患玉玺有失？",
	"#twliwu3": "众将与我同心讨贼，来日皆可踞土封疆！",
	"#twliwu4": "转战大江南北，扬我孙氏之名！",
	"#twsaoting1": "尽诛宵小妖邪，吾必不死不休！",
	"#twsaoting2": "若不扫平群寇，何可为江东之主！",
	"#twjianyan1": "今九州俱裂，然终为我囊中之物！",
	"#twjianyan2": "据三江以观成败，再伺进图之机。",
	"#twjianyan3": "功伐无往不利，霸业当在此时！",
	"#twsuzhen1": "吾已扫平战事，当卸天下之兵！",
	"#twsuzhen2": "修兵当贵于精，孰言多多益善？",
	"#twsuzhen3": "天下已由吾统，汝等俯手足矣！",
	"#twdangjiang1": "霸王在世，亦难成吾这般功业！",
	"#twdangjiang2": "拓宇开疆，四野当颂吾名！",
	"#twjizhi1": "今非哭泣之时，汝当继父兄之任！",
	"#twjizhi2": "三江已靖，四海之业当由汝开创！",
	"#huan_sunce:die": "尔等宵小，便是斗至阴司，也还是我赢！",
	"#huan_sunce_shadow:die": "未能尽扫九州，只恨大梦先觉……",
};

export const dynamicTranslate = {
	twsaoting(player, skill) {
		const bool = player.storage[skill];
		let yang = "你可将一张伤害牌当【决斗】使用",
			yin = "你可将一张伤害牌当【酒】使用";
		if (bool) {
			yin = `<span class='bluetext'>${yin}</span>`;
		} else {
			yang = `<span class='firetext'>${yang}</span>`;
		}
		let start = "转换技，",
			end = "。若你以此法使用牌指定了已受伤角色为目标，你摸一张牌。";
		return `${start}阳：${yang}；阴：${yin}${end}`;
	},
	twhuju(player, skill) {
		const bool = player.storage[skill];
		let yang = `你令${get.poptip("twjianyan")}拥有者的手牌上限+1`,
			yin = `你令${get.poptip("twjizhi")}拥有者的出【杀】次数+1`;
		if (bool) {
			yin = `<span class='bluetext'>${yin}</span>`;
		} else {
			yang = `<span class='firetext'>${yang}</span>`;
		}
		return `锁定技，转换技，阳：${yang}；阴：${yin}。`;
	},
	twdangjiang(player, skill) {
		const bool = player.storage[skill];
		let yang = "你可将一张非伤害牌当【无中生有】使用",
			yin = "你可将一张非伤害牌当无距离限制的任意【杀】使用";
		if (bool) {
			yin = `<span class='bluetext'>${yin}</span>`;
		} else {
			yang = `<span class='firetext'>${yang}</span>`;
		}
		let start = "转换技，",
			end = "。若你以此法使用牌指定了未受伤角色为目标，你摸一张牌。";
		return `${start}阳：${yang}；阴：${yin}${end}`;
	},
};

export const characterTitle = {
	huan_sunce: "问鼎中原",
};

export const characterIntro = {
	huan_sunce: "200年，丹徒山狩猎前夕，孙策仍如往常般轻骑出行，不喜重重扈从。大乔数次苦劝，张纮亦直言许贡余党未尽，不可轻身犯险。孙策起初不以为意，后见大乔泣不成声，终改路线、增护卫。果然，许贡门客伏于旧道，刺杀之谋败露。孙策亲见死局近在咫尺，自此知晓勇武虽可破敌，却不可替代听谏与自省。<br>201年，孙策肃清许贡余党，江东上下人心惶惶。其本欲重刑震慑，然大乔婉言劝其“诛首恶而安余众”，周瑜亦进言应收拢士族、整顿山越。孙策遂一改早年急烈之性，于杀伐之外施以安抚。此后江东诸郡渐稳，孙策始从“小霸王”转为真正能统御一方的君主。<br>202年，袁绍病亡，北方局势震荡。孙策与周瑜彻夜论天下形势，始定“先固江东，后取荆益，伺机北上”之策。孙策虽仍好亲临军前，却不再逞一时之勇，而是重用周瑜、张昭、鲁肃等人分理军政。其锋芒未减，只是锋芒之上，渐生帝王的耐心。<br>207年，曹操北征乌桓，许都一带相对空虚。孙策采纳周瑜“袭许迎帝”之策，亲率精锐北进。此役未能成功，曹仁、李典死守要害，军最终止步于合肥一线。孙策虽败，却首次真正撼动中原，使曹操将其视为心腹大患。<br>208年，曹操南征，荆州震动。赤壁之战前，诸将多疑惧曹军声势，孙策却未夺周瑜都督之权，只坐镇建业调粮、调船、调兵，全力支持周瑜决断。赤壁火起，曹操北退，孙策顺势取江陵，控扼长江中游。此战后，孙策明白，不每一战都亲自站在最前，能让英才尽展其能，亦是霸王之道。<br>214年，孙策采纳周瑜生前“取蜀并张鲁，图北方”之略，亲提大军西进。法正、张松暗通吴军，蜀中门户渐开，然张任等人坚守甚烈，吴军亦付出沉重代价。成都既下，刘璋降，孙策握扬、荆、益三州，天下大势第一次真正向孙氏倾斜。此时的孙策已非当年丹徒山前轻身逐猎之人，他开始懂得，霸业不是快意驰骋，而是背负万民归处。<br>220年，曹操病逝，曹丕继位。孙策乘魏国内部未稳，发动全面北伐。洛阳城破之日，群臣劝进，孙策手持玉圭，忽想起二十年前丹徒旧道上的伏弩。若无大乔一谏，若无张纮直言，若无周瑜相知，他早已埋骨江东。于是他命人将古锭刀置于殿侧，玉圭置于案前，以示自己“一生从刀锋起，却终须以礼法定天下”。",
};

export const rank = "bm";

export const rarity = "rare";
