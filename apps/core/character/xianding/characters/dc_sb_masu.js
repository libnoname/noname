import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	dc_sb_masu: {
		sex: "male",
		group: "shu",
		hp: 4,
		skills: ["dcsbchengce", "dcsbxinzhan"],
	},
};

export const skill = {
	//谋马谡
	dcsbxinzhan: {
		audio: 2,
		trigger: { player: "useCardToPlayer" },
		filter(event, player) {
			if (!(event.card?.name === "sha" || get.type(event.card) === "trick") || event.targets.length !== 1 || event.target === player) {
				return false;
			}
			const eventx = event.getParent();
			const history = player.getHistory(
				"useCard",
				evt => {
					if (eventx.card?.name === "sha") {
						return evt !== eventx && evt.card?.name === "sha" && evt.targets.length === 1 && evt.target !== player;
					} else {
						return evt !== eventx && get.type(evt.card) === "trick" && evt.targets.length === 1 && evt.target !== player;
					}
				},
				eventx
			);
			return !history.length;
		},
		async content(event, trigger, player) {
			const target = trigger.target;
			const card = trigger.card;
			if (!target || !card) {
				return;
			}
			const result = await player
				.chooseControl("响应", "不响应")
				.set("prompt", `猜测你的${get.translation(card)}是否被响应`)
				.set("ai", () => {
					return [0, 1].randomGet();
				})
				.forResult();
			player.addTempSkill("dcsbxinzhan_eff");
			player.markAuto("dcsbxinzhan_eff", [
				{
					target: target,
					card: card,
					result: result.control,
				},
			]);
		},
		check(event, player) {
			if (!event.target) {
				return false;
			}
			return get.attitude(player, event.target) < 0;
		},
		subSkill: {
			eff: {
				forced: true,
				charlotte: true,
				trigger: { player: "useCardAfter" },
				filter(event, player) {
					const storage = player.getStorage("dcsbxinzhan_eff");
					if (!storage) {
						return false;
					}
					return storage.some(item => {
						return item.card === event.card;
					});
				},
				async content(event, trigger, player) {
					const item = player.storage["dcsbxinzhan_eff"].find(i => i.card === trigger.card);
					player.storage["dcsbxinzhan_eff"].remove(item);
					const { target, card, result } = item;
					let xiangying = "不响应";
					game.checkGlobalHistory("everything", evt => {
						if (["useCard", "respond"].includes(evt.name)) {
							if (Array.isArray(evt.respondTo) && evt.respondTo[1] === card) {
								xiangying = "响应";
							}
						}
					});
					if (xiangying === result) {
						if (target.isIn() && target.countCards("h")) {
							await player.gainPlayerCard(target, 1, "h", true, "visible");
						}
					} else {
						const cardx = new lib.element.VCard({ name: "juedou", isCard: true });
						if (target.isIn() && target.canUse(cardx, player)) {
							await target.useCard(cardx, player);
						}
					}
				},
			},
		},
	},
	dcsbchengce: {
		audio: 2,
		derivation: "dcsbxinzhan",
		trigger: { global: "roundStart" },
		async content(event, trigger, player) {
			const cards = get.cards(2, true);
			if (!cards.length) {
				return;
			}
			await game.cardsGotoOrdering(cards);
			const list = [["牌堆顶的牌", cards]];
			let prompt = "观看牌堆顶的两张牌";
			const hs = player.getCards("h");
			if (hs.length) {
				list.push(["你的手牌", hs]);
				prompt = "用任意张手牌交换牌堆顶的等量牌";
			}
			const result = await player
				.chooseToMove({
					prompt: prompt,
					forced: true,
					filterMove: (from, to) => {
						return typeof to !== "number";
					},
					list: list,
					num: 2,
				})
				.forResult();
			event.forceDie = true;
			if (result?.moved?.[1]?.length) {
				const lose = result.moved[0].slice();
				const gain = result.moved[1].slice().filter(i => !get.owner(i));
				if (lose.some(i => get.owner(i))) {
					await player.lose(
						lose.filter(i => get.owner(i)),
						ui.special
					);
				}
				await game.cardsGotoPile(lose.slice().reverse(), "insert");
				game.updateRoundNumber();
				if (gain.length) {
					await player.gain(gain, "draw");
				}
			} else {
				if (result?.moved?.[0]?.length) {
					await game.cardsGotoPile(result.moved[0].slice().reverse(), "insert");
				}
			}
			if (game.countPlayer() < 2) {
				return;
			}
			const result1 = await player
				.chooseTarget({
					prompt: "令一名其他角色观看牌堆顶两张牌并获得其中一张",
					forced: true,
					filterTarget: (card, player, target) => {
						return target !== player;
					},
					ai: target => {
						const player = get.player();
						return get.attitude(player, target);
					},
				})
				.forResult();
			const target = result1.targets[0];
			const cards0 = get.cards(2, true);
			const result2 = await target
				.chooseButton({
					createDialog: ["选择一张牌获得", cards0],
					forced: true,
					ai: button => {
						const card = button.link;
						let val = get.value(card);
						if (!get.tag(card, "damage")) {
							val += 5;
						}
						return val;
					},
				})
				.forResult();
			const card0 = result2?.links?.[0];
			if (!card0) {
				return;
			}
			await target.gain(card0, "draw");
			if (get.tag(card0, "damage")) {
				const cardsx = [];
				while (cardsx.length < 3) {
					const card = get.cardPile(i => get.tag(i, "damage") && !cardsx.includes(i));
					if (card) {
						cardsx.push(card);
					} else {
						break;
					}
				}
				await player.gain(cardsx, "draw");
				if (target.isIn()) {
					const cardsx = target
						.getCards("h")
						.filter(card => !get.is.damageCard(card))
						.randomGets(3);
					if (cardsx?.length) {
						target.addTempSkill(`${event.name}_sha`, { global: "roundEnd" });
						target.addGaintag(cardsx, `${event.name}_sha`);
					}
				}
			} else {
				const cardsx = [];
				while (cardsx.length < 3) {
					const card = get.cardPile(i => !get.tag(i, "damage") && !cardsx.includes(i));
					if (card) {
						cardsx.push(card);
					} else {
						break;
					}
				}
				await player.gain(cardsx, "draw");
				if (target.isIn()) {
					target.addTempSkills("dcsbxinzhan", { global: "roundEnd" });
				}
			}
		},
		check: (event, player) => {
			return game.hasPlayer(current => {
				return current !== player && get.attitude(player, current) > 0;
			});
		},
		subSkill: {
			sha: {
				charlotte: true,
				mod: {
					cardname(card) {
						if (get.itemtype(card) === "card" && card.hasGaintag("dcsbchengce_sha")) {
							return "sha";
						}
					},
					cardnature(card) {
						if (get.itemtype(card) === "card" && card.hasGaintag("dcsbchengce_sha")) {
							return false;
						}
					},
				},
				trigger: { global: "roundEnd" },
				onremove(player, skill) {
					player.removeGaintag("dcsbchengce_sha");
				},
			},
		},
	},
};

export const translate = {
	dc_sb_masu: "新杀谋马谡",
	dc_sb_masu_prefix: "新杀谋",
	dcsbchengce: "呈策",
	dcsbchengce_info: `每轮开始时，你可以观看牌堆顶两张牌并用任意张手牌替换其中等量牌，然后你令一名其他角色观看牌堆顶两张牌并获得其中一张。若其获得的牌为：非伤害牌，你获得三张非伤害牌，其获得${get.poptip("dcsbxinzhan")}直到本轮结束；伤害牌，你获得三张伤害牌，其随机三张非伤害手牌视为【杀】直到本轮结束。`,
	dcsbxinzhan: "心战",
	dcsbxinzhan_info: "每回合各限一次，你每回合首次使用【杀】或普通锦囊牌指定其他角色为唯一目标时，可猜测此牌是否被响应。此牌结算完成后，若你猜对，你观看目标手牌并获得其一张牌；若你没猜对，其视为对你使用一张【决斗】。",
	"#dcsbchengce1": "孟优此来，必怀虎狼之心。",
	"#dcsbchengce2": "目有戾气，言藏金铁，恐为诈降。",
	"#dcsbxinzhan1": "蛮王七纵终归汉，我思一计定乾坤。",
	"#dcsbxinzhan2": "平夷在乎心，其心既羁，其行当效。",
	"#dc_sb_masu:die": "谡万死难辞失地败军之咎！",
};

export const characterTitle = {
	dc_sb_masu: "服心屈兵",
};

export const rank = "ap";

export const rarity = "legend";
