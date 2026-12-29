import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	//疑
	sxrm_caocao: {
		sex: "male",
		group: "devil",
		hp: 3,
		skills: ["sxrmkuxin", "sxrmsigu"],
		groupInGuozhan: "wei",
	},
};

export const skill = {
	//疑包
	//曹操
	sxrmkuxin: {
		audio: 2,
		trigger: { player: "damageEnd" },
		filter(event, player) {
			return game.hasPlayer(current => {
				return current !== player && current.countCards("h") > 0;
			});
		},
		check(event, player) {
			if (player.isTurnedOver()) {
				return true;
			}
			if (
				game.countPlayer(current => {
					if (current === player) {
						return 0;
					}
					if (get.attitude(player, current) > 0) {
						return current.countCards("h") >= 4;
					}
					return current.countCards("h");
				}) <
				4 / (1 + player.getHp())
			) {
				// 红桃牌很难获得
				return false;
			}
			return true; //跟你爆了 TODO: 一个考虑大局的枯心ai
			/*return (
				game.countPlayer(current => {
					if (current === player) {
						return 0;
					}
					const att = get.attitude(player, current);
					if (att > 0) {
						return -1;
					}
					if (att < 0) {
						return 1;
					}
					return 0.5;
				}) >=
				6 / (1 + player.getHp())
			);*/
		},
		logTarget(event, player) {
			return game.filterPlayer(current => current !== player).sortBySeat(_status.currentPhase);
		},
		async content(event, trigger, player) {
			const { targets } = event,
				list = [];
			for (const target of targets) {
				if (!target.countCards("h")) {
					continue;
				}
				const result = await target
					.chooseCard("枯心：展示任意张手牌", "h", [1, Infinity], true, "allowChooseAll")
					.set("targetx", player)
					.set("ai", card => {
						const { player, targetx } = get.event();
						let att = get.attitude(player, targetx);
						let val = get.value(card);
						if (get.suit(card, false) === "heart") {
							// 优先处理特殊逻辑
							return att * 10086 - val;
						}
						if (att < 0) {
							// 不情愿亮
							val = -val;
						} else if (att > 0) {
							// 队友有增益的可以给
							val = get.value(card, targetx) - val;
						}
						return val;
					})
					.forResult();
				if (!result?.cards?.length) {
					continue;
				}
				list.push([result.cards, target]);
				await target.showCards(result.cards);
				await game.delay();
			}
			let result,
				gains = [],
				link;
			if (list.length) {
				result = await player
					.chooseButtonTarget({
						createDialog: [
							"枯心：请选择一项执行",
							[
								list.flatMap(([cards, target]) => {
									return cards.map(card => [card, target]);
								}),
								(item, type, position, noclick, node) => {
									node = ui.create.buttonPresets.card(item[0], type, position, noclick);
									game.createButtonCardsetion(item[1].getName(true), node);
									return node;
								},
							],
							[
								["获得所有角色的展示牌", "获得一名角色的未展示牌"].map((item, i) => {
									return [i, item];
								}),
								"tdnodes",
							],
							[
								dialog => {
									dialog.css({ top: get.is.phoneLayout() ? "20%" : "40%" });
									dialog.buttons.forEach(button => {
										if (typeof button.link == "number") {
											button.style.setProperty("width", "200px", "important");
											button.style.setProperty("text-align", "left", "important");
										} else {
											button.style.setProperty("opacity", "1", "important");
										}
									});
									dialog.buttons = dialog.buttons.filter(button => typeof button.link == "number");
								},
								"handle",
							],
						],
						forced: true,
						filterTarget: lib.filter.notMe,
						selectTarget() {
							if (ui.selected.buttons.length) {
								const { link } = ui.selected.buttons[0];
								if (link == 1) {
									return 1;
								}
								return 0;
							}
							return 0;
						},
						filterOk() {
							if (ui.selected.buttons.length) {
								const { link } = ui.selected.buttons[0];
								if (link == 1) {
									return ui.selected.targets.length == 1;
								}
								return link == 0;
							}
							return false;
						},
						list,
						ai1(button) {
							const player = get.player();
							const cards =
								get
									.event()
									.list?.map(i => i[0])
									.flat() || [];
							const { num } = get.event().getTrigger();
							const { link } = button;
							if (typeof link !== "number") {
								return 0;
							}
							if (link == 1) {
								if (player.isTurnedOver() && cards.some(card => get.suit(card, false) === "heart")) {
									return 2;
								}
								if (cards.length <= num * 2 && game.hasPlayer(current => current != player && current.countCards("h", cardx => !cards?.includes(cardx)) > cards.length && get.attitude(player, current) < 0)) {
									return 2;
								}
							}
							if (link == 0 && cards.some(card => get.suit(card, false) === "heart")) {
								return 1;
							}
							return 1;
						},
						ai2(target) {
							if (ui.selected.buttons[0].link == 0) {
								return 1;
							}
							const player = get.player();
							const cards =
								get
									.event()
									.list?.map(i => i[0])
									.flat() || [];
							return -get.attitude(player, target) * target.countCards("h", cardx => !cards?.includes(cardx));
						},
					})
					.forResult();
				if (!result?.links?.length) {
					return;
				}
				[link] = result.links;
				if (link == 0) {
					game.log(player, "选择了", "#g【枯心】", "的", "#y选项一");
					gains = list.flatMap(([cards, target]) => {
						return cards.filter(card => lib.filter.canBeGained(card, player, target));
					});
				} else if (link == 1 && result?.targets?.length) {
					game.log(player, "选择了", "#g【枯心】", "的", "#y选项二");
					const [target] = result.targets;
					player.line(target);
					gains = target.getCards("h", card => !list.flatMap(i => i[0]).includes(card) && lib.filter.canBeGained(card, player, target));
				}
			} else if (game.hasPlayer(target => target != player)) {
				const targets = game.filterPlayer(target => target != player);
				result =
					targets.length == 1
						? { bool: true, targets }
						: await player
								.chooseTarget("枯心：选择一名其他角色获得其未展示的手牌", true, lib.filter.notMe)
								.set("ai", target => {
									const player = get.player();
									return -get.attitude(player, target) * target.countCards("h");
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
				if (gains.length) {
					await player.discard(gains);
				}
				await player.turnOver();
			}
		},
		ai: {
			maixie: true,
			maixie_hp: true,
			threaten(player, target) {
				if (target.getHp() == 1) {
					return 2.5;
				}
				return 0.5;
			},
			effect: {
				target(card, player, target) {
					if (
						!target._dekuxin_eff &&
						get.tag(card, "damage") &&
						target.getHp() >
							(player.hasSkillTag("damageBonus", true, {
								card: card,
								target: target,
							})
								? 2
								: 1)
					) {
						if (player.hasSkillTag("jueqing", false, target)) {
							return [1, -2];
						}
						target._dekuxin_eff = true;
						let gain = game.countPlayer(current => {
							if (target == current) {
								return 0;
							}
							if (get.attitude(target, current) > 0) {
								return 0;
							}
							if (current.hasCard(cardx => lib.filter.canBeGained(cardx, target, current, "sxrmkuxin"), "h")) {
								return 0.9;
							}
							return 0;
						});
						if (target.isTurnedOver()) {
							gain += 2.3;
						} else {
							gain -= 2.3;
						}
						delete target._dekuxin_eff;
						return [1, Math.max(0, gain)];
					}
				},
			},
		},
	},
	sxrmsigu: {
		audio: 2,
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
			if (!result?.number) {
				return;
			}
			const name = get.info(event.name).pasts[result.number - 1],
				skill = get.info(event.name).derivation[result.number - 1];
			const mark = `sxrmsigu_${player.playerid}`;
			if (name && skill) {
				game.broadcastAll((player, name) => player.tempname.add(name), target, "sxrm_caocao");
				await target.addAdditionalSkills(mark, [skill], true);
				//写个标记吧
				target.addTip(mark, `似故 ${get.translation(skill)}`);
				//再加个动画
				target.setAvatar(target.name, name);
			} else {
				player.chat("孩子你是谁？");
			}
			await target.damage();
			await target.damage();
			if (name && skill) {
				if (Array.isArray(target.tempname)) {
					game.broadcastAll((player, name) => player.tempname.remove(name), target, "sxrm_caocao");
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
					let eff = get.damageEffect(target, player, player);
					const att = get.attitude(player, target);
					if (eff <= 0) {
						const numbers = [4, 5, 6, 8, 9, 12];
						if (att > 0 && player.hasSkillTag("rejudge") && target.hp + target.hujia >= 5 && eff >= -2 && player.hasCards("he", card => numbers.includes(get.number(card)))) {
							return 0.1;
						}
						if (eff == 0 && att < 0) {
							return -0.1;
						}
						return 0;
					}
					return (-eff * get.threaten(target)) / Math.sqrt(target.hp + target.hujia + 1) / Math.sqrt(target.countCards("h") + 1);
				},
			},
			tag: {
				damage: 1,
			},
		},
		pasts: ["chengong", "re_xiahoudun", "re_simayi", "re_guojia", "ol_xunyu", "sb_caopi", "jushou", "re_caochong", "re_xunyou", "yangxiu", "chengyu", "xizhicai", "shen_guanyu"],
		derivation: ["zhichi", "reganglie", "refankui", "new_reyiji", "oljieming", "fangzhu", "shibei", "rechengxiang", "zhiyu", "jilei", "benyu", "chouce", "new_wuhun"],
	},
};

export const translate = {
	//蚀心入魔·疑
	sxrm_caocao: "魔曹操",
	sxrm_caocao_prefix: "魔",
	sxrmkuxin: "枯心",
	sxrmkuxin_info: "你受到伤害后，可以令所有其他角色依次选择展示任意张手牌，然后你获得所有角色展示的牌或一名角色未展示的手牌并展示之，若你未以此法获得♥牌，你弃置这些牌并翻面。",
	sxrmsigu: "似故",
	sxrmsigu_info: `出牌阶段限一次，你可令一名其他角色进行判定，令其获得${["zhichi", "reganglie", "refankui", "new_reyiji", "oljieming", "fangzhu", "shibei", "rechengxiang", "zhiyu", "jilei", "benyu", "chouce", "new_wuhun"].map(skill => get.poptip(skill)).join("")}中的第X个技能（X为判定点数）。若如此做，你对其造成两次1点伤害，然后其失去以此法获得的技能。`,
	"#sxrmkuxin1": "万山终尽，万水终竭，万世青史，终付北邙! ",
	"#sxrmkuxin2": "念孤少时亦以壮心入世，而今空余此枯心。",
	"#sxrmsigu1": "叹诸君先孤而死，然孤先诸君而凋……",
	"#sxrmsigu2": "往昔逝者如斯，梦里纷至沓来! ",
	"#sxrm_caocao:die": "吾尝疑有生之荣，未尝疑有死之哀……",
	"#zhichi_sxrm_caocao1": "昔孤以不疑待公台，故招无妄之祸。",
	"#reganglie_sxrm_caocao1": "元让若终无愧于孤，何须窃汉官之嫌？",
	"#refankui_sxrm_caocao1": "孤尝梦三马同槽而食之，仲达可解何意？",
	"#reyiji_sxrm_caocao1": "奉孝之计，成则成矣，败则孤万劫不复！",
	"#oljieming_sxrm_caocao1": "孤与文若同路而来，奈何君竟弃孤先去！",
	"#fangzhu_sxrm_caocao1": "子桓恒以伪心对孤，孤知此亦为诚也！",
	"#shibei_sxrm_caocao1": "公与徒言尽忠于北，不过垂死以搏孤怜耳！",
	"#rechengxiang_sxrm_caocao1": "仓舒尚幼便破衣蔽孤，及长又将何为？",
	"#zhiyu_sxrm_caocao1": "公达与孤帐中秘策，岂欲传之后世？",
	"#jilei_sxrm_caocao1": "德祖欲假孤以显其才，孤岂会令之如愿？",
	"#benyu_sxrm_caocao1": "仲德有捧日之兆，能成大业，何甘屈身事孤？",
	"#chouce_sxrm_caocao1": "志才许孤山河功业，然竟殒身负孤！",
	"#wuhun_sxrm_caocao1": "孤独不疑云长之忠义，只恨公忠不在孤！",
};

export const characterTitle = {
	sxrm_caocao: "一目窥九州",
};

export const characterIntro = {
	sxrm_caocao: "&ensp;“将军，魏王邀你去回忆中一叙。”&ensp;<br>“眼见未必为真，请务必保持清醒。”",
};

export const rank = "ap";

export const rarity = "legend";
