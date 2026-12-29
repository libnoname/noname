import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	caojie: {
		sex: "female",
		group: "qun",
		hp: 3,
		skills: ["shouxi", "huimin"],
	},
};

export const skill = {
	shouxi: {
		audio: 2,
		trigger: { target: "useCardToTargeted" },
		init(player) {
			player.storage.shouxi ??= [];
		},
		filter(event, player) {
			return event.card.name === "sha" && event.player.isIn();
		},
		async cost(event, trigger, player) {
			const cards = lib.inpile.filter(card => {
				if (player.storage.shouxi.includes(card)) {
					return false;
				}
				const type = get.type2(card);
				return type === "basic" || type === "trick";
			});
			if (cards.length === 0) {
				event.result = { bool: false };
				return;
			}

			const list = cards.map(card => [get.type(card), "", card]);
			const result = await player
				.chooseButton({
					createDialog: [get.prompt("shouxi", trigger.player), [list, "vcard"]],
					ai() {
						return Math.random();
					},
				})
				.forResult();

			event.result = {
				bool: result.bool,
				cost_data: {
					vcard: result.links,
					name: result.links?.[0]?.[2],
				},
			};
		},
		async content(event, trigger, player) {
			const { vcard, name } = event.cost_data;
			player.storage.shouxi.add(name);
			player.popup(name);
			game.log(player, "声明了", `#y${get.translation(name)}`);

			const result = await trigger.player
				.chooseToDiscard({
					filterCard(card) {
						return card.name === get.event().cardname;
					},
					ai(card) {
						return get.event().att < 0 ? 10 - get.value(card) : 0;
					},
				})
				.set("att", get.attitude(trigger.player, player))
				.set("cardname", name)
				.set("dialog", ["守玺：请弃置一张【" + get.translation(name) + "】，否则此【杀】对" + get.translation(player) + "无效", [vcard, "vcard"]])
				.forResult();

			if (result.bool) {
				await trigger.player.gainPlayerCard({ target: player });
			} else {
				trigger.excluded.push(player);
			}
		},
		ai: {
			effect: {
				target_use(card, player, target, current) {
					if (card.name == "sha" && get.attitude(player, target) < 0) {
						return 0.3;
					}
				},
			},
		},
	},
	huimin: {
		audio: 2,
		trigger: { player: "phaseJieshuBegin" },
		check(event, player) {
			return (
				game.countPlayer(function (current) {
					if (current.countCards("h") < current.hp) {
						return get.sgn(get.attitude(player, current));
					}
				}) >= 0
			);
		},
		filter(event, player) {
			return game.hasPlayer(function (current) {
				return current.countCards("h") < current.hp;
			});
		},
		async content(event, trigger, player) {
			const list = game
				.filterPlayer(function (current) {
					return current.countCards("h") < current.hp;
				})
				.sortBySeat();
			await player.draw(list.length);
			const result = await player
				.chooseCardTarget({
					prompt: "惠民",
					prompt2: "选择要分配的牌和分牌起点",
					selectCard: Math.min(list.length, player.countCards("h")),
					forced: true,
					list: list,
					filterTarget(card, player, target) {
						return get.event().list.includes(target);
					},
					ai1(card) {
						return 6 - get.value(card);
					},
					ai2(target) {
						const { player, list } = get.event();
						const att = get.attitude(player, target),
							index = list.indexOf(target);
						if (att <= 0) {
							return att;
						}
						let prev = list[(index ? index : list.length) - 1];
						if (get.attitude(player, prev) < 0) {
							return att;
						}
						return 0;
					},
				})
				.forResult();
			if (!result?.bool || !result.cards?.length) {
				return;
			}
			const { cards, targets } = result;
			await player.showCards(cards).setContent(async (event, trigger, player) => {});
			list.sortBySeat(targets[0]);
			player.line(list, "green");
			await player.lose(cards, ui.ordering);
			const dialog = ui.create.dialog("惠民", cards, true);
			_status.dieClose.push(dialog);
			dialog.videoId = lib.status.videoId++;
			game.addVideo("cardDialog", null, ["惠民", get.cardsInfo(cards), dialog.videoId]);
			game.broadcast(
				function (cards, id) {
					const dialog = ui.create.dialog("惠民", cards, true);
					_status.dieClose.push(dialog);
					dialog.videoId = id;
				},
				cards,
				dialog.videoId
			);
			await game.delay();
			while (list.length && cards.length) {
				const current = list.shift();
				const next = current.chooseButton(true, function (button) {
					return get.value(button.link, _status.event.player);
				});
				next.set("dialog", dialog.videoId);
				next.set("closeDialog", false);
				next.set("dialogdisplay", true);
				next.set("cardFilter", cards.slice(0));
				next.set("filterButton", function (button) {
					return _status.event.cardFilter.includes(button.link);
				});
				const result2 = await next.forResult();
				if (!result2.bool || !result2.links?.length) {
					continue;
				}
				await current.gain(result2.links, "gain2");
				cards.removeArray(result2.links);
				let capt = get.translation(current) + "选择了" + get.translation(result2.links);
				game.broadcastAll(
					function (card, id, name, capt) {
						const dialog = get.idDialog(id);
						if (dialog) {
							dialog.content.firstChild.innerHTML = capt;
							for (const button of dialog.buttons) {
								if (button.link == card) {
									game.createButtonCardsetion(name, button);
									break;
								}
							}
							game.addVideo("dialogCapt", null, [dialog.videoId, dialog.content.firstChild.innerHTML]);
						}
					},
					result2.links[0],
					dialog.videoId,
					current.getName(true),
					capt
				);
			}
			game.broadcastAll("closeDialog", dialog.videoId);
			game.broadcastAll(dialog => {
				_status.dieClose.remove(dialog);
			}, dialog);
			if (cards.length) {
				await game.cardsDiscard(cards);
			}
		},
	},
};

export const translate = {
	caojie: "曹节",
	shouxi: "守玺",
	shouxi_info: "当你成为【杀】的目标后，你可声明一种未以此法声明过的基本牌或锦囊牌的牌名。若使用者弃置一张你声明的牌，其获得你的一张牌；若否，则此【杀】对你无效。",
	huimin: "惠民",
	huimin_info: "结束阶段，你可以摸X张牌并展示等量手牌（X为手牌数小于其体力值的角色数），然后从你指定的一名角色开始这些角色依次选择并获得其中一张。",
	"#shouxi1": "天子之位，乃归刘汉！",
	"#shouxi2": "吾父功盖寰区，然且不敢篡窃神器。",
	"#huimin1": "悬壶济世，施医救民。",
	"#huimin2": "心系百姓，惠布山阳。",
	"#caojie:die": "皇天必不祚尔……",
};

export const characterTitle = {
	caojie: "献穆皇后",
};

export const characterIntro = {
	caojie: "曹节（196年―260年），沛国谯县（今安徽亳州）人，汉献帝刘协第二任皇后，魏武帝曹操的女儿。建安十八年（213年），曹操将女儿曹宪、曹节、曹华三姐妹同时入宫中，封为夫人。建安十九年（214年），并封为贵人。曹操废掉汉献帝第一位皇后伏寿,将她囚禁而死。曹操要汉献帝立曹节为皇后，汉献帝只得依从。建安二十五年（220年），曹操去世，曹丕袭封魏王位。曹丕授意华歆去逼汉献帝让位。曹节怒斥华歆，华歆只好退出宫去。第二天又逼汉献帝将帝位禅让给曹丕。并以武力威胁，向曹节索要玺印，曹节无奈，将玺印掷于栏板之下。面对曹丕篡位，她极为愤怒，高喊：“老天有眼，决不让你长久！”汉献帝被废为山阳公，曹节为山阳公夫人。景元元年（260年），曹节病逝，仍以汉朝礼仪合葬于献帝的禅陵，谥号献穆皇后。",
};

export const rank = "c";

export const rarity = "junk";
