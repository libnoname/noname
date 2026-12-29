import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	xin_mamidi: {
		sex: "male",
		group: "qun",
		hp: 3,
		skills: ["chengye", "buxu"],
	},
};

export const skill = {
	//马日磾
	chengye: {
		audio: 3,
		liujing_filter: [
			function (card) {
				return get.type(card, null, false) == "trick" && get.is.damageCard(card);
			},
			card => get.type(card, null, false) == "basic",
			card => get.name(card, false) == "wuxie",
			card => get.name(card, false) == "wuzhong",
			card => get.name(card, false) == "lebu",
			card => get.type(card, null, false) == "equip",
		],
		getLiujing(player, index) {
			var filter = lib.skill.chengye.liujing_filter[index],
				expansion = player.getExpansions("chengye");
			for (var i of expansion) {
				if (filter(i)) {
					return i;
				}
			}
			return false;
		},
		trigger: {
			global: ["useCardAfter", "loseAfter", "cardsDiscardAfter", "loseAsyncAfter", "equipAfter"],
		},
		forced: true,
		filter(event, player) {
			if (player == event.player) {
				return false;
			}
			if (event.name == "useCard") {
				if (!event.card.isCard) {
					return false;
				}
				var cards = event.cards.filterInD();
				if (!cards.length) {
					return false;
				}
			} else if (event.name != "cardsDiscard") {
				var cards = event.getd(null, "cards2").filter(function (card) {
					if (get.position(card, true) != "d") {
						return false;
					}
					var type = get.type(card, null, false);
					return type == "delay" || type == "equip";
				});
				cards.removeArray(event.getd(player, "cards2"));
				if (!cards.length) {
					return false;
				}
			} else {
				var evtx = event.getParent();
				if (evtx.name != "orderingDiscard") {
					return false;
				}
				var evt2 = evtx.relatedEvent || evtx.getParent();
				if (evt2.name != "phaseJudge" || evt2.player == player) {
					return;
				}
				var cards = event.cards.filter(function (card) {
					if (get.position(card, true) != "d") {
						return false;
					}
					var type = get.type(card, null, false);
					return type == "delay";
				});
				if (!cards.length) {
					return false;
				}
			}
			for (var i = 0; i < 6; i++) {
				if (lib.skill.chengye.getLiujing(player, i)) {
					continue;
				}
				for (var j of cards) {
					if (lib.skill.chengye.liujing_filter[i](j)) {
						return true;
					}
				}
			}
			return false;
		},
		async content(event, trigger, player) {
			var cards,
				cards2 = [];
			if (trigger.name == "useCard") {
				cards = trigger.cards.filterInD();
			} else if (trigger.name != "cardsDiscard") {
				cards = trigger.getd().filter(function (card) {
					if (card.original == "j" || get.position(card, true) != "d") {
						return false;
					}
					var type = get.type(card, null, false);
					return type == "delay" || type == "equip";
				});
				cards.removeArray(trigger.getd(player));
			} else {
				cards = trigger.cards.filter(function (card) {
					if (get.position(card, true) != "d") {
						return false;
					}
					var type = get.type(card, null, false);
					return type == "delay";
				});
			}
			for (var i = 0; i < 6; i++) {
				if (lib.skill.chengye.getLiujing(player, i)) {
					continue;
				}
				for (var j of cards) {
					if (lib.skill.chengye.liujing_filter[i](j)) {
						cards.remove(j);
						cards2.push(j);
						break;
					}
				}
				if (!cards.length) {
					break;
				}
			}
			const next = player.addToExpansion(cards2, "gain2");
			next.gaintag.add("chengye");
			await next;
		},
		onremove(player, skill) {
			var cards = player.getExpansions(skill);
			if (cards.length) {
				player.loseToDiscardpile(cards);
			}
		},
		mark: true,
		marktext: "经",
		intro: {
			name: "六经",
			markcount: "expansion",
			content: "expansion",
			mark(dialog, storage, player) {
				let list1 = [],
					list2 = [];
				var list = ["《诗经》", "《尚书》", "《仪礼》", "《易经》", "《乐经》", "《春秋》"];
				var desc = ["伤害类锦囊牌", "基本牌", "无懈可击", "无中生有", "乐不思蜀", "装备牌"];
				const addNewRow = lib.element.dialog.addNewRow.bind(dialog);
				dialog.css({ width: "60%" });
				for (var i = 0; i < 6; i++) {
					var card = lib.skill.chengye.getLiujing(player, i);
					(i <= 2 ? list1 : list2).addArray([
						{ item: list[i] + '<div class="text center">' + desc[i] + "</div>", ratio: 6 },
						{ item: card ? [card] : [], ratio: 6 },
					]);
				}
				addNewRow(...list1);
				addNewRow(...list2);
			},
		},
		group: "chengye_gain",
		subSkill: {
			gain: {
				audio: "chengye",
				trigger: { player: "phaseUseBegin" },
				filter(event, player) {
					return player.getExpansions("chengye").length >= 6;
				},
				forced: true,
				async content(event, trigger, player) {
					await player.gain(player.getExpansions("chengye"), "gain2");
				},
			},
		},
	},
	buxu: {
		audio: 2,
		enable: "phaseUse",
		filter(event, player) {
			if (!player.hasSkill("chengye", null, null, false)) {
				return false;
			}
			const num = player.countMark("buxu_mark") + 1;
			return player.countCards("he") >= num && player.getExpansions("chengye").length < 6;
		},
		chooseButton: {
			chooseControl(event, player) {
				const list = ["诗经", "尚书", "仪礼", "易经", "乐经", "春秋"];
				const choices = [];
				for (let i = 0; i < 6; i++) {
					if (!lib.skill.chengye.getLiujing(player, i)) {
						choices.push(list[i]);
					}
				}
				choices.push("cancel2");
				return choices;
			},
			check(event, player) {
				const list = [4, 3, 5, 0, 2, 1];
				const choice = list.find(num => {
					if (lib.skill.chengye.getLiujing(player, num)) {
						return false;
					}
					const jingdian = ["诗经", "尚书", "仪礼", "易经", "乐经", "春秋"][num];
					return !player.getStorage("buxu_ai").includes(jingdian);
				});
				if (choice) {
					return choice;
				}
				return "cancel2";
			},
			dialog(event, player) {
				const num = player.countMark("buxu_mark") + 1;
				return ui.create.dialog("###补续###弃置" + get.cnNumber(num) + "张牌并补充一张“六经”");
			},
			prompt(links, player) {
				const num = player.countMark("buxu_mark") + 1;
				return "弃置" + get.cnNumber(num) + "张牌并补充一张《" + links.control + "》";
			},
			backup(result, player) {
				return {
					audio: "buxu",
					index: ["诗经", "尚书", "仪礼", "易经", "乐经", "春秋"].indexOf(result.control),
					filterCard: lib.filter.cardDiscardable,
					position: "he",
					selectCard: () => {
						return get.player().countMark("buxu_mark") + 1;
					},
					ai1(card) {
						const player = get.player();
						if (
							player.needsToDiscard(0, (i, player) => {
								return !ui.selected.cards.includes(i) && !player.canIgnoreHandcard(i);
							})
						) {
							return 10 / Math.max(0.1, get.value(card));
						}
						return 5 - (player.countMark("buxu_mark") + 1) - get.value(card);
					},
					ai2: () => 1,
					async content(event, trigger, player) {
						const index = get.info("buxu_backup").index;
						const chice = ["诗经", "尚书", "仪礼", "易经", "乐经", "春秋"][index];
						const filter = get.info("chengye").liujing_filter[index];
						const card = get.cardPile2(filter);
						if (card) {
							event.getParent().buxu = true;
							player.addTempSkill("buxu_mark", "phaseUseAfter");
							player.addMark("buxu_mark", 1, false);
							const next = player.addToExpansion(card, "gain2");
							next.gaintag.add("chengye");
							await next;
						} else {
							game.log(`但是牌堆里没有《${chice}》`);
							player.chat("我chovy！你们拿经典你们给我拿有的啊！");
							player.addTempSkill("buxu_ai", "phaseUseAfter");
							player.markAuto("buxu_ai", [chice]);
						}
					},
					ai: { result: { player: 1 } },
				};
			},
		},
		ai: {
			combo: "chengye",
			order(item, player) {
				const num = player.countMark("buxu_mark");
				if (player.countCards("he", card => get.value(card) <= 6) >= num * 2) {
					return 10;
				}
				return 1;
			},
			result: { player: 1 },
		},
		subSkill: {
			backup: {},
			mark: {
				charlotte: true,
				onremove: true,
				intro: { content: "本阶段已成功“补续”#次" },
			},
			ai: {
				charlotte: true,
				onremove: true,
			},
		},
	},
};

export const translate = {
	xin_mamidi: "手杀马日磾",
	xin_mamidi_prefix: "手杀",
	chengye: "承业",
	chengye_info: `锁定技。①其他角色使用的非转化牌结算结束后，或其他角色的装备牌和延时锦囊牌进入弃牌堆后，或有延时锦囊牌因其他角色执行判定阶段的流程而进入弃牌堆后，若你的${get.poptip({
		id: "chengye_liujing",
		name: "六经",
		type: "character",
		info: '<span style="font-family:yuanli"><li>《诗经》：伤害类锦囊牌<br><li>《尚书》：基本牌<br><li>《仪礼》：无懈可击<br><li>《易经》：无中生有<br><li>《乐经》：乐不思蜀<br><li>《春秋》：装备牌</span>',
	})}有空缺的位置可以置入此牌，则你将此牌置于你武将牌上，填补${get.poptip("chengye_liujing")}的对应位置。②出牌阶段开始时，若你的${get.poptip("chengye_liujing")}没有空缺的位置，则你获得所有${get.poptip("chengye_liujing")}。`,
	buxu: "补续",
	buxu_info: `出牌阶段，若你拥有${get.poptip("chengye")}且你的${get.poptip("chengye_liujing")}中有空缺的位置，则你可以弃置X+1张牌并选择一种空缺的${get.poptip("chengye_liujing")}（X为你本阶段内发动过此技能成功填补${get.poptip("chengye_liujing")}的次数）。系统从牌堆中检索一张对应的牌，然后你将此牌置于你武将牌上，填补${get.poptip("chengye_liujing")}的对应位置。`,
	"#chengye1": "勤学于未长，立志于未壮。",
	"#chengye2": "志在坚且行，学在勤且久。",
	"#chengye3": "承继族贤之业，弘彰孔儒之学。",
	"#buxu1": "今世俗儒穿凿，不加补续，恐疑误后学。",
	"#buxu2": "经籍去圣久远，文字多谬，当正定《六经》。",
	"#xin_mamidi:die": "袁公路！汝怎可欺我！",
};

export const characterTitle = {
	xin_mamidi: "少传融业",
};

export const rank = "b";

export const rarity = "rare";
