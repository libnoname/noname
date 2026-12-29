import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	re_guanqiujian: {
		sex: "male",
		group: "wei",
		hp: 4,
		skills: ["rezhengrong", "rehongju"],
		names: "毌丘|俭",
		dieAudios: ["guanqiujian"],
	},
};

export const skill = {
	rezhengrong: {
		trigger: { player: "useCardAfter" },
		audio: "drlt_zhenrong",
		filter(event, player) {
			if (!event.targets) {
				return false;
			}
			if (!event.isPhaseUsing(player)) {
				return false;
			}
			var bool = false;
			for (var i = 0; i < event.targets.length; i++) {
				if (event.targets[i] != player) {
					bool = true;
					break;
				}
			}
			if (!bool) {
				return false;
			}
			return (
				player
					.getAllHistory("useCard", function (evt) {
						if (!evt.isPhaseUsing(player)) {
							return false;
						}
						for (var i = 0; i < evt.targets.length; i++) {
							if (evt.targets[i] != player) {
								return true;
							}
						}
						return false;
					})
					.indexOf(event) %
					2 ==
					1 && game.hasPlayer(target => target != player && target.countCards("he") > 0)
			);
		},
		locked: true,
		async cost(event, trigger, player) {
			event.result = await player
				.chooseTarget(get.prompt(event.skill), true, "将一名其他角色的随机一张牌置于你的武将牌上，称为「荣」", function (card, player, target) {
					return target != player && target.countCards("he") > 0;
				})
				.set("ai", function (target) {
					return (1 - get.attitude(_status.event.player, target)) / target.countCards("he");
				})
				.forResult();
		},
		async content(event, trigger, player) {
			const target = event.targets[0];
			const card = target.getCards("he").randomGet();
			player.addToExpansion(card, target, "give").gaintag.add("rezhengrong");
		},
		marktext: "荣",
		onremove(player, skill) {
			var cards = player.getExpansions(skill);
			if (cards.length) {
				player.loseToDiscardpile(cards);
			}
		},
		intro: {
			content: "expansion",
			markcount: "expansion",
		},
	},
	rehongju: {
		trigger: { player: "phaseZhunbeiBegin" },
		audio: "drlt_hongju",
		forced: true,
		juexingji: true,
		skillAnimation: true,
		animationColor: "thunder",
		derivation: "reqingce",
		filter(event, player) {
			return player.getExpansions("rezhengrong").length >= 3 && game.dead.length > 0;
		},
		async content(event, trigger, player) {
			player.awakenSkill(event.name);
			await player.draw(player.getExpansions("rezhengrong").length);
			if (player.countCards("h") == 0) {
				// no hand cards, skip choose
			} else {
				const dialog = ["请选择要交换的手牌和「荣」，或点「取消」", '<div class="text center">「征荣」牌</div>', player.getExpansions("rezhengrong"), '<div class="text center">手牌区</div>', player.getCards("h")];
				const result = await player
					.chooseButton(dialog)
					.set("filterButton", function (button) {
						var ss = _status.event.player.getExpansions("rezhengrong");
						var hs = _status.event.player.getCards("h");
						var sn = 0;
						var hn = 0;
						var ub = ui.selected.buttons;
						for (var i = 0; i < ub.length; i++) {
							if (ss.includes(ub[i].link)) {
								sn++;
							} else {
								hn++;
							}
						}
						return !((sn >= hs.length && ss.includes(button.link)) || (hn >= ss.length && hs.includes(button.link)));
					})
					.set("selectButton", function () {
						if (ui.selected.buttons.length == 0) {
							return 2;
						}
						var ss = _status.event.player.getExpansions("rezhengrong");
						var hs = _status.event.player.getCards("h");
						var sn = 0;
						var hn = 0;
						var ub = ui.selected.buttons;
						for (var i = 0; i < ub.length; i++) {
							if (ss.includes(ub[i].link)) {
								sn++;
							} else {
								hn++;
							}
						}
						if (sn != hn) {
							return 2 * Math.max(sn, hn);
						} else {
							if (sn == ss.length || hn == hs.length || sn == hs.length || hn == ss.length) {
								return ub.length;
							}
							return [ub.length, ub.length + 1];
						}
					})
					.set("ai", function () {
						return -1;
					})
					.forResult();
				if (result.bool) {
					const gains = [];
					const pushs = [];
					const expansions = player.getExpansions("rezhengrong");
					for (var i = 0; i < result.links.length; i++) {
						const card = result.links[i];
						if (expansions.includes(card)) {
							gains.push(card);
						} else {
							pushs.push(card);
						}
					}
					const addExpansionEvent = player.addToExpansion(pushs, player, "give");
					addExpansionEvent.gaintag.add("rezhengrong");
					await addExpansionEvent;
					await player.gain(gains, "gain2");
				}
			}
			player.addSkills("reqingce");
			await player.loseMaxHp();
		},
		ai: { combo: "rezhengrong" },
	},
	reqingce: {
		enable: "phaseUse",
		audio: "drlt_qingce",
		filter(event, player) {
			return player.getExpansions("rezhengrong").length > 0;
		},
		chooseButton: {
			dialog(event, player) {
				return ui.create.dialog("请选择要移去的「荣」", player.getExpansions("rezhengrong"), "hidden");
			},
			backup(links, player) {
				return {
					card: links[0],
					filterCard() {
						return false;
					},
					selectCard: -1,
					filterTarget(card, player, target) {
						return target.countDiscardableCards(player, "ej") > 0;
					},
					delay: false,
					audio: "drlt_qingce",
					content: lib.skill.reqingce.contentx,
					ai: {
						result: {
							target(player, target) {
								var att = get.attitude(player, target);
								if (
									att > 0 &&
									(target.countCards("j") > 0 ||
										target.countCards("e", function (card) {
											return get.value(card, target) < 0;
										}))
								) {
									return 2;
								}
								if (att < 0 && target.countCards("e") > 0 && !target.hasSkillTag("noe")) {
									return -1;
								}
								return 0;
							},
						},
					},
				};
			},
			prompt(links, player) {
				return "弃置一名角色装备区或判定区内的一张牌";
			},
		},
		async contentx(event, trigger, player) {
			const {
				targets: [target],
			} = event;
			const card = lib.skill.reqingce_backup.card;
			await player.loseToDiscardpile(card);
			if (target.countDiscardableCards(player, "ej") > 0) {
				await player.discardPlayerCard("ej", true, target).forResult();
			}
		},
		ai: {
			combo: "rezhengrong",
			order: 8,
			result: {
				player(player) {
					if (
						game.hasPlayer(function (current) {
							var att = get.attitude(player, current);
							if ((att > 0 && current.countCards("j") > 0) || (att < 0 && current.countCards("e") > 0)) {
								return true;
							}
							return false;
						})
					) {
						return 1;
					}
					return 0;
				},
			},
		},
	},
};

export const translate = {
	re_guanqiujian: "手杀毌丘俭",
	re_guanqiujian_prefix: "手杀",
	rezhengrong: "征荣",
	rehongju: "鸿举",
	reqingce: "清侧",
	reqingce_backup: "清侧",
	rezhengrong_info: "锁定技，当你于出牌阶段使用的指定了其他角色为目标的牌结算完成后，若此牌是你本局游戏内于出牌阶段使用的指定了其他角色为目标的第偶数张牌，则你将一名其他角色的随机一张牌置于你的武将牌上，称为「荣」。",
	rehongju_info: `觉醒技，准备阶段，若你武将牌上「荣」的数量不小于3且有角色死亡，则你摸等同于「荣」数量的牌。然后可以用任意数量的手牌交换等量的「荣」。你减1点体力上限并获得技能${get.poptip("reqingce")}。`,
	reqingce_info: "出牌阶段，你可以将一张「荣」置入弃牌堆，然后弃置场上的一张牌。",
};

export const characterTitle = {
	re_guanqiujian: "镌功铭征荣",
};

export const rank = "ap";

export const rarity = "legend";
