import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	huan_xiaoqiao: {
		sex: "female",
		group: "wu",
		hp: 3,
		skills: ["twshuyin", "twfangyan"],
		names: "桥|null",
	},
};

export const skill = {
	//幻小乔
	twshuyin: {
		audio: 2,
		trigger: { player: "useCardAfter" },
		filter(event, player) {
			const suit = get.suit(event.card, player);
			return player.getHistory("useCard", evt => get.suit(evt.card, player) === suit).indexOf(event) === 0;
		},
		async cost(event, trigger, player) {
			const result = await player
				.chooseButtonTarget({
					createDialog: [
						"姝音：你可摸一张牌并选择一项",
						[
							[
								["effect", "你下次使用的牌（装备牌与延时锦囊牌除外）额外结算X次（X为“芳妍”牌包含的花色数-1且至少为1）"],
								["gain", "令一名角色将一张牌作为“芳妍”牌置于你的武将牌上"],
							],
							"textbutton",
						],
					],
					filterTarget(card, player, target) {
						if (!ui.selected.buttons?.length || ui.selected.buttons[0].link == "effect") {
							return target == player;
						}
						return target.hasCards("he");
					},
					selectTarget() {
						if (!ui.selected.buttons?.length || ui.selected.buttons[0].link == "effect") {
							return -1;
						}
						return 1;
					},
					complexSelect: true,
					ai1(button) {
						return 1 + Math.random();
					},
					ai2(target) {
						if (!ui.selected.buttons?.length) {
							return 0;
						}
						if (ui.selected.buttons[0].link == "effect") {
							return 1;
						}
						return -get.attitude(get.player(), target);
					},
				})
				.forResult();
			if (result?.bool && result.links?.length) {
				event.result = {
					bool: true,
					cost_data: result.links[0],
				};
				if (result.targets?.length && result.links[0] == "gain") {
					event.result.targets = result.targets;
				}
			}
		},
		async content(event, trigger, player) {
			const { targets, cost_data: link } = event;
			await player.draw();
			if (targets?.length) {
				const target = targets[0];
				if (!target.hasCards("he")) return;
				const result = await target
					.chooseCard({
						prompt: `将一张牌作为“芳妍”牌置于${get.translation(player)}的武将牌上`,
						position: "he",
						forced: true,
						ai(card) {
							const { player, target } = get.event();
							if (get.attitude(target, player) > 0) {
								return 114514 - get.value(card);
							} else if (["tao", "jiu"].includes(card.name)) {
								return 0;
							}
							return 6 - get.value(card);
						},
					})
					.set("target", player)
					.forResult();
				if (result?.bool && result.cards?.length) {
					await player.addToExpansion({ cards: result.cards, source: target, animate: "give", gaintag: ["twfangyan"] });
				}
			} else {
				player.addSkill(event.name + "_effect");
				//player.addMark(event.name + "_effect", 1, false);
			}
		},
		init(player, skill) {
			player.addSkill(skill + "_mark");
		},
		onremove(player, skill) {
			player.removeSkill(skill + "_mark");
		},
		subSkill: {
			effect: {
				audio: "twshuyin",
				charlotte: true,
				mark: true,
				intro: {
					content(storage, player) {
						const num = Math.max(
							1,
							player
								.getExpansions("twfangyan")
								.map(cardx => cardx.suit)
								.unique().length - 1
						);
						return `下次使用非装备牌与非延时锦囊牌额外结算${num}次`;
					},
				},
				forced: true,
				locked: false,
				trigger: { player: "useCard" },
				filter(event, player) {
					return !["equip", "delay"].includes(get.type(event.card));
				},
				async content(event, trigger, player) {
					const num = Math.max(
						1,
						player
							.getExpansions("twfangyan")
							.map(cardx => cardx.suit)
							.unique().length - 1
					);
					trigger.effectCount += num;
					player.removeSkill(event.name);
				},
			},
			mark: {
				charlotte: true,
				silent: true,
				popup: false,
				firstDo: true,
				init(player, skill) {
					const history = player.getHistory("useCard");
					if (history.length) {
						player.addTempSkill("twshuyin_used");
						const suits = history.reduce((list, evt) => list.add(get.suit(evt.card, player)), []);
						suits.sort((a, b) => lib.suit.indexOf(b) - lib.suit.indexOf(a));
						player.setStorage("twshuyin_used", suits);
						player.addTip(skill, `${get.translation(skill)}${suits.map(suit => get.translation(suit)).join("")}`, "phaseAfter");
					}
				},
				onremove(player, skill) {
					player.removeTip(skill);
					player.removeSkill("twshuyin_used");
				},
				trigger: { player: "useCard" },
				filter(event, player) {
					return !player.getStorage("twshuyin_used").includes(get.suit(event.card, player));
				},
				async content(event, trigger, player) {
					get.info(event.name).init(player, event.name);
				},
			},
			used: { charlotte: true, onremove: true, intro: { content: "本回合已使用：$" } },
		},
	},
	twfangyan: {
		audio: 2,
		locked: true,
		trigger: { player: ["changeHpAfter", "phaseJieshuBegin"] },
		filter(event, player) {
			return (event.name == "phaseJieshu" || event.changedHp < 0) && player.hasExpansions("twfangyan");
		},
		async content(event, trigger, player) {
			const cards = player.getExpansions(event.name);
			if (cards?.length) {
				await player.gain({ cards, animate: "gain2" });
				await player.draw({ num: cards.length });
			}
		},
		mod: {
			suit(card, suit) {
				const player = get.owner(card) || get.player();
				if (!player) {
					return;
				}
				let suits = player
					.getExpansions("twfangyan")
					.map(cardx => cardx.suit)
					.unique();
				suits = lib.suit.slice().removeArray(suits);
				if (suits.includes(suit)) {
					return "heart";
				}
			},
		},
		intro: {
			content: "expansion",
			markcount: "expansion",
		},
		onremove(player, skill) {
			var cards = player.getExpansions(skill);
			if (cards.length) {
				player.loseToDiscardpile(cards);
			}
		},
		ai: { combo: "twshuyin" },
	},
};

export const translate = {
	huan_xiaoqiao: "幻小乔",
	huan_xiaoqiao_prefix: "幻",
	twshuyin: "姝音",
	twshuyin_info: "你每回合首次使用一种花色的牌后，你可以摸一张牌并选择一项：1.你下次使用的牌（装备牌与延时锦囊牌除外）额外结算X次（X为“芳妍”牌包含的花色数-1且至少为1）；2.令一名角色将一张牌作为“芳妍”牌置于你的武将牌上。",
	twfangyan: "芳妍",
	twfangyan_info: "锁定技，结束阶段或当你的体力值减少后，你可以获得武将牌上所有“芳妍”牌并摸等量张牌。除“芳妍”牌包含的花色外，你所有其他牌的花色均视为♥️。",
	"#twshuyin1": "礼乐声声人耳，太平口口不绝。",
	"#twshuyin2": "江东礼乐乐土，岂是兵戈所及？",
	"#twfangyan1": "军士征战于外，我等当共协于内。",
	"#twfangyan2": "军民同心协力，共抗外来之敌。",
	"#huan_xiaoqiao:die": "纵使同心为国，难阻夫妻别离。",
};

export const characterTitle = {
	huan_xiaoqiao: "潇湘冷月",
};

export const characterIntro = {
	huan_xiaoqiao: "琴谱、药囊与行装。她的性情仍明媚，却不再只是被保护的少女，而开始学着成为周瑜可以安心回望的归处。<br>200年，孙策避过丹徒山刺杀后，大乔成为江东命运转折之人。小乔彼时年少，最初只觉姐姐担忧过甚，直到听闻普道有刺客伏击，方知一念之间便可改变生死。她由此明白，乱世中的女子并非只能等待消息，哪怕一句劝言、一盏灯火，也可能牵动天下。此事之后，她对姐姐更为敬重，也对周瑜所承担的军国之事有了最初的理解。<br>202年，周瑜与孙策共定江东根本之策，常彻夜议军。小乔新入周门，见周瑜白日操练水军，夜间仍以琴音调心、以军图推演。她不懂全部兵略，却能察觉周瑜外表风雅之下的沉重。每逢周瑜归家，她不以离别怨怼，只替他收好琴谱、药囊与行装。她的性情仍明媚，却不再只是被保护的少女，而开始学着成为周瑜可以安心回望的归处。<br>207年，孙策北进合肥，周瑜随军调度，小乔留在江东。此役未能达成袭许迎帝之功，军中多有伤卒归来。小乔随大乔安抚军眷，替阵亡将士家中送去衣粮与书信。她第一次近距离看见战争并非只有凯歌，也有断臂、孤儿与等不到归人的灯。自此，她的温柔不再只是闺中性情，而逐渐变成一种能承接伤痛的力量。<br>208年，赤壁大战爆发。周瑜任都督在前线迎曹，小乔则留在后方照料军眷、伤兵与孩童。曹军压境时，流言四起，有人称江东将亡，有人劝士族早作退路。小乔没有参与军议，却在夜里组织女眷缝补军衣、募集药材、点灯守候。赤壁火起之夜，江风将远处火光映红天际，她抱着周瑜琴，彻夜未眠。战报众人称周郎破曹，小乔却知那场胜利背后，也有无数后方之人的忍耐。<br>209年，周瑜提出取蜀大略后，夫妻聚少离多。小乔起初难免不舍，曾问周瑜：“赤壁已胜，江东不能安享几年太平么？”周瑜答，曹操虽退，天下未定；若此时停步，日后江东仍将受制于人。小乔沉默良久，终为他整理西征衣甲。她明白自己嫁的不是只属于家中的周郎，而是孙吴最锋利也最疲惫的一柄剑。<br>214年，成都既下，周瑜病势加重。小乔赶至军中，见他案上仍铺着蜀中地图，笔已凉透，手边却仍压着军书。她没有哭闹，只静静替他收起断弦之琴，劝其暂歇。周瑜笑言：“待天下定，吾便与卿归江东听曲。”小乔明知这话或难实现，却仍点头应下。此后她留在军中一段时日，安抚将士家眷，也照料周瑜病体，成为军营中一抹安定人心的柔光。<br>216年，周瑜病逝。小乔亲手将一袭并蒂莲香囊放入棺中，那是她出嫁时所绣，原盼夫妻长久相守，终成送别之物。孙策扶灵痛哭，大乔亦陪伴其侧。小乔没有在众人面前失态，只在夜深独坐琴前，轻拨断弦。自此，她由明媚少女真正成为周门主母，教养子弟，照拂部家眷，将周瑜未竟之志以另一种方式留在吴国人心目中。<br>220年，孙策北伐破洛阳，天下归吴。凯歌传至江东时，小乔已不再年轻。她没有如众人般欢呼许久，只命人取出周瑜善琴，焚香告祭。她知道这场统一中有周瑜的一生，也有许多未能归来之人的名字。后来吴宫设宴庆功，小乔席间不多言，只将一卷散落书赠予周氏子弟，书中夹着并蒂莲香囊。她希望后人记得，天下不是只靠烈火与刀兵得来，也靠有人在后方守住家门、礼乐与人心。",
};

export const rank = "am";

export const rarity = "epic";
