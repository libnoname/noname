import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	ns_sunjian: {
		sex: "male",
		group: "wu",
		hp: 4,
		skills: ["nswulie", "nshunyou", "nscangxi"],
	},
};

export const skill = {
	nscangxi: {
		global: "nscangxi2",
		locked: false,
		zhuSkill: true,
		init(player) {
			player.storage.nscangxi = 0;
		},
		intro: {
			content: "手牌上限+#",
		},
		mod: {
			maxHandcard(player, num) {
				return num + player.storage.nscangxi;
			},
		},
	},
	nscangxi2: {
		trigger: { player: "phaseDiscardEnd" },
		sourceSkill: "nscangxi",
		filter(event, player) {
			if (!event.cards || event.cards.length <= 1) {
				return false;
			}
			if (player.group != "wu") {
				return false;
			}
			return game.hasPlayer(function (target) {
				return player != target && target.hasZhuSkill("nscangxi", player);
			});
		},
		direct: true,
		async content(event, trigger, player) {
			const list = game
				.filterPlayer(current => {
					return current != player && current.hasZhuSkill("nscangxi", player);
				})
				.sortBySeat();

			while (list.length) {
				const current = list.shift();
				let result = await player
					.chooseBool(get.prompt("nscangxi", current))
					.set("choice", get.attitude(player, current) > 0)
					.forResult();

				if (!result.bool) {
					continue;
				}

				player.logSkill("nscangxi", current);
				result = await player
					.judge(card => {
						return get.event().att * (get.color(card) == "black" ? 1 : 0);
					})
					.set("att", get.sgnAttitude(player, current))
					.forResult();

				if (result.color != "black") {
					continue;
				}

				const name = get.translation(current.name);
				let att = 0;
				if (current.needsToDiscard()) {
					att = 1;
				}

				result = await player
					.chooseControlList(["令" + name + "摸一张牌展示", "令" + name + "手牌上永久+1", "弃置一张牌并令" + name + "获得一张本回合进入弃牌堆的牌"], () => {
						return _status.event.att;
					})
					.set("att", att)
					.forResult();

				if (result.index == 0) {
					await current.draw("visible");
					continue;
				}

				if (result.index == 1) {
					if (typeof current.storage.nscangxi != "number") {
						current.storage.nscangxi = 0;
					}
					current.storage.nscangxi++;
					current.syncStorage("nscangxi");
					current.markSkill("nscangxi");
					continue;
				}

				if (result.index == 2) {
					result = await player.chooseToDiscard(true, "he").forResult();
					if (!result.bool) {
						continue;
					}

					const discarded = _status.discarded;
					if (!discarded.length) {
						continue;
					}

					result = await current
						.chooseCardButton("选择一张获得之", discarded, true)
						.set("ai", button => {
							return get.value(button.link);
						})
						.forResult();

					if (result.bool && result.links && result.links.length) {
						await current.gain(result.links, "gain2");
					}
				}
			}
		},
	},
	nswulie: {
		trigger: { player: "phaseBegin" },
		limited: true,
		skillAnimation: true,
		animationColor: "metal",
		filter(event, player) {
			return ui.discardPile.childElementCount > 0;
		},
		async content(event, trigger, player) {
			let result;

			// step 0
			player.awakenSkill(event.name);
			await player.loseMaxHp();

			// step 1
			result = await player.chooseCardButton(Array.from(ui.discardPile.childNodes), "将至多三张任意顺置于牌堆顶（先选择的在上）", true, [1, 3]).forResult();

			// step 2
			if (result.bool) {
				const cards = result.links?.toReversed();
				for (const card of cards) {
					ui.cardPile.insertBefore(card, ui.cardPile.firstChild);
				}
				player.addTempSkill("nswulie_end");
			}
		},
		subSkill: {
			end: {
				trigger: { player: "phaseEnd" },
				filter(event, player) {
					return ui.discardPile.childElementCount > 0;
				},
				async content(event, trigger, player) {
					let result;

					// step 0
					await player.loseMaxHp();

					// step 1
					const choices = Array.from(ui.discardPile.childNodes);
					result = await player.chooseCardButton(choices, "将至多三张任意顺置于牌堆顶（先选择的在上）", true, [1, 3]).forResult();

					// step 2
					if (result.bool) {
						const cards = result.links.slice(0);
						for (const card of cards.reverse()) {
							ui.cardPile.insertBefore(card, ui.cardPile.firstChild);
						}
					}
				},
			},
		},
	},
	nshunyou: {
		enable: "phaseUse",
		usable: 1,
		filterCard: { type: "basic" },
		filter(event, player) {
			return player.countCards("h", { type: "basic" });
		},
		async content(event, trigger, player) {
			let result;
			let equip = null;
			let trick = null;

			for (const card of ui.discardPile.childNodes) {
				const type = get.type(card, "trick");
				if (type == "trick") {
					trick = card;
				} else if (type == "equip") {
					equip = card;
				}
				if (trick && equip) {
					break;
				}
			}

			const list = [];
			if (trick) {
				list.push(trick);
			}
			if (equip) {
				list.push(equip);
			}

			if (!list.length) {
				await player.draw(Math.min(3, 1 + player.maxHp - player.hp));
				return;
			}

			await player.gain(list, "gain2");
			event.equip = equip;

			if (!(event.equip && get.owner(event.equip) == player)) {
				return;
			}

			result = await player
				.chooseTarget("是否将" + get.translation(event.equip) + "装备给一其角色？", (card, player, target) => {
					return target != player;
				})
				.set("ai", target => {
					const att = get.attitude(_status.event.player, target);
					if (att > 1) {
						if (!target.getEquip(_status.event.subtype)) {
							return att;
						}
					}
					return 0;
				})
				.set("subtype", get.subtype(event.equip))
				.forResult();

			if (!result.bool) {
				return;
			}

			const target = result.targets[0];
			player.line(result.targets, "green");
			player.$give(event.equip, target);
			await player.lose(event.equip, ui.special);
			await game.delay(0.5);
			await target.equip(event.equip);
			await game.delay();
		},
		check(card) {
			return 7 - get.value(card);
		},
		ai: {
			order: 7,
			result: {
				player: 1,
			},
		},
	},
};

export const translate = {
	ns_sunjian: "孙坚",
	nshunyou: "魂佑",
	nshunyou_info: "出牌阶段限一次，你可以弃置一张基本牌，获得弃牌堆底的一张装备牌和一张锦囊牌，然后你可以将那张装备牌装备给一名角色（允许替换）。如果弃牌堆没有装备以及锦囊牌，则改为摸X张牌，X为你已损失的体力值+1（至多三张）。",
	nswulie: "武烈",
	nswulie_info: "限定技，准备阶段，你可以失去1点体力上限，从弃牌堆选择最多三张牌以任意顺序放置于牌堆顶。若如此做，此回合的结束阶段，你可以重复此操作。",
	nscangxi: "藏玺",
	nscangxi2: "藏玺",
	nscangxi_info: "主公技，其他吴势力角色的弃牌阶段结束时，若其弃置了至少两张牌，则可以选择判定，若是黑色，则其选择一项，1，令主公摸一张并且展示；2，主公手牌上限永久加一；3，额外弃置一张牌，令主公获得本回合进入弃牌堆的一张牌。",
};

export const characterTitle = {
	ns_sunjian: "#b兔子两只2",
};

export const rank = "b";

export const rarity = "rare";
