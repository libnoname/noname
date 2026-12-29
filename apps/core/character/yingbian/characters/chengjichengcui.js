import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	chengjichengcui: {
		sex: "male",
		group: "wei",
		hp: 6,
		skills: ["oltousui", "olchuming"],
		names: "成|济-成|倅",
		groupBorder: "jin",
	},
};

export const skill = {
	//二成
	oltousui: {
		audio: 2,
		enable: "chooseToUse",
		viewAsFilter(player) {
			return player.countCards("he") > 0;
		},
		viewAs: {
			name: "sha",
			/*suit: "none",
			number: null,*/
			cards: [],
			isCard: true,
		},
		filterCard: true,
		selectCard: [1, Infinity],
		position: "he",
		check(card) {
			const player = get.player();
			return 4.5 + (player.hasSkill("olchuming") ? 1 : 0) - 1.5 * ui.selected.cards.length - get.value(card);
		},
		popname: true,
		ignoreMod: true,
		log: false,
		allowChooseAll: true,
		async precontent(event, trigger, player) {
			var evt = event.getParent();
			if (evt.dialog && typeof evt.dialog == "object") {
				evt.dialog.close();
			}
			player.logSkill("oltousui");
			var cards = event.result.cards;
			await player.loseToDiscardpile(cards, ui.cardPile, false, "blank").set("log", false);
			var shownCards = cards.filter(i => get.position(i) == "e"),
				handcardsLength = cards.length - shownCards.length;
			if (shownCards.length) {
				player.$throw(shownCards, null);
				game.log(player, "将", shownCards, "置于了牌堆底");
			}
			if (handcardsLength > 0) {
				player.$throw(handcardsLength, null);
				game.log(player, "将", get.cnNumber(handcardsLength), "张牌置于了牌堆底");
			}
			await game.delayex();
			var viewAs = new lib.element.VCard({ name: event.result.card.name, isCard: true });
			event.result.card = viewAs;
			event.result.cards = [];
			event.result._apply_args = {
				shanReq: cards.length,
				oncard: () => {
					var evt = get.event();
					for (var target of game.filterPlayer(null, null, true)) {
						var id = target.playerid;
						var map = evt.customArgs;
						if (!map[id]) {
							map[id] = {};
						}
						map[id].shanRequired = evt.shanReq;
					}
				},
			};
		},
		ai: {
			order(item, player) {
				return get.order({ name: "sha" }) + 0.1;
			},
			result: { player: 1 },
			keepdu: true,
			respondSha: true,
			skillTagFilter: (player, tag, arg) => {
				if (tag == "respondSha" && arg === "respond") {
					return false;
				}
			},
		},
	},
	olchuming: {
		audio: 2,
		trigger: {
			source: "damageBegin1",
			player: "damageBegin3",
		},
		filter(event, player) {
			if (event.source === event.player) {
				return false;
			}
			if (!event.card || !event.cards || !event.cards.length) {
				return true;
			}
			let target = event[player === event.source ? "player" : "source"];
			return target && target.isIn();
		},
		forced: true,
		async content(event, trigger, player) {
			if (!trigger.card || !trigger.cards || !trigger.cards.length) {
				trigger.num++;
				event.finish();
				return;
			} else {
				var target = trigger[trigger.source == player ? "player" : "source"];
				trigger._olchuming = true;
				target.addTempSkill("olchuming_effect");
			}
		},
		ai: {
			effect: {
				player(card, player, target) {
					if (!get.tag(card, "damage")) {
						return;
					}
					if (!lib.card[card.name] || !card.cards || !card.cards.length) {
						return [1, 0, 2, 0];
					}
					return [1, -1];
				},
				target(card, player, target) {
					if (!get.tag(card, "damage")) {
						return;
					}
					if (!lib.card[card.name] || !card.cards || !card.cards.length) {
						return 2;
					}
					return [1, -1];
				},
			},
			combo: "oltousui",
			halfneg: true,
		},
		subSkill: {
			effect: {
				charlotte: true,
				trigger: { global: "phaseEnd" },
				forced: true,
				popup: false,
				async content(event, trigger, player) {
					var mapx = {};
					var history = player.getHistory("damage").concat(player.getHistory("sourceDamage"));
					history.forEach(evt => {
						if (!evt._olchuming) {
							return;
						}
						var target = evt[evt.source == player ? "player" : "source"];
						if (!target.isIn()) {
							return;
						}
						var cards = evt.cards.filterInD("d");
						if (!cards.length) {
							return;
						}
						if (!mapx[target.playerid]) {
							mapx[target.playerid] = [];
						}
						mapx[target.playerid].addArray(cards);
					});
					var entries = Object.entries(mapx).map(entry => {
						return [(_status.connectMode ? lib.playerOL : game.playerMap)[entry[0]], entry[1]];
					});
					if (!entries.length) {
						event.finish();
						return;
					}
					player.logSkill(
						"olchuming_effect",
						entries.map(i => i[0])
					);
					entries.sort((a, b) => lib.sort.seat(a[0], b[0]));
					for (var entry of entries) {
						var current = entry[0],
							cards = entry[1];
						var list = ["jiedao", "guohe"].filter(i => player.canUse(new lib.element.VCard({ name: i, cards: cards }), current, false));
						if (!list.length) {
							return;
						}
						var result = {};
						if (list.length == 1) {
							result = { bool: true, links: [["", "", list[0]]] };
						} else {
							result = await player
								.chooseButton([`畜鸣：请选择要对${get.translation(current)}使用的牌`, [list, "vcard"]], true)
								.set("ai", button => {
									var player = get.player();
									return get.effect(get.event().currentTarget, { name: button.link[2] }, player, player);
								})
								.set("currentTarget", current)
								.forResult();
						}
						if (result.bool) {
							var card = get.autoViewAs({ name: result.links[0][2] }, cards);
							if (player.canUse(card, current, false)) {
								player.useCard(card, cards, current, false);
							}
						}
					}
				},
			},
		},
	},
};

export const translate = {
	chengjichengcui: "成济成倅",
	oltousui: "透髓",
	oltousui_info: "你可以将任意张牌置于牌堆底，视为使用一张需使用等量张【闪】抵消的【杀】。",
	olchuming: "畜鸣",
	olchuming_info: "锁定技，当你对其他角色造成伤害时，或当你受到其他角色造成的伤害时，若此伤害的渠道不为牌或没有对应的实体牌，此伤害+1，否则其于本回合结束时将所有以此法造成伤害的牌当【借刀杀人】或【过河拆桥】对你使用。",
	"#oltousui1": "区区黄口孺帝，能有何作为？",
	"#oltousui2": "昔年沙场茹血，今欲饮帝血！",
	"#olchuming1": "明公为何如此待我兄弟？",
	"#olchuming2": "栖佳木之良禽，其鸣亦哀乎？",
	"#chengjichengcui:die": "今为贼子贾充所害！",
};

export const characterTitle = {
	chengjichengcui: "袒忿半瓦",
};

export const characterIntro = {
	chengjichengcui: "成倅、成济（？～260年6月21日），扬州丹阳（今安徽省宣城市）人。三国时期曹魏将领。依附于司马氏家族，得到司马昭的心腹贾充指使，刺死魏帝曹髦。司马昭为平息众怒，将成倅、成济兄弟二人杀死。据《魏氏春秋》记载，成济兄弟不服罪，光着身子跑到屋顶，大骂司马昭，被军士从下乱箭射杀。",
};

export const rank = "b";

export const rarity = "junk";
