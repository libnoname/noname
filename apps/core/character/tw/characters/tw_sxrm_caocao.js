import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	tw_sxrm_caocao: {
		sex: "male",
		group: "wei",
		hp: 3,
		skills: ["twkuxin", "twsigu", "twkuimu"],
		dieAudios: ["sxrm_caocao"],
	},
};

export const skill = {
	//tw疑曹操 好想玩袁神 ☁袁神
	twkuxin: {
		audio: "sxrmkuxin",
		trigger: { player: "damageEnd" },
		filter(event, player) {
			return game.hasPlayer(current => current !== player && current.countCards("h") > 0);
		},
		check(event, player) {
			if (player.isTurnedOver()) return true;
			if (
				game.countPlayer(current => {
					if (current === player) return 0;
					if (get.attitude(player, current) > 0) return current.countCards("h") >= 4;
					return current.countCards("h");
				}) <
				4 / (1 + player.getHp())
			)
				return false;
			return true;
		},
		logTarget(event, player) {
			return game.filterPlayer(current => current !== player).sortBySeat(_status.currentPhase);
		},
		async content(event, trigger, player) {
			const { targets } = event;
			const list = [];
			for (const target of targets) {
				if (!target.countCards("h")) continue;
				const result2 = await target
					.chooseCard("枯心：展示任意张手牌", "h", [1, Infinity], true, "allowChooseAll")
					.set("targetx", player)
					.set("ai", card => {
						const { player: player2, targetx } = get.event();
						const att = get.attitude(player2, targetx);
						const val = get.value(card);
						if (get.suit(card, false) === "heart") return att * 10086 - val;
						if (att < 0) return -val;
						if (att > 0) return get.value(card, targetx) - val;
						return val;
					})
					.forResult();
				if (!result2?.cards?.length) continue;
				list.push([result2.cards, target]);
				await target.showCards(result2.cards);
				await game.delay();
			}
			let result;
			let gains = [];
			let link;
			if (list.length) {
				result = await player
					.chooseButtonTarget({
						createDialog: [
							"枯心：请选择一项执行",
							[
								list.flatMap(([cards2, target]) => cards2.map(card => [card, target])),
								(item, type, position, noclick, node) => {
									node = ui.create.buttonPresets.card(item[0], type, position, noclick);
									game.createButtonCardsetion(item[1].getName(true), node);
									return node;
								},
							],
							[["获得所有角色的展示牌", "获得一名角色的未展示牌"].map((item, i) => [i, item]), "tdnodes"],
							[
								dialog => {
									dialog.css({ top: get.is.phoneLayout() ? "20%" : "40%" });
									dialog.buttons.forEach(button => {
										if (typeof button.link === "number") {
											button.style.setProperty("width", "200px", "important");
											button.style.setProperty("text-align", "left", "important");
										} else {
											button.style.setProperty("opacity", "1", "important");
										}
									});
									dialog.buttons = dialog.buttons.filter(button => typeof button.link === "number");
								},
								"handle",
							],
						],
						forced: true,
						filterTarget: lib.filter.notMe,
						selectTarget() {
							if (ui.selected.buttons.length) {
								const { link: link2 } = ui.selected.buttons[0];
								if (link2 === 1) return 1;
								return 0;
							}
							return 0;
						},
						filterOk() {
							if (ui.selected.buttons.length) {
								const { link: link2 } = ui.selected.buttons[0];
								if (link2 === 1) return ui.selected.targets.length === 1;
								return link2 === 0;
							}
							return false;
						},
						list,
						ai1(button) {
							const player2 = get.player();
							const cards2 =
								get
									.event()
									.list?.map(i => i[0])
									.flat() || [];
							const { num } = get.event().getTrigger();
							const { link: link2 } = button;
							if (typeof link2 !== "number") return 0;
							if (link2 === 1) {
								if (player2.isTurnedOver() && cards2.some(card => get.suit(card, false) === "heart")) return 2;
								if (cards2.length <= num * 2 && game.hasPlayer(current => current !== player2 && current.countCards("h", cardx => !cards2?.includes(cardx)) > cards2.length && get.attitude(player2, current) < 0)) return 2;
							}
							if (link2 === 0 && cards2.some(card => get.suit(card, false) === "heart")) return 1;
							return 1;
						},
						ai2(target) {
							if (ui.selected.buttons[0].link === 0) return 1;
							const player2 = get.player();
							const cards2 =
								get
									.event()
									.list?.map(i => i[0])
									.flat() || [];
							return -get.attitude(player2, target) * target.countCards("h", cardx => !cards2?.includes(cardx));
						},
					})
					.forResult();
				if (!result?.links?.length) return;
				[link] = result.links;
				if (link === 0) {
					game.log(player, "选择了", "#g【枯心】", "的", "#y选项一");
					gains = list.flatMap(([cards2, target]) => cards2.filter(card => lib.filter.canBeGained(card, player, target)));
				} else if (link === 1 && result?.targets?.length) {
					game.log(player, "选择了", "#g【枯心】", "的", "#y选项二");
					const [target] = result.targets;
					player.line(target);
					gains = target.getCards("h", card => !list.flatMap(i => i[0]).includes(card) && lib.filter.canBeGained(card, player, target));
				}
			} else if (game.hasPlayer(target => target !== player)) {
				const targets2 = game.filterPlayer(target => target !== player);
				result =
					targets2.length === 1
						? { bool: true, targets: targets2 }
						: await player
								.chooseTarget("枯心：选择一名其他角色获得其未展示的手牌", true, lib.filter.notMe)
								.set("ai", target => {
									const player2 = get.player();
									return -get.attitude(player2, target) * target.countCards("h");
								})
								.forResult();
				if (result?.targets?.length) {
					game.log(player, "选择了", "#g【枯心】", "的", "#y选项二");
					const [target] = result.targets;
					player.line(target);
					gains = target.getCards("h", card => lib.filter.canBeGained(card, player, target));
				}
			}
			if (gains.length) {
				if (link == 0) {
					for (const [cards, target] of list) {
						const cardsx = cards.filter(card => lib.filter.canBeGained(card, player, target));
						if (cardsx.length) {
							target.$give(cardsx, player);
						}
					}
				} else {
					const [target] = result.targets;
					target.$giveAuto(gains, player);
				}
				await player.gain(gains);
				await player.showCards(gains);
			}
			if (!gains.some(card => get.suit(card, false) === "heart")) {
				if (gains.length) await player.discard(gains);
			}
		},
		ai: {
			maixie: true,
			maixie_hp: true,
			threaten(player, target) {
				if (target.getHp() === 1) return 2.5;
				return 0.5;
			},
			effect: {
				target(card, player, target) {
					if (!target._dekuxin_eff && get.tag(card, "damage") && target.getHp() > (player.hasSkillTag("damageBonus", true, { card, target }) ? 2 : 1)) {
						if (player.hasSkillTag("jueqing", false, target)) return [1, -2];
						target._dekuxin_eff = true;
						let gain = game.countPlayer(current => {
							if (target === current) return 0;
							if (get.attitude(target, current) > 0) return 0;
							if (current.hasCard(cardx => lib.filter.canBeGained(cardx, target, current, "twkuxin"), "h")) return 0.9;
							return 0;
						});
						delete target._dekuxin_eff;
						return [1, Math.max(0, gain)];
					}
				},
			},
		},
	},
	twsigu: {
		audio: "sxrmsigu",
		enable: "phaseUse",
		filter(event, player) {
			return game.hasPlayer(current => player !== current);
		},
		usable: 1,
		filterTarget: lib.filter.notMe,
		async content(event, trigger, player) {
			const target = event.targets[0];
			const result = await target
				.judge(card => {
					if ([4, 5, 6, 8].includes(get.number(card))) {
						return 2;
					}
					if ([9, 12].includes(get.number(card))) {
						return 1;
					}
					return -1;
				})
				.forResult();
			if (!result?.number || result.number < 1 || result.number > 13) {
				return;
			}
			const name = get.info(event.name).pasts[result.number - 1];
			const skill = get.info(event.name).derivation[result.number - 1];
			const mark = `twsigu_${player.playerid}`;
			if (name && skill) {
				game.broadcastAll((player, name) => player.tempname.add(name), target, "tw_sxrm_caocao");
				await target.addAdditionalSkills(mark, [skill], true);
				target.addTip(mark, `似故 ${get.translation(skill)}`);
				target.setAvatar(target.name, name);
			} else {
				player.chat("孩子你是谁？");
			}
			await target.damage();
			await target.damage();
			if (name && skill) {
				if (Array.isArray(target.tempname)) {
					game.broadcastAll((player, name) => player.tempname.remove(name), target, "tw_sxrm_caocao");
				}
				target.removeAdditionalSkills(mark);
				target.removeTip(mark);
				target.setAvatar(target.name, target.name);
			}
		},
		ai: {
			order(item, player) {
				return get.order({ name: "sha" }) - 0.1;
			},
			result: {
				target(player, target) {
					const eff = get.damageEffect(target, player, player);
					const att = get.attitude(player, target);
					if (eff <= 0) {
						const numbers = [4, 5, 6, 8, 9, 12];
						if (att > 0 && player.hasSkillTag("rejudge") && target.getHp() + target.hujia >= 5 && eff >= -2 && player.hasCards("he", card => numbers.includes(get.number(card)))) return 0.1;
						if (eff === 0 && att < 0) return -0.1;
						return 0;
					}
					return (-eff * get.threaten(target)) / Math.sqrt(target.getHp() + target.hujia + 1) / Math.sqrt(target.countCards("h") + 1);
				},
			},
			tag: {
				damage: 1,
			},
		},
		pasts: ["chengong", "re_xiahoudun", "re_simayi", "re_guojia", "ol_xunyu", "sb_caopi", "jushou", "re_caochong", "re_xunyou", "yangxiu", "chengyu", "xizhicai", "shen_guanyu"],
		derivation: ["zhichi", "reganglie", "refankui", "new_reyiji", "oljieming", "fangzhu", "shibei", "rechengxiang", "zhiyu", "jilei", "benyu", "chouce", "new_wuhun"],
	},
	zhichi_sxrm_caocao: { audio: 1 },
	reganglie_sxrm_caocao: { audio: 1 },
	refankui_sxrm_caocao: { audio: 1 },
	reyiji_sxrm_caocao: { audio: 1 },
	oljieming_sxrm_caocao: { audio: 1 },
	fangzhu_sxrm_caocao: { audio: 1 },
	shibei_sxrm_caocao: { audio: 1 },
	rechengxiang_sxrm_caocao: { audio: 1 },
	zhiyu_sxrm_caocao: { audio: 1 },
	jilei_sxrm_caocao: { audio: 1 },
	benyu_sxrm_caocao: { audio: 1 },
	chouce_sxrm_caocao: { audio: 1 },
	wuhun_sxrm_caocao: { audio: 1 },
	twkuimu: {
		audio: 2,
		trigger: { global: "judge" },
		filter(event, player) {
			return event.player.hasCards("h");
		},
		round: 1,
		prompt2(event, player) {
			return `观看${get.translation(event.player)}所有手牌并选择一张代替之。若花色不为${get.translation(get.suit(event.player.judging[0]))}，你受到其造成的1点伤害`;
		},
		check(event, player) {
			const target = event.player;
			const cards = event.player.getCards("h");
			const judging = target.judging[0];
			const attitude = get.attitude(player, target);
			const better = cards.some(card => {
				const diff = event.judge(card) - event.judge(judging);
				if (attitude > 0) {
					return diff > 0;
				}
				if (attitude < 0) {
					return diff < 0;
				}
				return false;
			});
			return better;
		},
		async content(event, trigger, player) {
			const target = trigger.player;
			const judging = target.judging[0];
			if (!target.hasCards("h")) {
				return;
			}
			const result = await player
				.chooseCardButton(target.getCards("h"), 1, `窥目：选择${get.translation(target)}的一张手牌代替判定牌，若花色不为${get.translation(get.suit(judging))}，则你受到其造成的1点伤害`, true)
				.set("forced", true)
				.set("ai", button => {
					const card = button.link;
					const trigger2 = get.event().getTrigger();
					const judging = trigger2.player.judging[0];
					const result2 = trigger2.judge(card) - trigger2.judge(judging);
					const attitude = get.attitude(get.player(), trigger2.player);
					const val = get.value(card) / 4;
					if (attitude === 0 || result2 === 0) return 0;
					if (attitude > 0) return result2 - val;
					return -result2 - val;
				})
				.forResult();
			if (result?.links?.length) {
				game.broadcastAll(
					(card, player) => {
						const node = player.$throwordered(card.copy(), true);
						node.classList.add("thrownhighlight");
						ui.arena.classList.add("thrownhighlight");
					},
					result.links[0],
					player
				);
				if (target.judging[0].clone) {
					target.judging[0].clone.classList.remove("thrownhighlight");
					game.broadcast(card => {
						if (card.clone) {
							card.clone.classList.remove("thrownhighlight");
						}
					}, target.judging[0]);
					game.addVideo("deletenode", player, get.cardsInfo([target.judging[0].clone]));
				}
				await game.cardsDiscard(target.judging[0]);
				await target.lose(result.links).set("noOdering", true);
				trigger.player.judging[0] = result.links[0];
				trigger.orderingCards.addArray(result.links);
				game.log(trigger.player, "的判定牌改为", result.links[0]);
				await game.delay(2);
				if (get.suit(result.links[0]) != get.suit(judging)) {
					await player.damage(target);
				}
			}
		},
		ai: {
			rejudge: true,
			threaten: 1.5,
			tag: { rejudge: 1 },
		},
	},
};

export const translate = {
	tw_sxrm_caocao: "TW疑曹操",
	tw_sxrm_caocao_prefix: "TW|疑",
	twkuxin: "枯心",
	twkuxin_info: "你受到伤害后，可以令所有其他角色依次选择展示任意张手牌，然后你获得所有角色展示的牌或一名角色未展示的手牌并展示之，若你未以此法获得♥牌，你弃置这些牌。",
	twsigu: "似故",
	twsigu_info: `出牌阶段限一次，你可令一名其他角色进行判定，令其获得${["zhichi", "reganglie", "refankui", "new_reyiji", "oljieming", "fangzhu", "shibei", "rechengxiang", "zhiyu", "jilei", "benyu", "chouce", "new_wuhun"].map(skill => get.poptip(skill)).join("")}中的第X个技能（X为判定点数）。若如此做，你对其造成两次1点伤害，然后其失去以此法获得的技能。`,
	twkuimu: "窥目",
	twkuimu_info: "每轮限一次，当一名角色的判定牌生效前，你可观看其所有手牌并选择一张代替之。若花色不同，你受到其造成的1点伤害。",
	"#twkuimu1": "孤以一目穷极九州，更何须它哉！",
	"#twkuimu2": "世人皆曰天意浩渺，于孤不过一目可窥。",
};

export const characterTitle = {
	tw_sxrm_caocao: "一目窥九州",
};
