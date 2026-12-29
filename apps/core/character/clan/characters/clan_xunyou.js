import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	clan_xunyou: {
		sex: "male",
		group: "wei",
		hp: 3,
		skills: ["clanbaichu", "clandaojie"],
		clans: ["颍川荀氏"],
	},
};

export const skill = {
	//族荀攸
	clanbaichu: {
		derivation: "qice",
		audio: 2,
		trigger: { player: "useCardAfter" },
		filter(event, player) {
			const storage = player.storage.clanbaichu || {};
			if (Object.values(storage).includes(event.card.name)) {
				return true;
			}
			const suit = get.suit(event.card);
			if (suit == "none") {
				return false;
			}
			if (!player.hasSkill("qice")) {
				return true;
			}
			const key = `${suit}+${get.type2(event.card)}`;
			return !(key in storage);
		},
		forced: true,
		async content(event, trigger, player) {
			const storage = player.storage.clanbaichu || {},
				suit = get.suit(trigger.card);
			if (suit != "none") {
				const key = `${suit}+${get.type2(trigger.card)}`;
				if (key in storage) {
					if (!player.hasSkill("qice", null, false, false)) {
						await player.addTempSkills("qice", "roundStart");
					}
				} else {
					const list = lib.inpile.filter(name => get.type(name) == "trick");
					list.removeArray(Object.values(storage));
					if (list.length) {
						const dialog = ["百出：选择记录一种普通锦囊牌", [list, "vcard"]];
						const result = await player
							.chooseButton(dialog, true)
							.set("ai", function (button) {
								const player = get.player(),
									name = button.link[2];
								if (name == get.event().getTrigger().card.name) {
									return 1919810;
								}
								if (name == "wuxie") {
									return 114514;
								}
								return get.effect(player, { name: name }, player, player) * (1 + player.countCards("hs", name));
							})
							.forResult();
						if (result?.bool && result?.links?.length) {
							const key = `${get.suit(trigger.card)}+${get.type2(trigger.card)}`,
								name = result.links[0][2];
							player.storage.clanbaichu ??= {};
							player.storage.clanbaichu[key] = name;
							player.markSkill("clanbaichu");
							game.log(player, "记录了", "#y" + get.translation(name));
							await event.trigger("clanbaichu");
							await game.delayx();
						}
					}
				}
			}
			if (Object.values(player.getStorage("clanbaichu")).includes(trigger.card.name)) {
				await player.chooseDrawRecover(true);
			}
		},
		mark: true,
		intro: {
			markcount(storage = {}) {
				if (!storage) {
					return 0;
				}
				return Object.keys(storage).length;
			},
			mark(dialog, storage = {}) {
				if (!storage) {
					return "当前暂无记录";
				}
				const addNewRow = lib.element.dialog.addNewRow.bind(dialog);
				dialog.css({ width: "50%" });
				if (get.is.phoneLayout()) {
					dialog.classList.add("fullheight");
				}
				let types = ["basic", "trick", "equip"].concat(Object.keys(storage).map(list => list.split("+")[1])).toUniqued();
				let suits = lib.suit
					.slice()
					.reverse()
					.concat(Object.keys(storage).map(list => list.split("+")[0]))
					.toUniqued();
				addNewRow(
					...["花色"].concat(types.map(i => get.translation(i))).map(type => {
						return { item: type, ratio: type == "花色" ? 1 : 2 };
					})
				);
				for (const suit of suits) {
					let list = [{ item: get.translation(suit), ratio: 1 }];
					for (const type of types) {
						list.add({
							item: ((suit, type, storage) => {
								if (storage[suit + "+" + type]) {
									return get.translation(storage[suit + "+" + type]);
								}
								return null;
							})(suit, type, storage),
							ratio: 2,
						});
					}
					addNewRow(...list);
				}
			},
		},
		init(player, skill) {
			player.addSkill(skill + "_count");
		},
		onremove(player, skill) {
			player.removeSkill(skill + "_count");
		},
		subSkill: {
			count: {
				charlotte: true,
				init(player) {
					const storage = player.storage.clanbaichu || {};
					//移除已经记录的新组合标记
					const cards_old = player.getCards("h", card => {
						const suit = get.suit(card, false);
						return (suit === "none" || `${suit}+${get.type2(card, false)}` in storage) && card.hasGaintag("clanbaichu_new");
					});
					if (cards_old.length) {
						player.removeGaintag("clanbaichu_new", cards_old);
					}
					//添加未曾记录的新组合标记
					const cards_new = player.getCards("h", card => {
						const suit = get.suit(card, false);
						return suit !== "none" && !(`${suit}+${get.type2(card, false)}` in storage) && !card.hasGaintag("clanbaichu_new");
					});
					if (cards_new.length) {
						player.addGaintag(cards_new, "clanbaichu_new");
					}
					//添加记录锦囊的已记录标记
					const cards_trick = player.getCards("h", card => Object.values(storage).includes(get.name(card, false)) && !card.hasGaintag("clanbaichu_trick"));
					if (cards_trick.length) {
						player.addGaintag(cards_trick, "clanbaichu_trick");
					}
				},
				onremove(player) {
					player.removeGaintag("clanbaichu_new");
					player.removeGaintag("clanbaichu_trick");
				},
				trigger: {
					player: ["gainEnd", "clanbaichu", "enterGame"],
					global: ["loseAsyncEnd", "gameDrawEnd", "phaseBefore"],
				},
				filter(event, player) {
					if (["gain", "loseAsync"].includes(event.name) && !event.getg?.(player)?.length) {
						return false;
					}
					const storage = player.storage.clanbaichu || {};
					return player.hasCard(card => {
						const suit = get.suit(card, false);
						const old = (suit === "none" || `${suit}+${get.type2(card, false)}` in storage) && card.hasGaintag("clanbaichu_new");
						const newx = suit !== "none" && !(`${suit}+${get.type2(card, false)}` in storage) && !card.hasGaintag("clanbaichu_new");
						const load = Object.values(storage).includes(get.name(card, false)) && !card.hasGaintag("clanbaichu_trick");
						return old || newx || load;
					}, "h");
				},
				silent: true,
				firstDo: true,
				async content(event, trigger, player) {
					get.info(event.name).init?.(player);
				},
			},
			new: {},
			trick: {},
		},
	},
};

export const translate = {
	clan_xunyou_prefix: "族",
	clan_xunyou: "族荀攸",
	clanbaichu: "百出",
	clanbaichu_new: "新组合",
	clanbaichu_trick: "已记录",
	clanbaichu_info: `锁定技，当你使用一张牌结算完毕后，若你：未记录过此牌的花色和类型组合，则你记录此组合并记录一个普通锦囊牌名，否则你于本轮获得技能${get.poptip("qice")}；已记录此牌牌名，你回复1点体力或摸一张牌。`,
	"#clanbaichu1": "腹有经纶，到用时施无穷之计。",
	"#clanbaichu2": "胸纳甲兵，烽烟起可靖疆晏海。",
	"#clan_xunyou:die": "吾知命之寿，明知命之节……",
	"#clandaojie_clan_xunyou1": "秉忠正之心，可抚宁内外。",
	"#clandaojie_clan_xunyou2": "贤者，温良恭俭让以得之。",
	"#qice_clan_xunyou1": "二袁相争，此曹公得利之时。",
	"#qice_clan_xunyou2": "穷寇宜追，需防死蛇之不僵。",
};

export const characterTitle = {
	clan_xunyou: "慨然入幕",
};

export const rank = "c";

export const rarity = "epic";
