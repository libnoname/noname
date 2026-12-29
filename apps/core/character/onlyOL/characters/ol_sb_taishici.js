import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	ol_sb_taishici: {
		sex: "male",
		group: "wu",
		hp: 4,
		skills: ["olsbdulie", "olsbdouchan"],
		names: "太史|慈",
	},
};

export const skill = {
	//OL谋太史慈
	olsbdulie: {
		audio: 2,
		trigger: { target: "useCardToTarget" },
		filter(event, player) {
			if (event.player == player || !event.isFirstTarget || event.targets.length != 1) {
				return false;
			}
			if (player.getAttackRange() <= 0) {
				return;
			}
			return ["basic", "trick"].includes(get.type(event.card));
		},
		prompt2(event, player) {
			return "令" + get.translation(event.card) + "额外结算一次，此牌结算完毕后，你摸等同于你攻击范围的牌";
		},
		check(event, player) {
			const num = Math.min(5, player.getAttackRange());
			if (get.effect(player, event.card, event.player, player) > 0) {
				return true;
			}
			if (event.card.name == "guohe" || event.card.name == "shunshou" || event.card.name == "zhujinqiyuan") {
				return num > (event.effectCount || 0);
			}
			if (!get.tag(event.card, "damage")) {
				return true;
			}
			return num > 1;
		},
		usable: 1,
		async content(event, trigger, player) {
			trigger.getParent().effectCount++;
			player
				.when({ global: "useCardAfter" })
				.filter(evt => evt == trigger.getParent())
				.step(async () => {
					const num = Math.min(5, player.getAttackRange());
					if (num > 0) {
						await player.draw(num);
					}
				});
		},
	},
	olsbdouchan: {
		audio: 2,
		trigger: { player: "phaseZhunbeiBegin" },
		forced: true,
		async content(event, trigger, player) {
			const card = get.cardPile2(card => card.name == "juedou");
			if (card) {
				player.gain(card, "gain2");
			} else if (player.countMark("olsbdouchan") < game.players.length + game.dead.length) {
				player.addMark("olsbdouchan", 1, false);
			}
		},
		mod: {
			attackRange(player, num) {
				return num + player.countMark("olsbdouchan");
			},
			cardUsable(card, player, num) {
				if (card.name == "sha") {
					return num + player.countMark("olsbdouchan");
				}
			},
		},
		intro: { content: "<li>攻击距离+#<br><li>使用【杀】的次数上限+#" },
	},
	//OL谋关羽
	//可以和手杀谋关羽组成卧龙凤雏了
	olsbfumeng: {
		audio: 2,
		trigger: { global: "roundStart" },
		filter(event, player) {
			return player.countCards("h", card => {
				if (_status.connectMode) {
					return true;
				}
				return get.name(card, player) != "sha";
			});
		},
		direct: true,
		async content(event, trigger, player) {
			const { bool, cards } = await player
				.chooseCard(
					get.prompt2("olsbfumeng"),
					[1, Infinity],
					(card, player) => {
						return get.name(card, player) != "sha";
					},
					"allowChooseAll"
				)
				.set("ai", card => {
					const player = get.event().player;
					if (player.hasSkill("olsbfumeng")) {
						return 7 - get.value(card);
					}
					return 4.5 - get.value(card);
				})
				.forResult();
			if (!bool) {
				return;
			}
			player.logSkill("olsbfumeng");
			player.addSkill("olsbfumeng_buff");
			player.addGaintag(cards, "olsbfumeng_buff");
		},
		subSkill: {
			buff: {
				charlotte: true,
				mod: {
					cardname(card) {
						if (get.itemtype(card) == "card" && card.hasGaintag("olsbfumeng_buff")) {
							return "sha";
						}
					},
				},
			},
		},
	},
	olsbguidao: {
		audio: 2,
		enable: "phaseUse",
		filter(event, player) {
			if (event.olsbguidao_num > 2) {
				return false;
			}
			const card = new lib.element.VCard({ name: "juedou", storage: { olsbguidao: true }, isCard: true });
			return (
				game.hasPlayer(target => {
					return player.canUse(card, target, false);
				}) &&
				player.countCards("he", cardx => {
					return player.canRecast(cardx);
				}) >= 2 &&
				player.countCards("he", cardx => {
					return get.name(cardx, player) == "sha" && player.canRecast(cardx);
				}) >= event.olsbguidao_num
			);
		},
		onChooseToUse(event) {
			if (!game.online && !event.olsbguidao_num) {
				const player = event.player,
					history = player.getHistory("custom", evt => evt.olsbguidao_num);
				if (!history.length) {
					event.set("olsbguidao_num", 1);
				} else {
					const evt = history[history.length - 1];
					event.set("olsbguidao_num", evt.olsbguidao_num);
				}
			}
		},
		filterCard(card, player) {
			const num = get.event().olsbguidao_num;
			if (ui.selected.cards.filter(cardx => get.name(cardx, player) == "sha").length < num && get.name(card, player) != "sha") {
				return false;
			}
			return player.canRecast(card);
		},
		selectCard: 2,
		position: "he",
		check(card) {
			const player = get.event().player;
			if (get.name(card, player) == "sha") {
				return 1 / (get.value(card) || 0.5);
			}
			return 7 - get.value(card);
		},
		complexCard: true,
		lose: false,
		discard: false,
		delay: 0,
		filterTarget(card, player, target) {
			const cardx = new lib.element.VCard({ name: "juedou", storage: { olsbguidao: true }, isCard: true });
			return player.canUse(cardx, target, false);
		},
		prompt() {
			let str = "重铸两张牌";
			const num = get.event().olsbguidao_num;
			if (num > 0) {
				str += "（至少重铸" + get.cnNumber(num) + "张【杀】）";
			}
			str += "并视为使用【决斗】";
			return str;
		},
		async content(event, trigger, player) {
			const target = event.target,
				cards = event.cards;
			player.getHistory("custom").push({
				olsbguidao_num: cards.filter(card => get.name(card, player) == "sha").length + 1,
			});
			const card = new lib.element.VCard({ name: "juedou", storage: { olsbguidao: true }, isCard: true });
			await player.recast(cards);
			player.addTempSkill("olsbguidao_buff");
			if (player.canUse(card, target, false)) {
				player.useCard(card, target, false);
			}
		},
		ai: {
			order(item, player) {
				const card = new lib.element.VCard({ name: "juedou", storage: { olsbguidao: true }, isCard: true });
				const order = get.order(card, player);
				if (order <= 0) {
					return 0;
				}
				return order + 0.1;
			},
			result: {
				target(player, target) {
					const card = new lib.element.VCard({
						name: "juedou",
						storage: { olsbguidao: true },
						isCard: true,
					});
					return get.sgn(get.attitude(player, target)) * get.effect(target, card, player, player);
				},
			},
		},
		subSkill: {
			buff: {
				charlotte: true,
				trigger: { global: "damageBegin3" },
				filter(event, player) {
					if (!event.card || !event.card.storage || !event.card.storage.olsbguidao) {
						return false;
					}
					if (!event.source || event.source != player) {
						return false;
					}
					const evt = event.getParent("useCard");
					return evt.player == player && evt.targets.includes(event.player);
				},
				forced: true,
				popup: false,
				async content(event, trigger, player) {
					const target = trigger.player;
					const { control } = await target
						.chooseControl("【杀】更多", "非【杀】更多")
						.set("prompt", "归刀：请猜测" + get.translation(player) + "手牌中【杀】与非【杀】牌数哪个更多")
						.set("prompt2", "若猜错，则" + get.translation(trigger.card) + "对你造成的伤害+1")
						.set("ai", () => _status.event.controls.randomGet())
						.forResult();
					const goon1 = player.countCards("h", card => get.name(card, player) == "sha") >= player.countCards("h", card => get.name(card, player) != "sha");
					const goon2 = player.countCards("h", card => get.name(card, player) != "sha") >= player.countCards("h", card => get.name(card, player) == "sha");
					if ((goon1 && control == "【杀】更多") || (goon2 && control == "非【杀】更多")) {
						target.popup("洗具");
						game.log(target, "猜测", "#g正确");
					} else {
						target.popup("杯具");
						game.log(target, "猜测", "#y错误");
						trigger.num++;
					}
				},
			},
		},
	},
};

export const translate = {
	olsbfumeng: "赴梦",
	olsbfumeng_info: "每轮开始时，你可以令任意张手牌的牌名视为【杀】。",
	olsbguidao: "归刀",
	olsbguidao_info: `出牌阶段，你可以重铸两张牌并视为使用一张【决斗】（重铸的【杀】数须比本回合上次发动此技能重铸的【杀】数多）。目标角色受到此牌伤害时，其须猜测你手牌中牌名为【杀】的牌数量多还是牌名不为【杀】的牌数多，若其猜错，则此【决斗】对其造成的伤害+1。`,
	ol_sb_taishici: "OL谋太史慈",
	ol_sb_taishici_prefix: "OL谋",
	olsbdulie: "笃烈",
	olsbdulie_info: "每回合限一次，当你成为其他角色使用基本牌或普通锦囊牌的唯一目标时，你可以令此牌额外结算一次。若如此做，此牌结算完毕后，你摸X张牌（X为你的攻击范围且至多为5）。",
	olsbdouchan: "斗缠",
	olsbdouchan_info: "锁定技，准备阶段，你从牌堆中获得一张【决斗】，若牌堆没有【决斗】，则你的攻击范围和出牌阶段使用【杀】的次数上限+1（增加次数不超过本局游戏人数）。",
	"#olsbdulie1": "秉同难共患之义，莫敢辞也。",
	"#olsbdulie2": "慈赴府君之急，死又何惧尔？",
	"#olsbdouchan1": "此时不捉孙策，更待何时！",
	"#olsbdouchan2": "有胆气者，都随我来！",
	"#ol_sb_taishici:die": "人生得遇知己，死又何憾……",
};

export const characterTitle = {
	ol_sb_taishici: "矢志全忠孝",
};

export const rank = "b";

export const rarity = "rare";
