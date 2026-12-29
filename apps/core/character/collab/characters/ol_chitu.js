import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	ol_chitu: {
		sex: "female",
		group: "shu",
		hp: 4,
		skills: ["olfangma", "oljingxian"],
		names: "null|null",
	},
};

export const skill = {
	//牢宁牢戏眼睛熏鱼牢狂棍母柴油鹿鹿你跑不过我你信吗
	olfangma: {
		audio: 2,
		trigger: {
			global: "roundStart",
			player: ["useCard1", "useCard"],
		},
		filter(event, player, name) {
			if (event.name === "useCard") {
				if (event.card.name !== "sha") return false;
				const card = player.getCards("h", card => card.name === "chitu")[0];
				if (!card) return false;
				let left = player.getCards("h").indexOf(card);
				let right = player.countCards("h") - player.getCards("h").indexOf(card) - 1;
				if (left > right) return name === "useCard1" && event.addCount !== false;
				return name === "useCard" && left < right;
			}
			const card = player.getCards("h")[0];
			return !card || card.name !== "chitu"; //良驹怎么能是转化牌呢？谁赞成谁反对？反正我赞成
		},
		forced: true,
		async content(event, trigger, player) {
			let card = player.getCards("h", card => card.name === "chitu")[0];
			if (trigger.name === "useCard") {
				let left = player.getCards("h").indexOf(card);
				let right = player.countCards("h") - player.getCards("h").indexOf(card) - 1;
				if (left > right) {
					trigger.addCount = false;
					const stat = player.getStat().card;
					const name = trigger.card.name;
					if (typeof stat[name] == "number") stat[name]--;
				} else {
					for (const target of game.filterPlayer(null, null, true)) {
						const id = target.playerid;
						const map = trigger.customArgs;
						map[id] ??= {};
						if (typeof map[id].shanRequired !== "number") map[id].shanRequired = 1;
						map[id].shanRequired++;
					}
				}
				return;
			}
			if (!card) {
				card = get.cardPile("chitu");
				if (card) await player.gain(card, "gain2");
				else {
					for (const target of game.filterPlayer().sortBySeat()) {
						card = target.getGainableCards(player, "hej", card => card.name === "chitu")[0];
						if (card) {
							await player.gain(card, target, "give");
							break;
						}
					}
				}
			}
			if (card) {
				player.sortHandcardOL([card, ...player.getCards("h", cardx => cardx !== card)], true);
			}
		},
		ai: { noSortCard: true },
		mod: {
			cardEnabled2(card, player) {
				if (get.itemtype(card) == "card" && card === player.getCards("h", card => card.name === "chitu")[0]) return false;
			},
			cardDiscardable(card, player) {
				if (card === player.getCards("h", card => card.name === "chitu")[0]) return false;
			},
			cardUsable(card, player) {
				const chitu = player.getCards("h", card => card.name === "chitu")[0];
				if (card.name !== "sha" || !chitu) return;
				let left = player.getCards("h").indexOf(chitu);
				let right = player.countCards("h") - player.getCards("h").indexOf(chitu) - 1;
				if (left > right) return Infinity;
			},
		},
	},
	oljingxian: {
		audio: 2,
		trigger: {
			player: "useCardAfter",
			global: "roundEnd",
		},
		filter(event, player) {
			const card = player.getCards("h", card => card.name === "chitu")[0];
			if (!card) return false;
			return (player.getCards("h").at(-1) !== card) === (event.name === "useCard");
		},
		forced: true,
		async content(event, trigger, player) {
			if (trigger.name === "useCard") {
				const cards = player.getCards("h");
				const index = cards.findIndex(card => card.name === "chitu");
				const overtaken = cards[index + 1];
				if (index >= 0 && overtaken) {
					cards[index + 1] = cards[index];
					cards[index] = overtaken;
					player.sortHandcardOL(cards, true);
					player.addSkill(`${event.name}_sha`);
					player.addGaintag([overtaken], `${event.name}_sha`);
				}
			} else player.insertPhase();
		},
		subSkill: {
			sha: {
				charlotte: true,
				mod: {
					cardname(card) {
						if (get.itemtype(card) === "card" && card.hasGaintag("oljingxian_sha")) return "sha";
					},
					cardnature(card) {
						if (get.itemtype(card) === "card" && card.hasGaintag("oljingxian_sha")) return false;
					},
				},
			},
		},
	},
};

export const translate = {
	ol_chitu: "OL赤兔",
	ol_chitu_prefix: "OL",
	olfangma: "放马",
	olfangma_info: "锁定技，你不能整理手牌。每轮开始时，你将【赤兔】置入手牌区最左侧，且你不能使用、打出或弃置之。若你在【赤兔】左侧的手牌数大于/小于在右侧的手牌数，你使用【杀】无次数限制/需使用两张【闪】抵消。",
	oljingxian: "竞先",
	oljingxian_sha: "invisible",
	oljingxian_info: "锁定技，当你使用牌后，你手牌中的【赤兔】向右奔跑一格，因此超越的牌视为【杀】。每轮结束时，若【赤兔】在你手牌区最右侧，你执行一个额外回合。",
	"#olfangma1": "姑奶奶在此，尽管放马过来！",
	"#olfangma2": "咱可是要赢得天下的战马！",
	"#oljingxian1": "无敌赤兔大人的传说，就此开始！",
	"#oljingxian2": "无论赛跑还是战斗，全都斗志满满！",
	"#ol_chitu:die": "不可能，绝对不可能！",
};

export const rank = "bp";

export const rarity = "epic";
