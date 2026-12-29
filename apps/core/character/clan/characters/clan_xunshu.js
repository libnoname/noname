import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	clan_xunshu: {
		sex: "male",
		group: "qun",
		hp: 3,
		skills: ["clanshenjun", "clanbalong", "clandaojie"],
		clans: ["颍川荀氏"],
	},
};

export const skill = {
	//族荀淑
	clanshenjun: {
		audio: 2,
		trigger: { global: "useCard" },
		forced: true,
		locked: false,
		filter(event, player) {
			return (event.card.name == "sha" || get.type(event.card) == "trick") && player.countCards("h", event.card.name) > 0;
		},
		async content(event, trigger, player) {
			const cards = player.getCards("h", trigger.card.name);
			await player.showCards(cards, get.translation(player) + "发动了【神君】");
			player.markSkill("clanshenjun");
			player.addGaintag(cards, "clanshenjun");
			for (const name of lib.phaseName) {
				const evt = _status.event.getParent(name);
				if (!evt || evt.name != name) {
					continue;
				}
				player.addTempSkill("clanshenjun_viewAs", name + "After");
				break;
			}
		},
		marktext: "君",
		intro: {
			markcount(storage, player) {
				return player.countCards("h", card => card.hasGaintag("clanshenjun"));
			},
			mark(dialog, content, player) {
				var cards = player.getCards("h", card => card.hasGaintag("clanshenjun"));
				if (cards.length) {
					dialog.addAuto(cards);
				} else {
					return "无展示牌";
				}
			},
		},
		subSkill: {
			viewAs: {
				audio: "clanshenjun",
				trigger: { global: ["phaseZhunbeiEnd", "phaseJudgeEnd", "phaseDrawEnd", "phaseUseEnd", "phaseDiscardEnd", "phaseJieshuEnd"] },
				filter(event, player) {
					return player.countCards("h", card => card.hasGaintag("clanshenjun")) > 0;
				},
				forced: true,
				charlotte: true,
				async content(event, trigger, player) {
					let result;

					const markedCards = player.getCards("h", card => card.hasGaintag("clanshenjun"));
					const list = [];
					const names = [];

					for (const card of markedCards) {
						const name = get.name(card);
						const nature = get.nature(card);
						let namex = name;

						if (nature && nature.length) {
							namex += nature;
							if (names.includes(namex)) {
								continue;
							}
							list.push([get.type(card), "", name, nature]);
						} else {
							if (names.includes(namex)) {
								continue;
							}
							list.push([get.type(card), "", name]);
						}

						names.push(namex);
					}

					list.sort((a, b) => {
						const del1 = lib.inpile.indexOf(a[2]) - lib.inpile.indexOf(b[2]);
						if (del1 !== 0) {
							return del1;
						}

						let a1 = 0;
						let b1 = 0;
						if (a.length > 3) {
							a1 = lib.nature.get(a) || 0;
						}
						if (b.length > 3) {
							b1 = lib.nature.get(b) || 0;
						}
						return a1 - b1;
					});

					result = await player
						.chooseButton(["是否将" + get.cnNumber(markedCards.length) + "张牌当下列一张牌使用？", [list, "vcard"]])
						.set("ai", button => {
							return get.event().player.getUseValue({
								name: button.link[2],
								nature: button.link[3],
							});
						})
						.forResult();

					if (result.bool) {
						const name = result.links[0][2];
						const nature = result.links[0][3];
						const cards = player.getCards("h", card => card.hasGaintag("clanshenjun"));

						game.broadcastAll(
							(num, card) => {
								lib.skill.clanshenjun_backup.selectCard = num;
								lib.skill.clanshenjun_backup.viewAs = card;
							},
							cards.length,
							{ name: name, nature: nature }
						);

						const next = player.chooseToUse();
						next.set("openskilldialog", "将" + get.cnNumber(cards.length) + "张牌当做" + (get.translation(nature) || "") + "【" + get.translation(name) + "】使用");
						next.set("norestore", true);
						next.set("addCount", false);
						next.set("_backupevent", "clanshenjun_backup");
						next.set("custom", {
							add: {},
							replace: { window() {} },
						});
						next.backup("clanshenjun_backup");
						await next;
					}
				},
			},
			backup: {
				filterCard(card) {
					return get.itemtype(card) == "card";
				},
				position: "hes",
				filterTarget: lib.filter.filterTarget,
				check: card => 6 - get.value(card),
				log: false,
			},
		},
	},
	clanbalong: {
		audio: 2,
		trigger: { player: "changeHpAfter" },
		forced: true,
		filter(event, player) {
			if (event.changedHp == 0) {
				return false;
			}
			const evts = game.getGlobalHistory("changeHp", evt => evt.player == player && evt.changedHp != 0);
			if (evts.indexOf(event) !== 0) {
				return false;
			}
			const cards = player.getCards("h"),
				map = {};
			if (!cards.length) {
				return false;
			}
			for (const card of cards) {
				const type = get.type2(card);
				if (typeof map[type] != "number") {
					map[type] = 0;
				}
				map[type]++;
			}
			const list = [];
			for (let i in map) {
				if (map[i] > 0) {
					list.push([i, map[i]]);
				}
			}
			list.sort((a, b) => b[1] - a[1]);
			return list[0][0] == "trick" && (list.length == 1 || list[0][1] > list[1][1]);
		},
		async content(event, trigger, player) {
			await player.showHandcards(get.translation(player) + "发动了【八龙】");
			await player.drawTo(game.countPlayer());
		},
	},
};

export const translate = {
	clan_xunshu_prefix: "族",
	clan_xunshu: "族荀淑",
	clanshenjun: "神君",
	clanshenjun_info: "当一名角色使用【杀】或普通锦囊牌时，若你手牌中有该牌名的牌，你展示之，且这些牌称为“神君”。然后本阶段结束时，你可以将等同于你“神君”数张牌当做一张“神君”牌使用。",
	clanbalong: "八龙",
	clanbalong_info: "锁定技，当你于一回合内体力值首次变化后，若你手牌中唯一最多的类别为锦囊牌，你展示所有手牌并摸至角色数张。",
	"#clanshenjun1": "区区障眼之法，难遮神人之目。",
	"#clanshenjun2": "我以天地为师，自可道法自然。",
	"#clanbalong1": "八龙之蜿蜿，云旗之委蛇。",
	"#clanbalong2": "穆王乘八牡，天地恣遨游。",
	"#clan_xunshu:die": "天下陆沉，荀氏难支……",
	"#clandaojie_clan_xunshu1": "荀人如玉，向节而生。",
	"#clandaojie_clan_xunshu2": "竹有其节，焚之不改。",
};

export const characterTitle = {
	clan_xunshu: "长儒赡宗",
};

export const rank = "bm";

export const rarity = "epic";
