import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	zj_zhonghui: {
		sex: "male",
		group: "wei",
		hp: 4,
		skills: ["zj_quanwei", "zj_quanshu", "zj_quanqing"],
		clans: ["颍川钟氏"],
	},
};

export const skill = {
	//忠会
	zj_quanwei: {
		trigger: {
			player: "phaseZhunbeiBegin",
		},
		filter(event, player) {
			return player.countCards("h") && game.hasPlayer(current => current !== player && current.countCards("h"));
		},
		async cost(event, trigger, player) {
			event.result = await player
				.chooseCardTarget({
					prompt: get.prompt2(event.skill),
					filterCard: true,
					position: "h",
					filterTarget(card, player, target) {
						return target !== player && target.countCards("h");
					},
					ai1(card) {
						return Math.random();
					},
					ai2(target) {
						return 10 + get.attitude(get.player(), target);
					},
				})
				.forResult();
		},
		multitarget: true,
		multiline: true,
		lose: false,
		discard: false,
		async content(event, trigger, player) {
			const {
				cards: [card],
				targets,
			} = event;
			await player.showCards(card, `${get.translation(player)}发动了【权威】`);
			await player
				.chooseToDebate([player, ...targets])
				.set("callback", async (event, trigger, player) => {
					const result = event.debateResult;
					if (result.bool && result.opinion === event.getParent().color) {
						const evt = event.getParent("phase", true);
						if (!evt) {
							return;
						}
						const list = evt.phaseList
							.map((name, index) => [index + 1, "", name.split("|")[0]])
							.filter(info => {
								if (info[2].startsWith("skip")) {
									return false;
								}
								return info[0] - 1 > evt.num;
							});
						let num = 0;
						while (list?.length) {
							const result2 = await player
								.chooseButton([
									`###权威###是否跳过一个阶段？（已跳过${num}个阶段）`,
									[
										list,
										(item, type, position, noclick, node) => {
											const showCard = [item[0], item[1], `lusu_${item[2]}`];
											node = ui.create.buttonPresets.vcard(showCard, type, position, noclick);
											node.node.info.innerHTML = `<span style = "color:#ffffff">${item[0]}</span>`;
											node.node.info.style["font-size"] = "20px";
											node._link = node.link = item;
											node._customintro = uiintro => {
												uiintro.add(get.translation(node._link[2]));
												uiintro.addText(`此阶段为本回合第${get.cnNumber(node._link[0], true)}个阶段`);
												return uiintro;
											};
											return node;
										},
									],
								])
								.set("ai", button => {
									if (["phaseDiscard", "phaseJudge"].includes(button.link[2])) {
										return 1;
									}
									if (button.link[2] === "phaseJieshu") {
										if (player.hasSkill("zj_quanqing")) {
											return 0;
										}
										return 1;
									}
									return 0;
								})
								.set("forceAuto", true)
								.forResult();
							if (result2?.bool) {
								const [index, _1, name] = result2.links[0];
								const phase = evt.phaseList[index - 1].replace(name, `skip${name.slice(5)}-zj_quanwei`);
								evt.phaseList[index - 1] = phase;
								list.remove(result2.links[0]);
								num++;
							} else {
								break;
							}
						}
						const targets = game.filterPlayer(current => current.isDamaged());
						if (num <= 0 || targets.length <= 0) {
							return;
						}
						const result3 =
							targets.length > 1
								? await player
										.chooseTarget(`###权威###令至多两名角色恢复${get.cnNumber(num)}点体力`, true, [1, 2], (card, player, target) => target.isDamaged())
										.set("ai", target => get.recoverEffect(target, get.player(), get.player()))
										.forResult()
								: {
										bool: true,
										targets: targets,
									};
						if (result3?.bool) {
							player.line(result3.targets);
							for (const target of result3.targets.sortBySeat()) {
								await target.recover(num);
							}
						}
					} else {
						const color = result.opinions.find(color => result[color].some(info => info[0] === player));
						if (!color || !result?.[color]?.length) {
							return;
						}
						const targets = result.targets.removeArray(result[color].map(info => info[0]));
						if (!targets?.length) {
							return;
						}
						const result2 = await player
							.chooseBool(`###权威###是否减少1点体力上限并获得${get.translation(targets)}的所有手牌`)
							.set(
								"choice",
								player.maxHp > 1 &&
									targets.reduce((sum, target) => {
										if (get.attitude(player, target) > 0) {
											return sum - target.countGainableCards(player, "h");
										}
										return sum + target.countGainableCards(player, "h");
									}, 0) > 0
							)
							.forResult();
						if (result2?.bool) {
							await player.loseMaxHp();
							const cards = [];
							targets.forEach(target => {
								if (target.countGainableCards(player, "h")) {
									cards.addArray(target.getGainableCards(player, "h"));
								}
							});
							if (cards?.length) {
								await player.gain(cards, "giveAuto");
							}
							await game.delayx();
						}
					}
				})
				.set("color", get.color(card))
				.set("ai", card => {
					const evt = get.event().getParent(2);
					if (get.color(card) === evt?.color) {
						return 1 + Math.random();
					}
					return Math.random();
				});
		},
	},
	zj_quanshu: {
		trigger: {
			player: "damageEnd",
			global: "chooseToDebateAfter",
		},
		filter(event, player) {
			return event.name === "damage" || event.targets.includes(player);
		},
		frequent(event, player) {
			return player.countCards("ej");
		},
		async content(event, trigger, player) {
			const num = player.countCards("ej");
			if (num > 0) {
				await player.draw(num);
			}
			if (player.countCards("h") && !player.isDisabledJudge()) {
				const result = await player
					.chooseCard("###权术###蓄谋一张牌", true)
					.set("ai", card => {
						const player = get.player();
						if (player.hasValueTarget(card)) {
							return player.getUseValue(card);
						}
						return 0.1;
					})
					.forResult();
				if (result?.bool && result?.cards?.length) {
					await player.addJudge({ name: "xumou_jsrg" }, result.cards);
				}
			}
		},
		locked: false,
		mod: {
			maxHandcard(player, num) {
				return num + player.countCards("ej");
			},
		},
	},
	zj_quanqing: {
		trigger: {
			player: "phaseJieshuBegin",
		},
		limited: true,
		skillAnimation: true,
		animationColor: "thunder",
		filter(event, player) {
			return player.countCards("h") && get.info("zj_quanqing")?.logTarget(event, player)?.length;
		},
		logTarget(event, player) {
			return game.filterPlayer(current => player.inRange(current) && current.countCards("h"));
		},
		async cost(event, trigger, player) {
			event.result = await player
				.chooseCard(get.prompt2(event.skill, get.info(event.skill).logTarget(trigger, player)), "h")
				.set("ai", card => 7 - get.value(card))
				.forResult();
		},
		async content(event, trigger, player) {
			player.awakenSkill(event.name);
			const { cards, targets } = event;
			const result = {
				cards: cards,
				targets: targets,
				skill: "zj_quanwei",
			};
			await player.useResult(result, event);
			const groups = lib.group.slice(0);
			const maxGroup = groups.slice().sort((a, b) => game.countPlayer(current => current.group === b && get.attitude(player, current) <= 0) - game.countPlayer(current => current.group === a && get.attitude(player, current) <= 0))[0];
			const result2 = await player
				.chooseControl(groups.concat(["cancel2"]))
				.set("prompt", "权倾：是否变更势力并获得【伐异】？")
				.set("ai", () => get.event().choice)
				.set("choice", maxGroup)
				.forResult();
			if (result2.control !== "cancel2") {
				const group = result2.control;
				await player.changeGroup(group);
				player.popup(`${group}2`, get.groupnature(group, "raw"));
				await player.addSkills("zj_qiangyi");
			}
		},
		derivation: "zj_qiangyi",
	},
	zj_qiangyi: {
		zhuSkill: true,
		enable: "chooseToUse",
		viewAsFilter(player) {
			return player.countCards("hes", "ying") > 0;
		},
		filterCard(card) {
			return get.name(card) === "ying";
		},
		position: "hes",
		viewAs: {
			name: "yushijiesui",
			storage: {
				zjfayi: true,
			},
		},
		prompt: "将一张【影】当【玉石皆碎】对与你势力相同的角色使用",
		check(card) {
			return 5 - get.value(card);
		},
		locked: false,
		mod: {
			playerEnabled(card, player, target) {
				if (!card?.storage?.zjfayi) {
					return;
				}
				if (target.group !== player.group) {
					return false;
				}
			},
		},
		subfrequent: ["gain"],
		group: "zj_qiangyi_gain",
		subSkill: {
			gain: {
				zhuSkill: true,
				trigger: {
					player: "addJudgeAfter",
				},
				filter(event, player) {
					return event?.card?.name === "xumou_jsrg";
				},
				frequent: true,
				async content(event, trigger, player) {
					await player.gain(lib.card.ying.getYing(1), "gain2");
				},
			},
		},
	},
};

export const translate = {
	zj_zhonghui: "智将钟会",
	zj_zhonghui_prefix: "智将",
	zj_quanwei: "权威",
	zj_quanwei_info: "准备阶段，你可展示一张手牌，然后和一名其他角色议事。若结果与此牌相同，你可以依次跳过本回合剩下的任意个阶段，令至多两名角色恢复等量体力；否则你可以减少1点体力上限，获得与你意见不同角色的所有手牌。",
	zj_quanshu: "权术",
	zj_quanshu_info: "你议事结束或受到伤害后，可以摸X张牌并蓄谋。你的手牌上限+X（X为你场上的牌数）。",
	zj_quanqing: "权倾",
	zj_quanqing_info: `限定技，结束阶段，你可以对攻击范围内的所有角色发动${get.poptip("zj_quanwei")}，然后你可以变更势力并获得${get.poptip("zj_qiangyi")}。`,
	zj_qiangyi: "戕异",
	zj_qiangyi_info: "主公技，你蓄谋后，获得一张【影】。你可以将【影】当作【玉石皆碎】对同势力角色使用。",
};

export const characterTitle = {
	zj_zhonghui: "荡涤山河",
};

export const rank = "ap";

export const rarity = "legend";
