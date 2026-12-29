import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	jsrg_zhanghe: {
		sex: "male",
		group: "wei",
		hp: 4,
		skills: ["jsrgqiongtu", "jsrgxianzhu"],
		doubleGroup: ["wei", "qun"],
	},
};

export const skill = {
	//张郃
	jsrgqiongtu: {
		audio: 2,
		enable: "chooseToUse",
		groupSkill: "qun",
		viewAs: {
			name: "wuxie",
			suit: "none",
			number: undefined,
			isCard: true,
		},
		filter(event, player) {
			if (!player.countCards("he", card => _status.connectMode || get.type(card) != "basic")) {
				return false;
			}
			return player.group == "qun" && !player.hasSkill("jsrgqiongtu_check");
		},
		viewAsFilter(player) {
			if (!player.countCards("he", card => _status.connectMode || get.type(card) != "basic")) {
				return false;
			}
			return player.group == "qun" && !player.hasSkill("jsrgqiongtu_check");
		},
		filterCard(card) {
			return get.type(card) != "basic";
		},
		position: "he",
		popname: true,
		ignoreMod: true,
		log: false,
		async precontent(event, trigger, player) {
			player.logSkill("jsrgqiongtu");
			const card = event.result.cards?.[0];
			if (card == null) {
				return;
			}
			event.card = card;
			event.result.card = {
				name: event.result.card?.name,
				storage: { jsrgqiongtu: true },
				isCard: true,
			};
			event.result.cards = [];
			player.addTempSkill("jsrgqiongtu_check");
			await player.addToExpansion({
				cards: [card],
				source: player,
				animate: "give",
				gaintag: ["jsrgqiongtu"],
			});
		},
		marktext: "途",
		intro: {
			content: "expansion",
			markcount: "expansion",
		},
		onremove(player, skill) {
			let cards = player.getExpansions(skill);
			if (cards.length) {
				player.loseToDiscardpile(cards);
			}
			delete player.storage[skill];
		},
		subSkill: {
			check: {
				trigger: { global: "useCardAfter" },
				filter(event, player) {
					return event.card.name == "wuxie" && event.card.storage?.jsrgqiongtu;
				},
				forced: true,
				popup: false,
				charlotte: true,
				async content(event, trigger, player) {
					await game.delayx();
					const evt = trigger.getParent(4);
					if (evt == null) {
						return;
					}
					let state;
					if (evt.name == "phaseJudge") {
						state = evt.cancelled;
					} else {
						state = evt._neutralized;
					}
					if (state) {
						await player.draw();
					} else {
						await player.changeGroup("wei");
						const cards = player.getExpansions("jsrgqiongtu");
						if (cards.length) {
							await player.gain({
								cards,
								animate: "gain2",
							});
						}
					}
				},
			},
		},
	},
	jsrgxianzhu: {
		audio: 2,
		enable: "chooseToUse",
		filter(event, player) {
			return (
				player.group == "wei" &&
				player.hasCard(card => {
					return _status.connectMode || get.type(card) == "trick";
				}, "hs")
			);
		},
		groupSkill: "wei",
		locked: false,
		viewAs: {
			name: "sha",
			storage: { jsrgxianzhu: true },
		},
		position: "hs",
		filterCard(card) {
			return get.type(card) == "trick";
		},
		check(card) {
			let player = _status.event.player;
			let cardx = {
				name: "sha",
				storage: { jsrgxianzhu: true },
				cards: [card],
			};
			if (
				game.hasPlayer(current => {
					return player.canUse(cardx, current) && get.effect(current, card, player, player) > 0 && get.effect(current, cardx, player, player) > 0;
				})
			) {
				return 15 - get.value(card);
			}
			return 0;
		},
		onuse(links, player) {
			player.addTempSkill("jsrgxianzhu_after");
		},
		mod: {
			cardUsable(card) {
				if (card.storage && card.storage.jsrgxianzhu) {
					return Infinity;
				}
			},
		},
		subSkill: {
			after: {
				audio: "jsrgxianzhu",
				trigger: {
					global: "damageSource",
				},
				filter(event, player) {
					let targets = event.getParent(2).targets;
					if (!targets || targets.length != 1) {
						return false;
					}
					if (!event.card || !event.card.storage || !event.card.storage.jsrgxianzhu) {
						return false;
					}
					let target = event.player,
						card = event.cards[0];
					if (!target.isIn()) {
						return false;
					}
					if (get.type(card) != "trick") {
						return false;
					}
					if (!player.canUse(card, target, false)) {
						return false;
					}
					return true;
				},
				forced: true,
				charlotte: true,
				group: "jsrgxianzhu_inf",
				async content(event, trigger, player) {
					const card = get.autoViewAs({
						name: trigger.cards[0].name,
						isCard: true,
					});
					await player.useCard({
						card,
						targets: [trigger.player],
						addCount: false,
					});
					await game.delayx();
				},
			},
			inf: {
				trigger: { player: "useCard1" },
				forced: true,
				popup: false,
				firstDo: true,
				filter(event, player) {
					if (event.card.storage && event.card.storage.jsrgxianzhu && event.addCount !== false) {
						return true;
					}
					return false;
				},
				async content(event, trigger, player) {
					trigger.addCount = false;
					const stat = player.getStat().card;
					const name = trigger.card.name;
					if (typeof stat[name] == "number") {
						stat[name]--;
					}
				},
			},
		},
	},
};

export const translate = {
	jsrg_zhanghe: "承张郃",
	jsrg_zhanghe_prefix: "承",
	jsrgqiongtu: "穷途",
	jsrgqiongtu_info: "群势力技。每回合限一次。你可以将一张非基本牌置于武将牌上视为使用一张【无懈可击】。若此牌生效，你摸一张牌，否则你变更势力为魏并获得所有“穷途”牌。",
	jsrgxianzhu: "先著",
	jsrgxianzhu_info: "魏势力技。你可以将一张普通锦囊牌当无次数限制的【杀】使用。当此牌对唯一目标造成伤害后，你视为对该角色使用一张此普通锦囊牌。",
	"#jsrgqiongtu1": "箭倒辕门，徒无用也，今大势去矣。",
	"#jsrgqiongtu2": "前狼后虎，凶蛇两端，不知何处能归？",
	"#jsrgxianzhu1": "敌荡荡无虑，旌旗不整，乃率一而可击十。",
	"#jsrgxianzhu2": "诱之以利，士贪于得，设伏投机，必取！",
	"#jsrg_zhanghe:die": "公天威难抵，郃必效死力。",
};

export const characterTitle = {
	jsrg_zhanghe: "微子去殷",
};

export const rank = "c";

export const rarity = "rare";
