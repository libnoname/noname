import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	ns_caoshuang: {
		sex: "male",
		group: "wei",
		hp: 4,
		skills: ["nsjiquan", "nsfuwei"],
	},
};

export const skill = {
	nsjiquan: {
		trigger: {
			global: ["damageEnd", "damageSource"],
		},
		direct: true,
		filter(event, player, name) {
			var target = name == "damageSource" ? event.source : event.player;
			return target && target != player && get.distance(player, target) <= 1 && target.countCards("hej") > 0;
		},
		locked(skill, player) {
			return player && player.storage.nsfuwei;
		},
		async content(event, trigger, player) {
			let result;

			const target = event.triggername == "damageSource" ? trigger.source : trigger.player;
			event.target = target;

			result = await player
				.choosePlayerCard(target, "hej", player.storage.nsfuwei ? true : 1)
				.set("ai", button => {
					const val = get.buttonValue(button);
					if (get.attitude(_status.event.player, get.owner(button.link)) > 0) {
						return -val;
					}
					return val;
				})
				.forResult();

			if (!result.bool) {
				return;
			}

			player.logSkill("nsjiquan", target);
			const next = player.addToExpansion(result.cards, target, "give");
			next.gaintag.add("nsjiquan_mark");
			await next;

			await game.delayx();
		},
		mod: {
			cardUsable(card, player, num) {
				if (card.name == "sha") {
					return num + player.getExpansions("nsjiquan_mark").length;
				}
			},
		},
	},
	nsjiquan_mark: {
		intro: {
			content: "expansion",
			markcount: "expansion",
		},
		marktext: "威",
	},
	nsfuwei: {
		trigger: { player: "phaseJieshuBegin" },
		forced: true,
		juexingji: true,
		skillAnimation: true,
		animationColor: "thunder",
		filter(event, player) {
			return player.getExpansions("nsjiquan_mark").length > 4;
		},
		async content(event, trigger, player) {
			player.awakenSkill(event.name);
			player.addSkill("nsdiemou");
			player.addSkill("nszhihuang");
			player.gainMaxHp(2);
		},
		derivation: ["nsdiemou", "nszhihuang"],
		ai: { combo: "nsjiquan" },
	},
	nsdiemou: {
		trigger: { player: "phaseUseBegin" },
		forced: true,
		filter(event, player) {
			return player.getExpansions("nsjiquan_mark").length > game.players.length;
		},
		async content(event, trigger, player) {
			const cards = player.getExpansions("nsjiquan_mark");
			player.draw(cards.length);
			player.loseMaxHp();
			player.loseToDiscardpile(cards);
			if (cards.length > 4) {
				player.turnOver();
			}
		},
		ai: {
			combo: "nsjiquan",
		},
	},
	nszhihuang: {
		available(mode) {
			return mode == "identity" || (mode == "versus" && (_status.mode == "four" || _status.mode == "guandu")) || mode == "guozhan";
		},
		group: "nszhihuang_damage",
		trigger: { global: "useCard" },
		usable: 1,
		filter(event, player) {
			return event.player == get.zhu(player) && player.getExpansions("nsjiquan_mark").length > 0 && event.cards && event.cards.filterInD().length > 0;
		},
		prompt2(event) {
			return "移去一张“威”并获得" + get.translation(event.cards.filterInD());
		},
		check(event, player) {
			if (["equip", "delay"].includes(get.type(event.card))) {
				return get.attitude(player, event.player) < 0;
			}
			return get.value(event.cards.filterInD()) > 0;
		},
		logTarget: "player",
		async content(event, trigger, player) {
			let result;

			// step 0
			const cards = player.getExpansions("nsjiquan_mark");
			if (cards.length === 1) {
				result = {
					bool: true,
					links: cards.slice(0),
				};
			} else {
				result = await player
					.chooseButton({
						createDialog: ["选择移去一张“威”", cards],
						forced: true,
					})
					.forResult();
			}

			// step 1
			if (!result.bool || !result.links?.length) {
				return;
			}
			await player.loseToDiscardpile({
				cards: result.links,
			});
			await player.gain({
				cards: trigger.cards.filterInD(),
				animate: "gain2",
				log: true,
			});
		},
		ai: {
			combo: "nsjiquan",
		},
	},
	nszhihuang_damage: {
		trigger: { source: "damageBegin1" },
		forced: true,
		sourceSkill: "nszhihuang",
		filter(event, player) {
			var zhu = get.zhu(player);
			return zhu && player.countCards("h") > zhu.countCards("h") && event.getParent().type == "card";
		},
		async content(event, trigger, player) {
			trigger.num++;
		},
	},
	//OL神张角
	junksijun: {
		audio: "sijun",
		inherit: "sijun",
		check(event, player) {
			return ui.cardPile.childNodes.length;
		},
		async content(event, trigger, player) {
			player.removeMark("yizhao", player.countMark("yizhao"));
			const pile = Array.from(ui.cardPile.childNodes);
			if (pile.length) {
				const max = Math.pow(2, Math.min(100, pile.length));
				let bool = false,
					index,
					cards = [];
				for (let i = 0; i < max; i++) {
					let num = 0;
					index = i.toString(2);
					while (index.length < pile.length) {
						index = "0" + index;
					}
					for (var k = 0; k < index.length; k++) {
						if (index[k] == "1") {
							num += get.number(pile[k]);
						}
						if (num > 36) {
							break;
						}
					}
					if (num == 36) {
						bool = true;
						break;
					}
				}
				if (bool) {
					for (let k = 0; k < index.length; k++) {
						if (index[k] == "1") {
							cards.push(pile[k]);
						}
					}
					await player.gain(cards, "gain2");
				} else {
					let total = 0;
					for (const card of pile) {
						total += get.number(card);
						cards.push(card);
						if (total >= 36) {
							break;
						}
					}
				}
				if (cards.length) {
					await player.gain(cards, "gain2");
				}
			}
		},
	},
};

export const translate = {
	ns_caoshuang: "曹爽",
	nsjiquan: "集权",
	nsjiquan_mark: "集权",
	nsjiquan_info: "与你距离1以内的其他角色造成或受到伤害后，你可以将其区域内的一张牌置于你的武将牌上（称为“威”）。你使用【杀】的次数上限+X（X为“威”数）。",
	nsfuwei: "附位",
	nsfuwei_info: `觉醒技，结束阶段开始时，若“威”数大于4，则你加2点体力上限，获得${get.poptip("nsdiemou")}和〖制皇〗，并将${get.poptip("nsjiquan")}改为锁定技。`,
	nsdiemou: "喋谋",
	nsdiemou_info: "锁定技，出牌阶段开始时，若“威”大于全场角色数，你移去所有“威”，减1点体力上限并摸X张牌。若X大于4，你翻面。（X为移去的“威”数）",
	nszhihuang: "制皇",
	nszhihuang_damage: "制皇",
	nszhihuang_info: "每回合限一次，当主公使用牌时，你可以移去一张“威”，然后获得此牌。锁定技，若你的手牌数大于主公，则你使用牌造成的伤害+1。",
	junksijun: "肆军",
	junksijun_info: "准备阶段，若“黄”数大于牌堆的牌数，你可以移去所有“黄”，然后从牌堆中随机获得任意张点数之和为36的牌（若牌堆没有点数和为36的组合则获得牌堆顶点数和刚好超过36的牌组）。",
};

export const dynamicTranslate = {
	nsjiquan(player) {
		if (player.storage.nsfuwei) {
			return "锁定技，与你距离1以内的其他角色造成或受到伤害后，你将其区域内的一张牌置于你的武将牌上（称为“威”）。你使用【杀】的次数上限+X（X为“威”数）。";
		}
		return "与你距离1以内的其他角色造成或受到伤害后，你可以将其区域内的一张牌置于你的武将牌上（称为“威”）。你使用【杀】的次数上限+X（X为“威”数）。";
	},
};

export const characterTitle = {
	ns_caoshuang: "#g荬庀芬兰",
};

export const rank = "am";

export const rarity = "epic";
