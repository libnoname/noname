import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	wangcan: {
		sex: "male",
		group: "qun",
		hp: 3,
		skills: ["xinfu_sanwen", "xinfu_qiai", "xinfu_denglou"],
	},
};

export const skill = {
	xinfu_sanwen: {
		audio: 2,
		usable: 1,
		trigger: {
			player: "gainAfter",
			global: "loseAsyncAfter",
		},
		filter(event, player) {
			var cards = event.getg(player);
			if (!cards || !cards.length) {
				return false;
			}
			var namelist = [];
			var namedlist = [];
			for (var i = 0; i < cards.length; i++) {
				namelist.add(get.name(cards[i]));
			}
			var hs = player.getCards("h");
			for (var j = 0; j < hs.length; j++) {
				if (namelist.includes(get.name(hs[j])) && !cards.includes(hs[j])) {
					return true;
				}
			}
			return false;
		},
		async content(event, trigger, player) {
			const namelist = [];
			const namedlist = [];
			const nameddlist = [];
			const namedddlist = [];
			const cards = trigger.getg(player);
			for (let i = 0; i < cards.length; i++) {
				namelist.add(get.name(cards[i]));
			}
			const hs = player.getCards("h");
			for (let j = 0; j < hs.length; j++) {
				if (namelist.includes(get.name(hs[j])) && !cards.includes(hs[j])) {
					namedlist.push(hs[j]);
					namedddlist.add(get.name(hs[j]));
				}
			}
			for (let k = 0; k < cards.length; k++) {
				if (namedddlist.includes(get.name(cards[k]))) {
					nameddlist.push(cards[k]);
				}
			}
			const showlist = namedlist.concat(nameddlist);
			const showNext = player.showCards(showlist);
			const discardNext = player.discard(nameddlist);
			const drawNext = player.draw(2 * nameddlist.length);
			await showNext;
			await discardNext;
			await drawNext;
		},
	},
	xinfu_qiai: {
		skillAnimation: true,
		animationColor: "gray",
		trigger: { player: "dying" },
		limited: true,
		audio: 2,
		async content(event, trigger, player) {
			player.awakenSkill(event.name);
			event.targets = game
				.filterPlayer(function (current) {
					return current != player;
				})
				.sortBySeat();
			if (!event.targets.length) {
				event.finish();
				return;
			}
			while (true) {
				event.current = event.targets.shift();
				if (!event.current.countCards("he")) {
					// 无牌可给，跳过
				} else {
					const result = await event.current
						.chooseCard("交给" + get.translation(player) + "一张牌", "he", true)
						.set("ai", function (card) {
							var evt = _status.event.getParent();
							if (get.attitude(_status.event.player, evt.player) > 2) {
								if (card.name == "jiu") {
									return 120;
								}
								if (card.name == "tao") {
									return 110;
								}
							}
							return 100 - get.value(card);
						})
						.forResult();
					if (result.bool && result.cards && result.cards.length) {
						await event.current.give(result.cards, player);
					}
				}
				if (event.targets.length <= 0) {
					break;
				}
			}
		},
	},
	xinfu_denglou: {
		audio: 2,
		trigger: {
			player: "phaseJieshuBegin",
		},
		limited: true,
		filter(event, player) {
			return player.countCards("h") == 0;
		},
		skillAnimation: true,
		animationColor: "gray",
		async content(event, trigger, player) {
			player.awakenSkill(event.name);
			event.cards = get.cards(4);
			event.gains = [];
			event.discards = [];
			const content = ["牌堆顶的四张牌", event.cards];
			game.log(player, "观看了", "#y牌堆顶的四张牌");
			await player.chooseControl("ok").set("dialog", content).forResult();
			while (event.cards.length) {
				if (get.type(event.cards[0]) != "basic") {
					event.gains.push(event.cards[0]);
					event.cards.remove(event.cards[0]);
				} else {
					const bool = game.hasPlayer(function (current) {
						return player.canUse(event.cards[0], current);
					});
					if (bool) {
						await player.chooseUseTarget(event.cards[0], true, false);
					} else {
						event.discards.push(event.cards[0]);
					}
					event.cards.remove(event.cards[0]);
				}
			}
			const nexts = [];
			if (event.gains.length) {
				nexts.push(player.gain(event.gains, "gain2"));
			}
			if (event.discards.length) {
				player.$throw(event.discards);
				nexts.push(game.cardsDiscard(event.discards));
			}
			for (const next of nexts) {
				await next;
			}
		},
	},
	qinguo_use: { audio: 2 },
	xinfu_qinguo: {
		group: "xinfu_qinguo_recover",
		audio: "qinguo_use",
		subfrequent: ["recover"],
		trigger: {
			player: "useCardEnd",
		},
		filter(event, player) {
			return get.type(event.card) == "equip";
		},
		direct: true,
		async content(event, trigger, player) {
			player.chooseUseTarget({ card: { name: "sha" }, prompt: get.prompt("xinfu_qinguo"), prompt2: "视为使用一张【杀】", addCount: false }).logSkill = "xinfu_qinguo";
		},
		subSkill: {
			recover: {
				audio: "qinguo_use",
				trigger: {
					player: "loseAfter",
					global: ["equipAfter", "addJudgeAfter", "gainAfter", "loseAsyncAfter", "addToExpansionAfter"],
				},
				prompt: "是否发动【勤国】回复1点体力？",
				filter(event, player) {
					if (player.isHealthy() || player.countCards("e") != player.hp) {
						return false;
					}
					var evt = event.getl(player);
					if (event.name == "equip" && event.player == player) {
						return event.cards.length != (evt.es?.length ?? 0);
					}
					return evt && evt.es.length;
				},
				frequent: true,
				async content(event, trigger, player) {
					player.recover();
				},
			},
		},
		ai: {
			effect: {
				target(card, player, target, current) {
					if (
						get.type(card) == "equip" &&
						!get.cardtag(card, "gifts") &&
						game.hasPlayer(function (current) {
							return target.canUse("sha", current);
						})
					) {
						return [1, 1.5];
					}
				},
			},
			noe: true,
			reverseEquip: true,
			skillTagFilter(player, tag, arg) {
				if (tag == "noe") {
					return player.countCards("e") == player.hp + 1;
				}
				return game.hasPlayer(function (current) {
					return player.canUse("sha", current);
				});
			},
		},
	},
	xinfu_jijun: {
		ai: {
			reverseEquip: true,
			effect: {
				target_use(card, player, target, current) {
					if (get.type(card) == "equip" && player == target && player == _status.currentPhase && get.subtype(card) == "equip1") {
						return [1, 3];
					}
				},
			},
			combo: "xinfu_fangtong",
		},
		audio: 2,
		trigger: {
			player: "useCardToPlayered",
		},
		frequent: true,
		filter(event, player) {
			if (player != _status.currentPhase) {
				return false;
			}
			if (event.getParent().triggeredTargets3.length > 1) {
				return false;
			}
			if (get.type(event.card) == "equip" && get.subtype(event.card) != "equip1") {
				return false;
			}
			if (event.targets.includes(player)) {
				return true;
			}
			return false;
		},
		async callback(event, trigger, player) {
			const { card } = event;
			player.addToExpansion({ cards: [card], animate: "gain2", gaintag: ["xinfu_jijun"] });
		},
		async content(event, trigger, player) {
			player.judge({
				judge: card => {
					return 1;
				},
			}).callback = lib.skill.xinfu_jijun.callback;
		},
		onremove(player, skill) {
			var cards = player.getExpansions(skill);
			if (cards.length) {
				player.loseToDiscardpile(cards);
			}
		},
		intro: {
			content: "expansion",
			markcount: "expansion",
			mark(dialog, content, player) {
				var content = player.getExpansions("xinfu_jijun");
				if (content && content.length) {
					dialog.addAuto(content);
					if (player == game.me || player.isUnderControl()) {
						var list = lib.skill.xinfu_fangtong.getAuto(player);
						if (list.length > 0) {
							dialog.addText("<li>推荐方案：" + get.translation(list[0]) + "+ " + get.translation(list.slice(1)));
						}
					}
				}
			},
		},
		marktext: "方",
	},
	xinfu_fangtong: {
		getAuto(player) {
			var hs = player.getCards("he");
			var ss = player.getExpansions("xinfu_jijun");
			var bool = false,
				max = Math.pow(2, ss.length),
				index,
				i;
			for (i = 0; i < hs.length; i++) {
				for (var j = 1; j < max; j++) {
					var num = get.number(hs[i]);
					index = j.toString(2);
					while (index.length < ss.length) {
						index = "0" + index;
					}
					for (var k = 0; k < ss.length; k++) {
						if (index[k] == "1") {
							num += get.number(ss[k]);
						}
					}
					if (num == 36) {
						bool = true;
						break;
					}
				}
				if (bool) {
					break;
				}
			}
			if (!bool) {
				return [];
			}
			var list = [hs[i]];
			for (var k = 0; k < ss.length; k++) {
				if (index[k] == "1") {
					list.push(ss[k]);
				}
			}
			return list;
		},
		audio: 2,
		trigger: {
			player: "phaseJieshuBegin",
		},
		filter(event, player) {
			return player.countCards("he") > 0 && player.getExpansions("xinfu_jijun").length > 0;
		},
		direct: true,
		skillAnimation: true,
		animationColor: "metal",
		async content(event, trigger, player) {
			const info = ["是否发动【方统】？"];
			info.push('<div class="text center">' + get.translation(player) + "的“方”</div>");
			info.push(player.getExpansions("xinfu_jijun"));
			if (player.countCards("h")) {
				info.push('<div class="text center">' + get.translation(player) + "的手牌区</div>");
				info.push(player.getCards("h"));
			}
			if (player.countCards("e")) {
				info.push('<div class="text center">' + get.translation(player) + "的装备区</div>");
				info.push(player.getCards("e"));
			}
			const next = player.chooseButton();
			next.set("createDialog", info);
			next.set("selectButton", function () {
				var num = 0;
				for (var i = 0; i < ui.selected.buttons.length; i++) {
					num += get.number(ui.selected.buttons[i]);
				}
				if (num == 36) {
					return ui.selected.buttons.length;
				}
				return ui.selected.buttons.length + 2;
			});
			next.set("filterButton", function (button) {
				var player = _status.event.player,
					cards = player.getExpansions("xinfu_jijun");
				if (ui.selected.buttons.length) {
					if (!cards.includes(button.link)) {
						return false;
					}
				} else if (cards.includes(button.link)) {
					return false;
				}
				var num = 0;
				for (var i = 0; i < ui.selected.buttons.length; i++) {
					num += get.number(ui.selected.buttons[i]);
				}
				return get.number(button.link) + num <= 36;
			});
			next.set("autolist", lib.skill.xinfu_fangtong.getAuto(player));
			next.set("processAI", function () {
				if (_status.event.autolist && _status.event.autolist.length > 0) {
					return {
						bool: true,
						links: _status.event.autolist,
					};
				}
				return { bool: false };
			});
			next.set("complexSelect", true);
			const result = await next.forResult();
			if (result.bool) {
				player.logSkill("xinfu_fangtong");
				const tothrow = [];
				const cards = result.links.slice(0);
				for (let i = 0; i < cards.length; i++) {
					if (get.position(cards[i]) == "x") {
						tothrow.push(cards[i]);
					} else {
						const discardNext = player.discard(cards[i]);
						discardNext.delay = false;
					}
				}
				const loseNext = player.loseToDiscardpile(tothrow);
				const result2 = await player
					.chooseTarget("选择一个目标并对其造成3点雷电伤害", true, function (card, player, target) {
						return target != player;
					})
					.set("ai", function (target) {
						return get.damageEffect(target, _status.event.player, _status.event.player, "thunder");
					})
					.forResult();
				const target = result2.targets[0];
				player.line(target, "thunder");
				await target.damage(3, "thunder");
			} else {
				event.finish();
			}
		},
		ai: {
			combo: "xinfu_jijun",
		},
	},
};

export const translate = {
	wangcan: "王粲",
	xinfu_sanwen: "散文",
	xinfu_sanwen_info: "每回合限一次。当你得到牌后，若你的原手牌中有与这些牌名称相同的牌，则你可以展示这些牌，弃置新得到的同名牌并摸两倍的牌。",
	xinfu_qiai: "七哀",
	xinfu_qiai_info: "限定技，当你进入濒死状态时，你可以令所有其他角色依次交给你一张牌。",
	xinfu_denglou: "登楼",
	xinfu_denglou_info: "限定技，结束阶段，若你没有手牌，则你可以观看牌堆顶的四张牌，依次使用其中的所有基本牌（不能使用则弃置），然后获得其余的牌。",
	qinguo_use: "勤国",
	qinguo_use_info: "",
	xinfu_qinguo: "勤国",
	xinfu_qinguo_info: "当你使用的装备牌结算完成时，你可以视为使用一张【杀】；当你因使用或失去装备牌导致装备区内牌的数量发生变化后，若你装备区内牌的数量等于你的体力值，则你回复1点体力。",
	xinfu_jijun: "集军",
	xinfu_jijun_info: "当你于回合内使用非装备牌或武器牌指定目标后，若你是此牌的目标，你可以进行一次判定。然后，你将判定牌置于自己的武将牌上，称之为「方」。",
	xinfu_fangtong: "方统",
	xinfu_fangtong_info: "结束阶段，你可以弃置总点数之和为36的一张牌与任意张「方」，并对一名其他角色造成3点雷电伤害。",
	"#xinfu_sanwen1": "文若春华，思若泉涌。",
	"#xinfu_sanwen2": "独步汉南，散文天下。",
	"#xinfu_qiai1": "未知身死处，何能两相完？",
	"#xinfu_qiai2": "悟彼下泉人，喟然伤心肝。",
	"#xinfu_denglou1": "登兹楼以四望兮，聊暇日以销忧。",
	"#xinfu_denglou2": "惟日月之逾迈兮，俟河清其未极。",
	"#wangcan:die": "一作驴鸣悲，万古送葬别……",
	"#qinguo_use1": "为国勤事，体素精勤。",
	"#qinguo_use2": "忠勤为国，通达治体。",
	"#xinfu_jijun1": "集万千义军，定天下大局！",
	"#xinfu_jijun2": "集民力万千，亦可为军！",
	"#xinfu_fangtong1": "统领方队，为民意所举！",
	"#xinfu_fangtong2": "三十六方，必为大统！",
};

export const characterTitle = {
	wangcan: "七子之冠冕",
};

export const characterIntro = {
	wangcan: "王粲（177年－217年2月17日），字仲宣。山阳郡高平县（今山东微山两城镇）人。东汉末年文学家，“建安七子”之一，太尉王龚曾孙、司空王畅之孙。",
};

export const rank = "bm";

export const rarity = "junk";
