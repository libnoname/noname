import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	yj_zhangyan: {
		sex: "male",
		group: "qun",
		hp: 4,
		skills: ["dcqiaolve", "dchanjie"],
	},
};

export const skill = {
	//张燕
	dcqiaolve: {
		audio: 2,
		trigger: { player: "useCardToPlayered" },
		filter(event, player) {
			if (!event.targets?.length || !event.isFirstTarget) {
				return false;
			}
			return event.targets.some(target => {
				if (target == player || !target.countGainableCards(player, "he")) {
					return false;
				}
				return game.getAllGlobalHistory("useCard", evt => evt.targets.includes(target) && evt.card.name == event.card.name).indexOf(event.getParent()) == 0;
			});
		},
		async cost(event, trigger, player) {
			const targets = trigger.targets.filter(target => {
				if (target == player || !target.countGainableCards(player, "he")) {
					return false;
				}
				return game.getAllGlobalHistory("useCard", evt => evt.targets.includes(target) && evt.card.name == trigger.card.name).indexOf(trigger.getParent()) == 0;
			});
			if (targets.length > 1) {
				event.result = await player
					.chooseTarget(get.prompt2(event.skill), (card, player, target) => {
						const { targets } = get.event();
						return targets?.includes(target);
					})
					.set("targets", targets)
					.set("ai", target => {
						const player = get.player();
						return get.effect(target, { name: "shunshou_copy2" }, player, player);
					})
					.forResult();
			} else {
				event.result = await player
					.chooseBool(get.prompt2(event.skill, targets))
					.set("choice", get.effect(targets[0], { name: "shunshou_copy2" }, player, player) > 0)
					.forResult();
				event.result.targets = targets;
			}
		},
		async content(event, trigger, player) {
			const {
				targets: [target],
			} = event;
			await player.gainPlayerCard(target, "he", true);
		},
	},
	dchanjie: {
		audio: 2,
		trigger: { global: "phaseBegin" },
		filter(event, player) {
			return player != event.player && event.player.hp >= player.hp && player.countCards("hs", { color: "black" });
		},
		direct: true,
		clearTime: true,
		async content(event, trigger, player) {
			const list = get.inpileVCardList(info => {
				if (info[0] == "delay") {
					return false;
				}
				return (
					get.tag({ name: info[2] }, "damage") &&
					player.countCards("hs", card => {
						if (get.color(card) != "black") {
							return false;
						}
						const vcard = get.autoViewAs({ name: info[2], nature: info[3] }, [card]);
						return player.canUse(vcard, trigger.player, false);
					}) > 0
				);
			});
			if (!list.length) {
				return;
			}
			const result = await player
				.chooseButton([get.prompt2(event.name, trigger.player), [list, "vcard"]])
				.set("ai", button => {
					const { player, sourcex: target } = get.event();
					const card = player.getCards("hs", { color: "black" }).maxBy(card => {
						const vcard = get.autoViewAs({ name: button.link[2], nature: button.link[3] }, [card]);
						if (player.canUse(vcard, target, false)) {
							return get.effect_use(target, vcard, player, player);
						}
						return 0;
					});
					if (!card) {
						return 0;
					}
					return get.effect_use(target, card, player, player);
				})
				.set("sourcex", trigger.player)
				.forResult();
			if (!result?.links?.length) {
				return;
			}
			const card = {
				name: result.links[0][2],
				nature: result.links[0][3],
			};
			const prompt = `撼捷：是否将一张黑色手牌当做${get.translation(card)}对${get.translation(trigger.player)}使用？`;
			game.broadcastAll(
				(card, prompt) => {
					lib.skill.dchanjie_backup.viewAs = card;
					lib.skill.dchanjie_backup.prompt = prompt;
				},
				card,
				prompt
			);
			const next = player.chooseToUse();
			next.set("openskilldialog", prompt);
			next.set("norestore", true);
			next.set("addCount", false);
			next.set("onlyTarget", trigger.player);
			next.set("_backupevent", "dchanjie_backup");
			next.set("custom", {
				add: {},
				replace: { window() {} },
			});
			next.set("logSkill", event.name);
			next.backup("dchanjie_backup");
			event.result = await next.forResult();
		},
		subSkill: {
			backup: {
				filterCard(card) {
					return get.itemtype(card) == "card" && get.color(card) == "black";
				},
				position: "hs",
				selectCard: 1,
				check: card => 7 - get.value(card),
				filterTarget(card, player, target) {
					const { onlyTarget } = get.event();
					return target == onlyTarget && lib.filter.targetEnabled.apply(this, arguments);
				},
				async precontent(event) {
					delete event.result.skill;
				},
				log: false,
				popname: true,
			},
		},
	},
	//伍孚
	dchuairen: {
		audio: 2,
		enable: "chooseToUse",
		filter(event, player) {
			return get
				.inpileVCardList(info => {
					return get.type(info[2]) == "basic";
				})
				.some(card => {
					return player.hasCard(cardx => {
						if (get.type(cardx) !== "equip") {
							return false;
						}
						return event.filterCard({ name: card[2], nature: card[3], storage: { dchuairen: true }, cards: [cardx] }, player, event);
					}, "e");
				});
		},
		chooseButton: {
			dialog(event, player) {
				const list = get
					.inpileVCardList(info => {
						return get.type(info[2]) == "basic";
					})
					.filter(card => {
						return player.hasCard(cardx => {
							if (get.type(cardx) !== "equip") {
								return false;
							}
							return event.filterCard({ name: card[2], nature: card[3], storage: { dchuairen: true }, cards: [cardx] }, player, event);
						}, "e");
					});
				return ui.create.dialog("怀刃", [list, "vcard"]);
			},
			filter(button, player) {
				const evt = get.event().getParent();
				return evt.filterCard({ name: button.link[2], nature: button.link[3], storage: { dchuairen: true } }, player, evt);
			},
			check(button) {
				if (get.event().type != "phase") {
					return 1;
				}
				return _status.event.player.getUseValue({ name: button.link[2], nature: button.link[3], storage: { dchuairen: true } });
			},
			backup(links, player) {
				return {
					audio: "dchuairen",
					filterCard: { type: "equip" },
					popname: true,
					check(card) {
						return 6 - get.value(card);
					},
					position: "e",
					viewAs: {
						name: links[0][2],
						nature: links[0][3],
						storage: { dchuairen: true },
					},
					async precontent(event, trigger, player) {
						const cards = event.result.cards,
							card = event.result.card,
							strs = cards.map(i => get.cardDescription(i, player));
						event.getParent().addCount = false;
						if (strs.some(str => str.includes(`【${get.translation(card.name)}】`))) {
							await player.draw(2);
						}
						if (!player.countCards("e", card => !cards.includes(card))) {
							event.getParent().set("oncard", () => {
								_status.event.baseDamage++;
							});
						}
					},
				};
			},
			prompt(links, player) {
				return "###怀刃###将一张装备牌当作" + (get.translation(links[0][3]) || "") + "【" + get.translation(links[0][2]) + "】使用";
			},
		},
		mod: {
			cardUsable(card, player, num) {
				if (card.storage?.dchuairen) {
					return Infinity;
				}
			},
		},
		locked: false,
		hiddenCard(player, name) {
			return lib.inpile.includes(name) && get.type(name) == "basic" && player.countCards("e");
		},
		ai: {
			fireAttack: true,
			respondSha: true,
			skillTagFilter(player, tag, arg) {
				if (arg == "respond" || !player.countCards("e")) {
					return false;
				}
			},
			order(item, player = _status.event.player) {
				if (player && get.event().type == "phase") {
					let max = 0,
						names = get.inpileVCardList(info => {
							return get.type(info[2]) == "basic";
						});
					names = names.map(namex => {
						return { name: namex[2], nature: namex[3], storage: { dchuairen: true } };
					});
					names.forEach(card => {
						if (player.getUseValue(card) > 0) {
							let temp = get.order(card);
							max = temp > max ? temp : max;
						}
					});
					if (max > 0) {
						max *= 0.9;
					}
					return max;
				}
				return 0.5;
			},
			result: {
				player(player) {
					if (get.event().dying) {
						return get.attitude(player, get.event().dying);
					}
					return 1;
				},
			},
		},
		subSkill: {
			backup: {},
		},
	},
	dcchizei: {
		audio: 2,
		trigger: {
			player: "damageBegin3",
		},
		filter(event, player) {
			return event.source?.isIn() && player.canCompare(event.source, true);
		},
		logTarget: "source",
		check(event, player) {
			return get.attitude(player, event.source) < 0;
		},
		async content(event, trigger, player) {
			let num = 0;
			while (true) {
				const next = player.chooseToCompare(trigger.source);
				if (!next.fixedResult) {
					next.fixedResult = {};
				}
				next.fixedResult[player.playerid] = get.cards()[0];
				const result = await next.forResult();
				if (result.bool) {
					if (!player.canCompare(trigger.source, true)) {
						return;
					}
					num++;
					const result2 = await player
						.chooseBool(`是否继续与${get.translation(trigger.source)}拼点？（已赢${num}次）`)
						.set("choice", Math.random() > 0.7)
						.forResult();
					if (!result2.bool) {
						return;
					}
				} else {
					if (num > 0) {
						await player.chooseToDiscard("he", num, true);
					}
					return;
				}
			}
		},
	},
};

export const translate = {
	dchuairen: "怀刃",
	dchuairen_info: "你可以将装备区里的牌当无次数限制的基本牌使用。若此牌：牌面信息包含此基本牌，你摸两张牌；为装备区最后的牌，造成伤害值或回复量+1。",
	dcchizei: "斥贼",
	dcchizei_info: "你受到伤害时，可以用牌堆顶的牌与伤害来源拼点，若你：赢，你可重复此流程；没赢，你弃置X张牌（X为你本次赢的次数）。",
	yj_zhangyan: "新杀张燕",
	yj_zhangyan_prefix: "新杀",
	dcqiaolve: "趫掠",
	dcqiaolve_info: "你使用牌指定首个目标后，若包含了其他角色为目标且其本局游戏第一次成为该牌名的目标，你可以获得其一张牌。",
	dchanjie: "悍捷",
	dchanjie_info: "其他角色的回合开始时，若其体力值不小于你，你可以将一张黑色手牌当一张伤害牌对其使用。",
	"#dcqiaolve1": "冀州千里膏腴，尽是我黑山食邑！",
	"#dcqiaolve2": "小的们，放开手脚，抢他个一干二净！",
	"#dchanjie1": "某家让汝三更死，谁敢留命到五更！",
	"#dchanjie2": "飞燕喋血无数，今日便再饮几条亡魂！",
	"#yj_zhangyan:die": "要杀便杀，休要饶舌！",
};

export const characterTitle = {
	yj_zhangyan: "黑山飞燕",
};

export const rank = "bp";

export const rarity = "epic";
