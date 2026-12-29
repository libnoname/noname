import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	jsrg_simayi: {
		sex: "male",
		group: "wei",
		hp: 4,
		names: "司马|懿",
		skills: ["jsrgyingshi", "jsrgtuigu"],
	},
};

export const skill = {
	//司马懿
	jsrgyingshi: {
		trigger: { player: "turnOverAfter" },
		async content(event, trigger, player) {
			const number = game.dead.length > 2 ? 5 : 3;
			const cards = get.bottomCards(number);
			game.cardsGotoOrdering(cards);
			const next = player.chooseToMove("allowChooseAll");
			next.set("list", [["牌堆顶"], ["牌堆底", cards.reverse()]]);
			next.set("prompt", "鹰眎：点击或拖动将牌移动到牌堆顶或牌堆底");
			next.processAI = list => {
				const cards = list[1][1],
					player = _status.event.player;
				const top = [];
				const judges = player.getCards("j");
				let stopped = false;
				if (!player.hasWuxie()) {
					for (let i = 0; i < judges.length; i++) {
						const judge = get.judge(judges[i]);
						cards.sort((a, b) => judge(b) - judge(a));
						if (judge(cards[0]) < 0) {
							stopped = true;
							break;
						} else {
							top.unshift(cards.shift());
						}
					}
				}
				let bottom;
				if (!stopped) {
					cards.sort((a, b) => get.value(b, player) - get.value(a, player));
					while (cards.length) {
						if (get.value(cards[0], player) <= 5) {
							break;
						}
						top.unshift(cards.shift());
					}
				}
				bottom = cards;
				return [top, bottom];
			};
			const { moved } = await next.forResult();
			const top = moved[0];
			const bottom = moved[1];
			top.reverse();
			game.cardsGotoPile(top.concat(bottom), ["top_cards", top], (event, card) => {
				if (event.top_cards.includes(card)) {
					return ui.cardPile.firstChild;
				}
				return null;
			});
			player.popup(get.cnNumber(top.length) + "上" + get.cnNumber(bottom.length) + "下");
			game.log(player, "将" + get.cnNumber(top.length) + "张牌置于牌堆顶");
			await game.delayx();
		},
		ai: {
			combo: "jsrgtuigu",
		},
	},
	jsrgtuigu: {
		trigger: { player: "phaseBegin" },
		prompt2(event, player) {
			const num = Math.floor(game.countPlayer() / 2);
			return `你翻面，令你本回合的手牌上限+${num}，摸${get.cnNumber(num)}张牌，视为使用一张【解甲归田】（目标角色不能使用这些牌直到其下回合结束）。`;
		},
		group: ["jsrgtuigu_insert", "jsrgtuigu_recover"],
		async content(event, trigger, player) {
			await player.turnOver();
			const num = Math.floor(game.countPlayer() / 2);
			player.addTempSkill("jsrgtuigu_handcard");
			player.addMark("jsrgtuigu_handcard", num, false);
			await player.draw(num);
			const jiejia = new lib.element.VCard({ name: "jiejia", storage: { jsrgtuigu: true }, isCard: true });
			if (player.hasUseTarget(jiejia)) {
				player.addTempSkill("jsrgtuigu_block");
				await player.chooseUseTarget(jiejia, true);
			}
		},
		subSkill: {
			insert: {
				audio: "jsrgtuigu",
				trigger: { global: "roundEnd" },
				filter(event, player) {
					const curLen = player.actionHistory.length;
					for (let i = curLen - 1; i >= 0; i--) {
						const history = player.actionHistory[i];
						if (history.isMe && !history.isSkipped) {
							return false;
						}
						if (history.isRound) {
							break;
						}
					}
					return true;
				},
				forced: true,
				locked: false,
				async content(event, trigger, player) {
					player.insertPhase();
				},
			},
			recover: {
				audio: "jsrgtuigu",
				trigger: {
					player: "loseAfter",
					global: ["gainAfter", "equipAfter", "addJudgeAfter", "loseAsyncAfter", "addToExpansionAfter"],
				},
				filter(event, player) {
					if (player.isHealthy()) {
						return false;
					}
					const evt = event.getl(player);
					return evt && evt.es && evt.es.length > 0;
				},
				forced: true,
				locked: false,
				async content(event, trigger, player) {
					await player.recover();
				},
			},
			handcard: {
				markimage: "image/card/handcard.png",
				intro: {
					content(storage, player) {
						return "手牌上限+" + storage;
					},
				},
				onremove: true,
				charlotte: true,
				mod: {
					maxHandcard(player, num) {
						return num + player.countMark("jsrgtuigu_handcard");
					},
				},
			},
			block: {
				trigger: { global: "gainAfter" },
				filter(event, player) {
					if (event.getParent().name != "jiejia") {
						return false;
					}
					const card = event.getParent(2).card;
					if (card && card.storage && card.storage.jsrgtuigu) {
						return true;
					}
					return false;
				},
				charlotte: true,
				forced: true,
				silent: true,
				async content(event, trigger, player) {
					trigger.player.addGaintag(trigger.cards, "jsrgtuigu");
					trigger.player.addTempSkill("jsrgtuigu_blocked", { player: "phaseAfter" });
				},
			},
			blocked: {
				mod: {
					cardEnabled2(card) {
						if (get.itemtype(card) == "card" && card.hasGaintag("jsrgtuigu")) {
							return false;
						}
					},
				},
				charlotte: true,
				forced: true,
				popup: false,
				onremove(player) {
					player.removeGaintag("jsrgtuigu");
				},
			},
		},
	},
};

export const translate = {
	jsrg_simayi: "合司马懿",
	jsrg_simayi_prefix: "合",
	jsrgyingshi: "鹰眎",
	jsrgyingshi_info: "当你翻面时，你可以观看牌堆底的三张牌（若死亡角色数大于2则改为五张），然后将其中任意数量的牌以任意顺序置于牌堆顶，其余以任意顺序置于牌堆底。",
	jsrgtuigu: "蜕骨",
	jsrgtuigu_info: "①回合开始时，你可以翻面并令你本回合的手牌上限+X，然后摸X张牌并视为使用一张【解甲归田】（X为存活角色数的一半，向下取整），目标角色不能使用以此法得到的牌直到其回合结束。②每轮结束时，若你本轮未执行过回合，则你执行一个额外回合。③当你失去装备区里的牌后，你回复1点体力。",
};

export const characterTitle = {
	jsrg_simayi: "危崖隐羽",
};

export const rank = "d";

export const rarity = "rare";
