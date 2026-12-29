import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	ol_yangfeng: {
		sex: "male",
		group: "qun",
		hp: 4,
		skills: ["oljiawei", "olqujia"],
	},
};

export const skill = {
	//OL杨奉
	oljiawei: {
		audio: 2,
		enable: "phaseUse",
		usable: 1,
		filterTarget: true,
		async content(event, trigger, player) {
			const num = Math.min(
					player.maxHp,
					player.actionHistory.filter(evt => {
						return evt.isMe && !evt.isSkipped;
					}).length - 1
				),
				target = event.target;
			if (num > 0 && target.countDiscardableCards(player, "he")) {
				await player.discardPlayerCard(target, "he", num, true, "allowChooseAll");
			}
			const cards = get.cards(num + 1);
			await game.cardsGotoOrdering(cards);
			if (!cards?.length) {
				return;
			}
			game.log(player, "亮出了", cards);
			player.$throw(cards);
			await game.delayx(3);
			const damages = cards.filter(card => get.is.damageCard(card)),
				nodamages = cards.filter(card => !get.is.damageCard(card));
			if (damages?.length) {
				await player.gain(damages, "gain2");
			}
			if (nodamages?.length) {
				await target.gain(nodamages, "gain2");
			}
			player.addTempSkill(event.name + "_effect");
		},
		ai: {
			order: 8,
			result: {
				target(player, target) {
					return target.countCards("he");
				},
			},
		},
		subSkill: {
			effect: {
				charlotte: true,
				mark: true,
				intro: { content: "本回合使用牌无距离限制" },
				mod: { targetInRange: () => true },
			},
		},
	},
	olqujia: {
		audio: 2,
		trigger: {
			player: "phaseAfter",
		},
		filter(event, player) {
			if (player.getStat("kill") > 0) {
				return false;
			}
			return true;
		},
		limited: true,
		skillAnimation: true,
		animationColor: "gray",
		async cost(event, trigger, player) {
			const result = await player
				.chooseControl("额外回合", "出杀次数")
				.set("prompt", get.prompt2(event.skill))
				.set(
					"resultx",
					(() => {
						if (
							Math.random() > 0.5
							/*game.hasPlayer(current => {
								if (current.hp > 1 || get.attitude(player, current) >= 0) {
									return false;
								}
								return player.countCards("h", card => get.tag(card, "damage") && player.canUse(card, current));
							})*/
						) {
							return "额外回合";
						}
						return "出杀次数";
					})()
				)
				.set("ai", () => get.event().resultx)
				.forResult();
			event.result = {
				bool: true,
				cost_data: result.control,
			};
		},
		async content(event, trigger, player) {
			player.awakenSkill(event.name);
			if (event.cost_data == "额外回合") {
				const next = player.insertPhase(event.name);
				/*player
					.when({
						player: "phaseEnd",
					})
					.filter(evt => evt == next)
					.step(async (event, trigger, player) => {
						if (player.getStat("kill") > 0) {
							return;
						}
						await player.removeSkills("olqujia");
						const num = Math.min(
							player.maxHp,
							player.actionHistory.filter(evt => {
								return evt.isMe && !evt.isSkipped;
							}).length
						);
						await player.draw(num);
					});*/
			} else {
				const skill = `${event.name}_effect`;
				player.addSkill(skill);
				player.addMark(skill, 1, false);
				const card = get.cardPile(card => card.name == "sha");
				if (card) {
					await player.gain(card, "gain2");
				}
			}
		},
		subSkill: {
			effect: {
				intro: {
					content: "出杀次数+#",
				},
				onremove: true,
				mod: {
					cardUsable(card, player, num) {
						if (card.name == "sha") {
							return num + player.countMark("olqujia_effect");
						}
					},
				},
			},
		},
	},
	old_oljiawei: {
		audio: 2,
		trigger: { global: "phaseEnd" },
		filter(event, player) {
			if (!player.storage.old_oljiawei_targets) {
				return false;
			}
			return player.countCards("h") > 0;
		},
		direct: true,
		async content(event, trigger, player) {
			const next = player.chooseToUse();
			next.set("targets", player.getStorage("old_oljiawei_targets"));
			next.set("openskilldialog", get.prompt2("old_oljiawei"));
			next.set("norestore", true);
			next.set("_backupevent", "old_oljiawei_backup");
			next.set("custom", {
				add: {},
				replace: { window() {} },
			});
			next.backup("old_oljiawei_backup");
			await next;
		},
		group: ["old_oljiawei_check", "old_oljiawei_round"],
		subSkill: {
			round: {
				audio: "old_oljiawei",
				trigger: { global: "damageSource" },
				filter(event, player) {
					return event.getParent(4).name == "old_oljiawei";
				},
				round: 1,
				async cost(event, trigger, player) {
					event.result = await player
						.chooseTarget()
						.set("prompt", `是否令你${player == _status.currentPhase ? `` : `或${get.translation(_status.currentPhase)}`}将手牌摸至手牌上限？（至多摸至5）`)
						.set("filterTarget", function (_, player, target) {
							return [_status.currentPhase, player].includes(target);
						})
						.set("ai", function (target) {
							if (target.countCards("h") == 5 || target.countCards("h") == target.getHandcardLimit()) {
								return 0;
							}
							if (target.hasSkillTag("nogain")) {
								return 0;
							}
							return get.attitude(get.player(), target);
						})
						.forResult();
				},
				async content(event, trigger, player) {
					const {
						targets: [target],
					} = event;
					await target.drawTo(Math.min(5, target.getHandcardLimit()));
				},
			},
			targets: {
				charlotte: true,
				onremove: true,
			},
			check: {
				trigger: {
					global: "shaMiss",
				},
				silent: true,
				async content(event, trigger, player) {
					player.addTempSkill("old_oljiawei_targets");
					player.markAuto("old_oljiawei_targets", [trigger.target]);
				},
			},
			backup: {
				audio: "old_oljiawei",
				filterCard(card) {
					return get.itemtype(card) == "card";
				},
				position: "hs",
				selectCard: [1, Infinity],
				viewAs: {
					name: "juedou",
				},
				filterTarget(card, player, target) {
					return _status.event.targets && _status.event.targets.includes(target) && lib.filter.filterTarget.apply(this, arguments);
				},
				prompt: "将任意张手牌当决斗使用",
				check(card) {
					return 7 - get.value(card);
				},
				allowChooseAll: true,
			},
		},
	},
};

export const translate = {
	ol_yangfeng: "OL杨奉",
	ol_yangfeng_prefix: "OL",
	oljiawei: "假威",
	oljiawei_info: "出牌阶段限一次，你可以选择一名角色，弃置其X张牌，然后亮出牌堆顶X+1张牌，你获得其中的伤害牌并令其获得其中的非伤害牌。若如此做，本回合你使用牌无距离限制（X为你执行过的回合数且至多为你的体力上限）。",
	olqujia: "驱驾",
	olqujia_info: "限定技，回合结束后，若你本回合未杀死角色，你选择一项：1.执行一个额外回合；2.令你本局游戏使用【杀】的次数+1并获得一张【杀】。",
	old_oljiawei: "假威",
	old_oljiawei_info: "【杀】被抵消的回合结束时，你可将任意张手牌当【决斗】对本回合抵消过【杀】的一名角色使用。每轮限一次，若此【决斗】造成伤害，你可令你或当前回合角色将手牌摸至手牌上限（至多摸至五张）。",
	"#oljiawei1": "甲胃在身，恕不能施以全礼。",
	"#oljiawei2": "往日披巾作盗，今朝簪缨为官。",
	"#olqujia1": "韩暹！你若畏死，某便独享这护驾之功！",
	"#olqujia2": "驱驾千里，终得拨云见日，玉辂东归。",
	"#ol_yangfeng:die": "刘使君，我乃陛下亲随呀！",
};

export const rank = "b";

export const rarity = "rare";
