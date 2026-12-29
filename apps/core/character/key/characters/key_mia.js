import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	key_mia: {
		sex: "female",
		group: "key",
		hp: 3,
		skills: ["mia_shihui", "mia_qianmeng"],
		names: "藤川|米娅",
	},
};

export const skill = {
	//藤川米亚
	mia_shihui: {
		trigger: { player: "phaseDrawBegin1" },
		forced: true,
		filter(event, player) {
			return !event.numFixed;
		},
		async content(event, trigger, player) {
			trigger.changeToZero();
			let num = 0;
			const all = player.getAllHistory();
			if (all.length > 1) {
				for (let i = all.length - 2; i >= 0; i--) {
					if (all[i].isMe) {
						for (const evt of all[i].lose) {
							if (evt.type == "discard") {
								num += evt.cards2.length;
							}
						}
						break;
					}
				}
			}
			await player.draw(1 + num);
		},
		group: "mia_shihui_recover",
		subSkill: {
			recover: {
				trigger: { player: "phaseJieshuBegin" },
				forced: true,
				filter(event, player) {
					return player.isDamaged() || player.countCards("he") > 0;
				},
				async content(event, trigger, player) {
					await player.chooseToDiscard("he", true);
					await player.recover();
				},
			},
		},
	},
	mia_qianmeng: {
		trigger: {
			global: "phaseBefore",
			player: "enterGame",
		},
		forced: true,
		locked: false,
		dutySkill: true,
		derivation: "mia_fengfa",
		filter(event, player) {
			return event.name != "phase" || game.phaseNumber == 0;
		},
		async content(event, trigger, player) {
			await player.draw();
			if (player.countCards("he") > 0) {
				const result = await player.chooseCard("he", true, "潜梦：选择一张牌置于牌堆中").forResult();
				if (result.bool) {
					const card = result.cards[0];
					player.storage.mia_qianmeng = card;
					player.$throw(card, 1000);
					const next = player.lose(card, ui.cardPile);
					next.insert_index = () => ui.cardPile.childNodes[Math.ceil(ui.cardPile.childNodes.length / 2)];
					await next;
				}
			}
			await game.delayx();
		},
		onremove: true,
		group: ["mia_qianmeng_achieve", "mia_qianmeng_fail"],
		subSkill: {
			achieve: {
				trigger: {
					global: ["gainAfter", "loseAsyncAfter"],
				},
				forced: true,
				filter(event, player) {
					let card = player.storage.mia_qianmeng;
					if (event.name == "gain") {
						let source = event.player,
							cards = event.getg(source);
						return cards.includes(card) && source.getCards("hejsx").includes(card);
					} else {
						if (event.type != "gain") {
							return false;
						}
						let owner = get.owner(card);
						return owner && event.getg(owner).includes(card);
					}
				},
				skillAnimation: true,
				animationColor: "key",
				async content(event, trigger, player) {
					game.log(player, "成功完成使命");
					player.awakenSkill("mia_qianmeng");
					const card = player.storage.mia_qianmeng;
					const owner = get.owner(card);
					if (owner && owner != player) {
						await owner.give(card, player);
					}
					if (player.hp < player.maxHp) {
						await player.recover(player.maxHp - player.hp);
					}
					player.changeSkills(["mia_fengfa"], ["mia_shihui"]);
				},
			},
			fail: {
				trigger: { player: "die" },
				forceDie: true,
				filter(event, player) {
					return get.itemtype(player.storage.mia_qianmeng) == "card";
				},
				async cost(event, trigger, player) {
					event.result = await player.chooseTarget(get.prompt("mia_qianmeng"), "令一名角色获得牌堆中所有点数为" + player.storage.mia_qianmeng.number + "的牌", lib.filter.notMe).forResult();
				},
				async content(event, trigger, player) {
					game.log(player, "使命失败");
					player.awakenSkill("mia_qianmeng");
					let target = event.targets[0];
					let num = player.storage.mia_qianmeng.number,
						suit = player.storage.mia_qianmeng.suit,
						cards = [];
					for (let i = 0; i < ui.cardPile.childNodes.length; i++) {
						let card = ui.cardPile.childNodes[i];
						if (card.number == num && card.suit == suit) {
							cards.push(card);
						}
					}
					if (cards.length) {
						await target.gain({ cards, animate: "gain2" });
					}
				},
			},
		},
	},
	mia_fengfa: {
		trigger: { player: "phaseDrawBegin2" },
		forced: true,
		filter(event, player) {
			return !event.numFixed;
		},
		async content(event, trigger, player) {
			let num = 0;
			const all = player.getAllHistory();
			if (all.length > 1) {
				for (let i = all.length - 2; i >= 0; i--) {
					if (all[i].isMe) {
						num += all[i].useCard.length;
						break;
					}
				}
			}
			trigger.num += num;
		},
	},
};

export const translate = {
	key_mia: "藤川米娅",
	mia_shihui: "时迴",
	mia_shihui_info: "锁定技，摸牌阶段，你改为摸X+1张牌（X为你上回合弃置的牌数）；结束阶段，你弃置一张牌并回复1点体力。",
	mia_qianmeng: "潜梦",
	mia_qianmeng_info: `使命技。①游戏开始时，你摸一张牌，然后将一张牌置于牌堆的正中央。②使命：当有角色获得“潜梦”牌时，其将此牌交给你。你将体力值回复至上限，失去${get.poptip("mia_shihui")}并获得${get.poptip("mia_fengfa")}。③失败：当你死亡时，你可令一名角色获得牌堆中所有与“潜梦”牌花色点数相同的牌。`,
	mia_fengfa: "风发",
	mia_fengfa_info: "锁定技，摸牌阶段，你多摸X张牌（X为你上回合使用过的牌数）。",
};

export const rank = "am";

export const rarity = "legend";
