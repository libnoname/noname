import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	ol_guanhai: {
		sex: "male",
		group: "qun",
		hp: 4,
		skills: ["olxiewei", "olyouque"],
	},
};

export const skill = {
	//OL管亥
	olxiewei: {
		audio: 2,
		enable: ["chooseToUse"],
		hiddenCard(player, name) {
			if (["sha", "shan"].includes(name) && player.countCards("h") > 1) {
				return true;
			}
		},
		filter(event, player) {
			if (event.responded || event.olxiewei) {
				return false;
			}
			return player.countCards("h") > 1 && ["sha", "shan"].some(name => event.filterCard({ name: name, isCard: true }, player, event));
		},
		chooseButton: {
			dialog(event, player) {
				const list = [
					["基本", "", "sha"],
					["基本", "", "shan"],
				];
				const dialog = ui.create.dialog("卸尾", [list, "vcard"], "hidden");
				dialog.direct = true;
				return dialog;
			},
			filter(button, player) {
				return get.event().getParent().filterCard({ name: button.link[2] }, player, get.event().getParent());
			},
			backup(links, player) {
				return {
					audio: "olxiewei",
					selectCard: 2,
					filterCard: true,
					viewAs: {
						name: links[0][2],
						isCard: true,
						suit: "none",
						number: null,
					},
					position: "h",
					ignoreMod: true,
					check(card) {
						return 6 - get.value(card);
					},
					log: false,
					async precontent(event, trigger, player) {
						const skill = "olxiewei",
							cards = event.result.cards;
						player.logSkill(skill);
						if (cards.length < 2) {
							var evt = event.getParent();
							evt.set(skill, true);
							evt.result.cancel = true;
							return;
						}
						await player.addToExpansion(cards, player, "give").gaintag.add(skill);
						event.result.card = {
							name: event.result.card.name,
							isCard: true,
						};
						event.result.cards = [];
					},
				};
			},
			prompt(links, player) {
				return "将两张手牌置于武将牌上，然后视为使用" + get.translation(links[0][2]);
			},
		},
		marktext: "饵",
		intro: {
			name: "卸尾（饵）",
			markcount: "expansion",
			content: "expansion",
		},
		ai: {
			respondSha: true,
			respondShan: true,
			skillTagFilter(player, tag, arg) {
				if (arg == "respond") return false;
				const name = tag == "respondSha" ? "sha" : "shan";
				return get.info("olxiewei").hiddenCard(player, name);
			},
			order(item, player) {
				player ??= get.player();
				return get.order({ name: "sha" }, player) - 0.1;
			},
			result: {
				player: 1,
			},
		},
	},
	olyouque: {
		audio: 2,
		enable: "phaseUse",
		filter(event, player) {
			return player.getExpansions("olxiewei").length && game.hasPlayer(target => player.canCompare(target));
		},
		delay: false,
		lose: false,
		discard: false,
		async precontent(event, trigger, player) {
			const cards = player.getExpansions("olxiewei");
			const result = await player
				.chooseButtonTarget({
					createDialog: [`###诱阙###${get.skillInfoTranslation("olyouque", null, false)}`, cards],
					cards: cards,
					filterButton(button) {
						return !get.event().cards.some(card => get.number(card) < get.number(button.link));
					},
					filterTarget(card, player, target) {
						return player.canCompare(target, true);
					},
					ai2(target) {
						return -get.attitude(get.player(), target) * target.countCards("h");
					},
				})
				.forResult();
			if (result?.bool && result.links?.length && result.targets?.length) {
				event.result.targets = result.targets;
				event.result.cards = result.links;
			} else {
				event.getParent().goto(0);
				if (player != game.me && !player.isOnline()) {
					event.getParent()._aiexclude.add("olyouque");
				}
			}
		},
		async content(event, trigger, player) {
			const card = event.cards[0],
				target = event.targets[0];
			if (!player.canCompare(target, true)) {
				return;
			}
			player.addTempSkill(event.name + "_effect");
			let next = player.chooseToCompare(target);
			//next.small = true;
			if (!next.fixedResult) {
				next.fixedResult = {};
			}
			next.fixedResult[player.playerid] = card;
			const resultx = await next.forResult();
			for (const targetx of [player, target]) {
				if (resultx.winner != targetx) {
					const card = targetx == player ? resultx.player : resultx.target,
						num = get.number(card),
						winner = resultx.winner;
					await targetx.modedDiscard(targetx.getCards("h", cardx => get.number(cardx, player) > num));
					if (winner && targetx.canUse({ name: "sha", isCard: true }, winner, false, false)) {
						const sha = get.autoViewAs({ name: "sha", isCard: true, storage: { olyouque: true } });
						await targetx.useCard(sha, winner, false);
					}
				}
			}
		},
		ai: {
			combo: "olxiewei",
			order: 7,
			result: {
				player: 1,
			},
		},
		subSkill: {
			effect: {
				audio: "olyouque",
				trigger: { global: "damageSource" },
				filter(event, player) {
					return event.card?.storage?.olyouque;
				},
				forced: true,
				async content(event, trigger, player) {
					await player.draw(2);
					if (!player.getExpansions("olxiewei").some(card => get.suit(card) == "spade")) {
						player.tempBanSkill("olyouque", ["phaseChange", "phaseUseAfter"]);
					}
				},
			},
		},
	},
};

export const translate = {
	ol_guanhai: "OL管亥",
	ol_guanhai_prefix: "OL",
	olxiewei: "卸尾",
	olxiewei_info: "你可以将两张手牌置于武将牌上，称为「饵」，视为使用一张【杀】或【闪】。",
	olyouque: "诱阙",
	olyouque_info: "出牌阶段，你可以用点数最小的「饵」拼点。没赢的角色弃置点数大于其拼点牌的所有手牌，视为对赢的角色使用一张【杀】。此【杀】造成伤害后，你摸两张牌，若「饵」的花色没有黑桃，此技能本阶段失效。",
	"#olxiewei1": "嘿嘿，卖个破绽且容我！",
	"#olxiewei2": "哼，添点心眼吧你们！",
	"#olyouque1": "哼哼，中计了他，中计了他！",
	"#olyouque2": "诶诶，站位疏些弟兄们，叫里面人掉以轻心！",
	"#ol_guanhai:die": "刘备，哪里来的？",
};

export const characterTitle = {
	ol_guanhai: "缴尾伺飞虫",
};

export const rank = "bp";

export const rarity = "rare";
