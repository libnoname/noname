import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	peixiu: {
		sex: "male",
		group: "qun",
		hp: 3,
		skills: ["xingtu", "juezhi"],
		groupBorder: "jin",
	},
};

export const skill = {
	//裴秀
	xingtu: {
		audio: 2,
		trigger: { player: "useCard" },
		filter(event, player) {
			player.addTip("xingtu", `行图 ${get.translation(get.number(event.card, player))}`);
			const evt = lib.skill.dcjianying.getLastUsed(player, event);
			if (!evt?.card) {
				return false;
			}
			const num1 = get.number(event.card),
				num2 = get.number(evt.card);
			return typeof num1 == "number" && typeof num2 == "number" && num2 != 0 && num2 % num1 == 0;
		},
		forced: true,
		async content(event, trigger, player) {
			await player.draw();
		},
		mod: {
			cardUsable(card, player) {
				if (typeof card == "object") {
					let num1 = get.number(card);
					if (num1 != "unsure" && typeof num1 != "number") {
						return;
					}
					if ([card].concat(card.cards || []).some(cardx => get.itemtype(cardx) === "card" && cardx.hasGaintag("xingtu1"))) {
						return Infinity;
					}
					let num2 = player.storage.xingtu_mark;
					if (typeof num2 == "number" && num1 % num2 == 0) {
						return Infinity;
					}
				}
			},
			aiOrder(player, card, num) {
				if (typeof card == "object") {
					let num1 = get.number(card);
					if (num1 != "unsure" && typeof num1 != "number") {
						return;
					}
					if (!card.cards) {
						return;
					}
					for (var i of card.cards) {
						if (i.hasGaintag("xingtu1")) {
							return num + 5;
						}
					}
					let num2 = player.storage.xingtu_mark;
					if (typeof num2 == "number" && num1 % num2 == 0) {
						return num + 5;
					}
				}
			},
		},
		init(player) {
			player.addSkill("xingtu_mark");
			const history = player.getAllHistory("useCard");
			if (history.length) {
				const trigger = history[history.length - 1],
					num = get.number(trigger.card);
				player.storage.xingtu_mark = num;
				player[typeof num != "number" ? "unmarkSkill" : "markSkill"]("xingtu_mark");
			}
		},
		onremove(player) {
			player.removeSkill("xingtu_mark");
			player.removeGaintag("xingtu1");
			player.removeGaintag("xingtu2");
			player.removeTip("xingtu");
			delete player.storage.xingtu_mark;
		},
		subSkill: {
			mark: {
				charlotte: true,
				trigger: {
					player: ["useCard1", "gainAfter"],
					global: "loseAsyncAfter",
				},
				filter(event, player, name) {
					return name == "useCard1" || (event.getg?.(player)?.length && player.countCards("h"));
				},
				direct: true,
				firstDo: true,
				async content(event, trigger, player) {
					player.removeGaintag("xingtu1");
					player.removeGaintag("xingtu2");
					if (event.triggername == "useCard1") {
						const num = get.number(trigger.card, player);
						player.storage.xingtu_mark = num;
						player[typeof num != "number" ? "unmarkSkill" : "markSkill"]("xingtu_mark");
						if (typeof num != "number") {
							return;
						}
					}
					const cards1 = [],
						cards2 = [],
						num = player.storage.xingtu_mark;
					player.getCards("h").forEach(card => {
						const numx = get.number(card, player);
						if (typeof numx == "number") {
							if (numx % num == 0) {
								cards1.push(card);
							}
							if (num % numx == 0 && typeof num == "number" && num != 0) {
								cards2.push(card);
							}
						}
					});
					if (cards1.length) {
						player.addGaintag(cards1, "xingtu1");
					}
					if (cards2.length) {
						player.addGaintag(cards2, "xingtu2");
					}
				},
				intro: { content: "上一张牌的点数：#" },
			},
		},
	},
	juezhi: {
		audio: 2,
		enable: "phaseUse",
		filter(event, player) {
			return player.countCards("he") > 1;
		},
		filterCard: true,
		position: "he",
		selectCard: [2, Infinity],
		check(card) {
			if (ui.selected.cards.length > 1) {
				return 0;
			}
			var player = _status.event.player;
			if (player.hasSkill("xingtu") && player.storage.xingtu) {
				var cards = player.getCards("he");
				var num = player.storage.xingtu,
					stop = false;
				for (var i = 0; i <= cards.length; i++) {
					if (i != cards.length) {
						var num1 = get.number(cards[i], player);
						if (typeof num1 != "number") {
							continue;
						}
						for (var j = 0; j < cards.length; j++) {
							if (i == j) {
								continue;
							}
							var num2 = get.number(cards[j], player);
							if (typeof num2 != "number") {
								continue;
							}
							var sum = num1 + num2;
							if (sum % num == 0 || num % sum == 0) {
								stop = true;
								break;
							}
						}
						if (stop) {
							break;
						}
					}
				}
				if (i != cards.length) {
					var cardx = [cards[i], cards[j]];
					if (cardx.includes(card)) {
						return 10 - get.value(card);
					}
				}
			}
			return 5 - get.value(card);
		},
		allowChooseAll: true,
		prompt(event, player) {
			if (!game.online) {
				event.custom ??= {};
				event.custom.add ??= {};
				if (!event.custom.add.card?._juezhi) {
					const addCard = event.custom.add.card;
					const fn = function () {
						const evt = get.event();
						if (evt && evt.skill == "juezhi") {
							let sum = 0;
							for (const card of ui.selected.cards) {
								sum += get.number(card, evt.player);
							}
							let num = sum % 13;
							if (num == 0) {
								num = 13;
							}
							const text = sum > 0 ? '<div style="width:100%;text-align:center">将获得' + get.cnNumber(num) + "点的牌</div>" : "选择至少两张牌";
							const dialog = evt.skillDialog;
							if (dialog && get.objtype(dialog) == "div") {
								const captions = dialog.querySelectorAll(".caption");
								if (captions.length > 1) {
									captions[captions.length - 1].innerHTML = text;
								}
							}
						}
						if (typeof addCard == "function") {
							addCard.call(this);
						}
					};
					fn._juezhi = true;
					event.custom.add.card = fn;
				}
			}
			return "选择至少两张牌，点数之和取模后将获得对应点数的牌";
		},
		async content(event, trigger, player) {
			var num = 0;
			for (var i of event.cards) {
				num += get.number(i, player);
			}
			num = num % 13;
			if (num == 0) {
				num = 13;
			}
			var card = get.cardPile2(function (card) {
				return get.number(card, false) == num;
			});
			if (card) {
				await player.gain(card, "gain2");
			}
		},
		ai: {
			order: 1,
			result: { player: 1 },
		},
	},
};

export const translate = {
	peixiu: "手杀裴秀",
	peixiu_prefix: "手杀",
	xingtu: "行图",
	xingtu_info: "锁定技，你使用点数为X的倍数的牌无次数限制，你使用点数为X的约数的牌时摸一张牌（X为你本局游戏使用的上一张牌的点数）。",
	juezhi: "爵制",
	juezhi_info: "出牌阶段，你可以弃置至少两张牌，然后从牌堆中获得一张点数为Y的牌（Y为这些牌的点数和对13取余，余数为0时Y取13）。",
	"#xingtu1": "制图之体有六，缺一不可言精。",
	"#xingtu2": "图设分率，则宇内地域皆可绘于一尺。",
	"#juezhi1": "复设五等之制，以解天下土崩之势。",
	"#juezhi2": "表为建爵五等，实则藩卫帝室。",
	"#peixiu:die": "既食寒石散，便不可饮冷酒啊……",
};

export const characterTitle = {
	peixiu: "晋图开秘",
};

export const characterIntro = {
	peixiu: "裴秀（224年－271年4月3日），字季彦。河东郡闻喜县（今山西省闻喜县）人。魏晋时期名臣、地图学家，东汉尚书令裴茂之孙、曹魏光禄大夫裴潜之子。出身河东裴氏，少年时便颇有名气，后被大将军曹爽辟为掾属，袭爵清阳亭侯，又迁黄门侍郎。高平陵之变后，因是曹爽的故吏而被罢免。此后历任廷尉正、安东将军及卫将军司马，参与谋划军国之政，参与平定诸葛诞叛乱。因功转任尚书，进封鲁阳乡侯。魏元帝继位后，进爵鲁阳县侯，任尚书仆射。咸熙元年（264年），受命负责修改官制，又提议恢复五等爵制。五等制恢复后，获封济川侯。他建议立司马炎为世子，司马炎继位晋王后，拜裴秀为尚书令、右光禄大夫。西晋建立后，加左光禄大夫，封钜鹿郡公。泰始三年（267年），升任司空。泰始七年（271年），裴秀因服食寒食散后饮冷酒而逝世，年四十八，谥号“元”。有文集三卷。裴秀作《禹贡地域图》，开创了中国古代地图绘制学。李约瑟称他为“中国科学制图学之父”，与古希腊著名地图学家托勒密齐名，是世界古代地图学史上东西辉映的两颗灿烂明星。为纪念这位中国地图科学创始人而设立的“裴秀奖”，每两年评选一次，是中国地图学界最高奖项。由于他的贡献突出，联合国天文组织将月球正面的一个环形山命名为“裴秀环形山”。",
};

export const rank = "am";

export const rarity = "epic";
