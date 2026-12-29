import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	xin_jushou: {
		sex: "male",
		group: "qun",
		hp: 2,
		maxHp: 3,
		hujia: 3,
		skills: ["xinjianying", "shibei"],
	},
};

export const skill = {
	//沮授
	xinjianying: {
		audio: 2,
		subfrequent: ["draw"],
		enable: "phaseUse",
		usable: 1,
		filter(event, player) {
			return get
				.inpileVCardList(info => info[0] === "basic")
				.some(info => {
					return player.hasCard(card => {
						const vcard = get.autoViewAs({ name: info[2], nature: info[3], cards: [card] }, [card]);
						return event.filterCard(vcard, player, event);
					}, "hes");
				});
		},
		onChooseToUse(event) {
			if (event.type == "phase" && !game.online) {
				var last = event.player.getLastUsed();
				if (last && last.getParent("phaseUse") == event.getParent()) {
					var suit = get.suit(last.card, false);
					if (suit != "none") {
						event.set("xinjianying_suit", suit);
					}
				}
			}
		},
		chooseButton: {
			dialog(event, player) {
				const str = get.translation(event.xinjianying_suit || "");
				return ui.create.dialog("渐营", [
					get
						.inpileVCardList(info => info[0] === "basic")
						.filter(info => {
							return player.hasCard(card => {
								const vcard = get.autoViewAs({ name: info[2], nature: info[3], cards: [card] }, [card]);
								return event.filterCard(vcard, player, event);
							}, "hes");
						})
						.map(info => {
							info[1] = str;
							return info;
						}),
					"vcard",
				]);
			},
			check(button) {
				return get.player().getUseValue({ name: button.link[2], nature: button.link[3] });
			},
			backup(links, player) {
				const event = get.event();
				var next = {
					audio: "xinjianying",
					filterCard: true,
					popname: true,
					position: "hes",
					viewAs: {
						name: links[0][2],
						nature: links[0][3],
					},
					ai1(card) {
						const player = get.player();
						return 7 - player.getUseValue(card, null, true);
					},
				};
				if (event.xinjianying_suit) next.viewAs.suit = event.xinjianying_suit;
				return next;
			},
			prompt(links) {
				const event = get.event();
				return "将一张牌当做" + (get.translation(links[0][3]) || "") + "【" + get.translation(links[0][2]) + (event.xinjianying_suit ? "(" + get.translation(event.xinjianying_suit) + ")" : "") + "】使用";
			},
		},
		ai: {
			order(item, player) {
				const event = get.event();
				player = player || event.player;
				const list = get
					.inpileVCardList(info => info[0] === "basic")
					.filter(info => {
						return player.hasCard(card => {
							const vcard = get.autoViewAs({ name: info[2], nature: info[3], cards: [card] }, [card]);
							return event.filterCard(vcard, player, event);
						}, "hes");
					});
				if (!list.length) return 0;
				return Math.max(...list.map(info => get.order({ name: info[2], nature: info[3] }, player))) - 0.1;
			},
			result: { player: 7 },
		},
		group: ["xinjianying_draw", "jianying_mark"],
		init(player) {
			if (player.isPhaseUsing()) {
				var evt = _status.event.getParent("phaseUse");
				var history = player.getHistory("useCard", function (evt2) {
					return evt2.getParent("phaseUse") == evt;
				});
				if (history.length) {
					var trigger = history[history.length - 1];
					player.storage.jianying_mark = trigger.card;
					player.markSkill("jianying_mark");
					game.broadcastAll(
						function (player, suit) {
							if (player.marks.jianying_mark) {
								player.marks.jianying_mark.firstChild.innerHTML = get.translation(suit);
							}
						},
						player,
						get.suit(trigger.card, player)
					);
					player.when("phaseUseAfter").step(async () => {
						player.unmarkSkill("jianying_mark");
						delete player.storage.jianying_mark;
					});
				}
			}
		},
		onremove(player) {
			player.unmarkSkill("jianying_mark");
			delete player.storage.jianying_mark;
		},
		subSkill: {
			draw: {
				audio: "xinjianying",
				inherit: "jianying",
			},
		},
	},
};

export const translate = {
	xin_jushou: "手杀界沮授",
	xin_jushou_prefix: "手杀界",
	xinjianying: "渐营",
	xinjianying_info: "①当你使用与你本阶段使用的上一张牌点数或花色相同的牌时，你可以摸一张牌。②出牌阶段限一次，你可以将一张牌当做任意基本牌使用。若你于此阶段内使用的上一张牌有花色，则此牌的花色视为上一张牌的花色。",
	"#xinjianying1": "良谋百出，渐定决战胜势！",
	"#xinjianying2": "佳策数成，破敌垂手可得！",
	"#xin_jushou:die": "授，无愧主公之恩……",
	"#shibei_xin_jushou1": "只有杀身士，绝无降曹夫！",
	"#shibei_xin_jushou2": "心向袁氏，绝无背离可言！",
};

export const characterTitle = {
	xin_jushou: "监军谋国",
};

export const rank = "bp";

export const rarity = "rare";
