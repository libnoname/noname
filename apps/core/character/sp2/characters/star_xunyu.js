import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	star_xunyu: {
		sex: "male",
		group: "wei",
		hp: 3,
		skills: ["staranshu", "starkuangzuo"],
		clans: ["颍川荀氏"],
	},
};

export const skill = {
	//荀彧
	staranshu: {
		audio: 2,
		trigger: { global: "roundEnd" },
		filter(event, player) {
			return get.discardPile(card => get.type(card) == "basic");
		},
		prompt2: "将弃牌堆中不同牌名的基本牌各一张置于牌堆顶，然后视为使用一张【五谷丰登】（从你或一名已受伤角色开始结算）",
		async content(event, trigger, player) {
			game.players.forEach(current => current.addTempSkill("staranshu_remove", "roundEnd"));
			const cardx = Array.from(ui.discardPile.childNodes)
				.filter(card => get.type(card) == "basic")
				.randomSort();
			const cards = [];
			for (const card of cardx) {
				if (!cards.some(c => c.name == card.name)) {
					cards.push(card);
				}
			}
			if (!cards.length) return;
			await game.cardsGotoPile(cards, "insert");
			const targets = game.filterPlayer(current => current == player || current.isDamaged());
			let target = player;
			if (targets.length > 1) {
				const result = await player
					.chooseTarget("请选择【五谷丰登】的起点", true, function (card, player, target) {
						return get.event().targets.includes(target);
					})
					.set("targets", targets)
					.set("ai", target => {
						return get.attitude(get.player(), target);
					})
					.forResult();
				if (result?.bool && result.targets?.length) {
					target = result.targets[0];
				}
			}
			player
				.when({ global: "useCardToTargeted" })
				.filter(evt => evt.card?.anshu && evt?.targets?.length == evt.getParent()?.triggeredTargets4?.length)
				.step(async (event, trigger, player) => {
					delete trigger.card.anshu;
					trigger.getParent().targets = trigger.getParent().targets.sortBySeat(target);
					trigger.getParent().triggeredTargets4 = trigger.getParent().triggeredTargets4.sortBySeat(target);
				});
			await player.chooseUseTarget({ name: "wugu", isCard: true, anshu: true }, true);
		},
		group: "staranshu_draw",
		subSkill: {
			draw: {
				audio: "staranshu",
				trigger: { global: "phaseEnd" },
				getIndex(event, player) {
					return game
						.filterPlayer(current => {
							return current.hasHistory("lose", evt => {
								for (var i in evt.gaintag_map) {
									if (evt.gaintag_map[i].includes("staranshu")) {
										return true;
									}
								}
								return false;
							});
						})
						.sortBySeat();
				},
				filter(event, player, name, target) {
					return target.countCards("h") < target.maxHp;
				},
				logTarget(event, player, name, target) {
					return target;
				},
				check(event, player, name, target) {
					return get.attitude(player, target) > 0;
				},
				prompt2: "令其将手牌摸至体力上限（至多摸五张）",
				async content(event, trigger, player) {
					const target = event.targets[0];
					const num = Math.min(5, target.maxHp - target.countCards("h"));
					if (num > 0) {
						await target.draw(num);
					}
				},
			},
			remove: {
				charlotte: true,
				onremove(player) {
					player.removeGaintag("staranshu");
				},
				trigger: { player: "gainAfter" },
				filter(event, player) {
					return event.getParent("staranshu", true) && event.getParent("wugu", true);
				},
				forced: true,
				popup: false,
				async content(event, trigger, player) {
					player.addGaintag(trigger.cards, "staranshu");
				},
			},
		},
	},
	starkuangzuo: {
		audio: 2,
		enable: "phaseUse",
		limited: true,
		skillAnimation: true,
		animationColor: "water",
		filterTarget: true,
		async content(event, trigger, player) {
			player.awakenSkill(event.name);
			const target = event.target;
			const list = ["starchengfeng"];
			if (
				target.isZhu2() &&
				!target.getSkills(null, false, false).filter(skill => {
					var info = get.info(skill);
					if (!info || info.charlotte || !info.zhuSkill || get.skillInfoTranslation(skill, player).length == 0) {
						return false;
					}
					return true;
				}).length
			) {
				list.push("startongyin");
			}
			await target.addSkills(list);
			const targets = game.filterPlayer(current => current != target && current.countCards("he"));
			let targetx;
			if (!targets.length) {
				return;
			} else if (targets.length == 1) {
				targetx = targets[0];
			} else {
				const result = await player
					.chooseTarget(`令另一名角色将牌置于${get.translation(target)}武将牌上`, true, function (card, player, target) {
						return target != get.event().gainer && target.countCards("he");
					})
					.set("gainer", target)
					.set("ai", target => {
						return -get.attitude(get.player(), target) * target.countCards("he");
					})
					.forResult();
				if (result?.targets?.length) {
					targetx = result.targets[0];
				} else {
					return;
				}
			}
			let suits = [];
			for (let card of targetx.getCards("he")) {
				suits.add(get.suit(card));
			}
			const result = await targetx
				.chooseCard("he", true, suits.length)
				.set("complexCard", true)
				.set("filterCard", card => {
					return ui.selected.cards.every(cardx => get.suit(cardx) != get.suit(card));
				})
				.forResult();
			if (result?.cards?.length) {
				const next = target.addToExpansion(result.cards, targetx, "give");
				next.gaintag.add("starchengfeng");
				await next;
			}
		},
		ai: {
			order: 10,
			result: {
				target: 1,
			},
		},
		derivation: ["starchengfeng", "startongyin"],
	},
	starchengfeng: {
		marktext: "匡",
		intro: {
			name: "匡祚",
			markcount: "expansion",
			content: "expansion",
		},
		audio: 2,
		usable: 1,
		enable: "chooseToUse",
		filter(event, player) {
			for (const name of ["shan", "wuxie"]) {
				if (name == "wuxie") {
					let info = event.info_map;
					if (info && player != info.target) {
						continue;
					}
				} else if (!event.respondTo) {
					continue;
				}
				const color = name == "shan" ? "red" : "black";
				if (!event.filterCard(get.autoViewAs({ name: name }, "unsure"), player, event)) {
					continue;
				}
				if (player.getExpansions("starchengfeng").some(card => get.color(card) == color)) {
					return true;
				}
			}
			return false;
		},
		chooseButton: {
			dialog(event, player) {
				return ui.create.dialog("承奉", player.getExpansions("starchengfeng"), "hidden");
			},
			filter(button, player) {
				const card = button.link;
				if (!game.checkMod(card, player, "unchanged", "cardEnabled2", player)) {
					return false;
				}
				const evt = _status.event.getParent();
				const name = get.color(card) == "red" ? "shan" : "wuxie";
				return evt.filterCard(get.autoViewAs({ name: name }, [card]), player, evt);
			},
			check(button) {
				if (_status.event.getParent().type != "phase") {
					return 1;
				}
				var player = _status.event.player;
				return player.getUseValue({
					name: button.link[2],
					nature: button.link[3],
				});
			},
			backup(links, player) {
				return {
					audio: "starchengfeng",
					selectCard: -1,
					position: "x",
					filterCard: card => card == lib.skill.starchengfeng_backup.card,
					viewAs(cards, player) {
						const name = get.color(cards[0]) == "red" ? "shan" : "wuxie";
						return { name: name };
					},
					card: links[0],
				};
			},
			prompt(links, player) {
				return "将一张基本牌当做" + get.translation(links[0][2]) + "使用";
			},
		},
		hiddenCard(player, name) {
			const color = name == "shan" ? "red" : "black";
			if (player.getExpansions("starchengfeng").some(card => get.color(card) == color)) {
				return true;
			}
		},
		ai: {
			respondShan: true,
			skillTagFilter(player, tag) {
				if (player.getExpansions("starchengfeng").some(card => get.color(card) == "red")) {
					return true;
				}
			},
			order: 1,
			result: {
				player(player) {
					if (_status.event.dying) {
						return get.attitude(player, _status.event.dying);
					}
					return 1;
				},
			},
		},
		group: "starchengfeng_use",
		subSkill: {
			backup: {},
			use: {
				audio: "starchengfeng",
				trigger: { player: "useCardAfter" },
				filter(event, player) {
					let colors = [];
					for (let card of player.getExpansions("starchengfeng")) {
						colors.add(get.color(card));
					}
					return event.skill == "starchengfeng_backup" && colors.length < 2;
				},
				prompt2: "将牌堆顶一张牌置入“匡祚”",
				async content(event, trigger, player) {
					player.addToExpansion(get.cards(1), "gain2").gaintag.add("starchengfeng");
				},
			},
		},
	},
	startongyin: {
		trigger: {
			player: "damageEnd",
		},
		filter(event, player) {
			if (!event.source || !event.card) {
				return false;
			}
			if (event.source == player) {
				return false;
			}
			if (event.source.group == player.group) {
				return event.cards?.length;
			}
			return event.source.countCards("he");
		},
		zhuSkill: true,
		logTarget: "source",
		async content(event, trigger, player) {
			let next;
			if (trigger.source.group == player.group) {
				next = player.addToExpansion(trigger.cards, "gain2");
			} else {
				const result = await player.choosePlayerCard(trigger.source, "he", true).forResult();
				next = player.addToExpansion(result.cards, trigger.source, "give");
			}
			next.gaintag.add("starchengfeng");
			await next;
		},
	},
	//马铁
	dczhuiwang: {
		mod: {
			globalFrom(from, to) {
				if (from.hp >= to.hp) {
					return -Infinity;
				}
			},
		},
	},
};

export const translate = {
	dczhuiwang: "追亡",
	dczhuiwang_info: "锁定技，你计算体力值小于等于你的角色的距离视为1。",
	star_xunyu: "星荀彧",
	star_xunyu_prefix: "星",
	staranshu: "安庶",
	staranshu_info: "①每轮结束时，你可将弃牌堆中不同牌名的基本牌各一张置于牌堆顶，然后视为使用一张【五谷丰登】（从你或一名已受伤角色开始结算）；②一名角色的回合结束时，若有角色本回合失去了上轮因〖安庶〗①获得的牌，你可令其将手牌摸至体力上限（至多摸五张）。",
	starkuangzuo: "匡祚",
	starkuangzuo_info: `限定技，出牌阶段，你可以令一名角色A获得${get.poptip("starchengfeng")}（若其为主公且没有主公技，其额外获得${get.poptip("startongyin")}），然后令另一名角色B将每种花色的牌各一张置于A武将牌上，称为“匡祚”。`,
	starchengfeng: "承奉",
	starchengfeng_info: "每回合限一次，你可以将一张红色/黑色“匡祚”牌当作【闪】/【无懈可击】对即将对你生效的牌使用。此牌结算完成后，若你的“匡祚”牌包含颜色数少于2，你可以将牌堆顶一张牌当作“匡祚”置于武将牌上。",
	startongyin: "统荫",
	startongyin_info: "主公技，你受到其他角色使用牌造成的伤害后，若伤害来源与你势力相同/不同，你可以将此牌/其一张牌当作“匡祚”置于武将牌上。",
	"#staranshu1": "与民休养生息，则国可得安泰。",
	"#staranshu2": "春种其粟，秋得其实。",
	"#starkuangzuo1": "吾辈向汉，当矢志不渝，不可坐视神州陆沉。",
	"#starkuangzuo2": "家国兴衰，系于一肩之上，朝纲待重整之时。",
	"#starchengfeng1": "承天子之任，奉天子之统。",
	"#starchengfeng2": "臣簇于君侧，为耳目，为股肱。",
	"#star_xunyu:die": "臣固忠于国，非一家之臣。",
};

export const characterTitle = {
	star_xunyu: "怀忠念治",
};

export const rank = "am";

export const rarity = "epic";
