import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	sp_sm_shen_machao: {
		sex: "male",
		group: "shen",
		hp: 4,
		skills: ["sm_kulian", "sm_lema", "sm_chaoxuan", "sm_wandou"],
		img: "image/character/sm_shen_machao.jpg",
	},
};

export const skill = {
	sm_kulian: {
		audio: 2,
		trigger: {
			player: "enterGame",
			global: "phaseBefore",
		},
		filter(event, player) {
			return event.name !== "phase" || game.phaseNumber === 0;
		},
		forced: true,
		logTarget(event, player) {
			return game.filterPlayer(() => true);
		},
		async content(event, trigger, player) {
			const func = async target => {
				const card = get.cardPile2(card => get.subtypes(card).containsSome("equip3", "equip4", "equip6"), "random");
				if (card) {
					target.$gain2(card);
					await target.equip(card);
				}
				const card2 = game.createCard2("sm_mabian", "heart", 13);
				target.$gain2(card2);
				await target.equip(card2);
				await game.delayx();
			};
			await game.doAsyncInOrder(event.targets, func);
			game.addGlobalSkill("sm_kulian_prettyDerby");
		},
		derivation: "sm_kulian_reward",
		subSkill: {
			prettyDerby: {
				trigger: {
					global: ["roundStart", "roundEnd", "loseAsyncAfter", "gainAfter", "addJudgeAfter", "equipAfter", "addToExpansionAfter"],
					source: "damageSource",
					player: "loseAfter",
				},
				filter(event, player, name) {
					if (name === "roundStart") {
						return !event._PerttyDerbyed;
					}
					if (name === "roundEnd") {
						return _status.prettyDerbyDoing?.length;
					}
					if (event.name === "damage") {
						if (!player.getEquip("sm_mabian") || player.hasSkill("sm_kulian_damaged")) {
							return false;
						}
						return event.player !== player && event.player.getEquip("sm_mabian");
					}
					const es = event.getl(player)?.es;
					return es?.length && es.some(card => card.name === "sm_mabian");
				},
				direct: true,
				async content(event, trigger, player) {
					switch (event.triggername) {
						case "roundStart": {
							trigger.set("_PerttyDerbyed", true);
							game.log("#y新一轮赛马比赛开始！");
							const list = get.info(event.name).initList(event.name);
							list.forEach((obj, index) => {
								game.log(`本轮赛马奖励${index + 1}：`, `#g${obj.info}[奖励：${obj.reward}]`);
							});
							game.broadcastAll(list => {
								_status.prettyDerbyDoing = list;
							}, list);
							const target = game.findPlayer(current => current.hasSkill("sm_kulian"));
							const func = async target => {
								target.markSkill(event.name);
							};
							if (target) {
								await func(target);
							} else {
								await game.doAsyncInOrder(
									game.filterPlayer(() => true),
									func
								);
							}
							return;
						}
						case "roundEnd": {
							game.log("#y赛马比赛结束");
							await game.doAsyncInOrder(
								game.filterPlayer(() => true),
								async target => {
									target.unmarkSkill(event.name);
								}
							);
							const next = game.createEvent("perttyDerbyEnd", false);
							next.set("rewards", _status.prettyDerbyDoing);
							next.setContent("emptyEvent");
							await next;
							while (_status.prettyDerbyDoing.length) {
								const map = _status.prettyDerbyDoing.shift();
								game.broadcastAll(list => {
									_status.prettyDerbyDoing = list;
								}, _status.prettyDerbyDoing);
								const targets = game.filterPlayer(current => current.getEquip("sm_mabian")).sort((a, b) => map.filter(b) - map.filter(a));
								if (!targets.length) {
									continue;
								}
								if (targets.length > 1 && map.filter(targets[0]) === map.filter(targets[1])) {
									continue;
								}
								const target = targets[0];
								game.log(target, "执行了赛马奖励：", `#g${map.reward}`);
								await map.content(target);
							}
							return;
						}
						case "damageSource": {
							player.addTempSkill("sm_kulian_damaged");
							player.logSkill("sm_kulian", trigger.player);
							await player.draw();
							return;
						}
						default: {
							game.log(player, "#y退赛了！");
							await event.trigger("withdrawPrettyDerby");
							return;
						}
					}
				},
				mod: {
					targetInRange(card, player) {
						if (player.getEquip("sm_mabian") && ["equip3", "equip4", "equip6"].some(slot => player.getEquip(slot))) {
							return true;
						}
					},
				},
				intro: {
					content(_storage) {
						const list = _status.prettyDerbyDoing;
						if (!list?.length) {
							return "未进行比赛";
						}
						return list.map((obj, index) => App({ obj, index })).join("<br />");

						function App(props) {
							const { obj, index } = props;
							const html = String.raw;
							return html`
								目标${index + 1}: ${obj.info}
								<br />
								<ul>
									<li><span style="font-family: yuanli">奖励：${obj.reward}</span></li>
								</ul>
							`;
						}
					},
				},
				rewardList: [
					{
						info: "受到伤害唯一最多",
						reward: "回复全部体力",
						filter(player) {
							return player.getRoundHistory("damage").reduce((sum, evt) => sum + evt.num, 0);
						},
						async content(player) {
							if (player.isDamaged()) {
								await player.recoverTo(player.maxHp);
							}
						},
					},
					{
						info: "手牌数唯一最多",
						reward: "手牌上限改为体力上限",
						filter(player) {
							return player.countCards("h");
						},
						async content(player) {
							player.addSkill("sm_kulian_yingzi");
						},
					},
					{
						info: "体力值唯一最高",
						reward: "增加1点体力上限",
						filter(player) {
							return player.getHp();
						},
						async content(player) {
							await player.gainMaxHp();
						},
					},
					{
						info: "装备区牌数唯一最多",
						reward: "获得一张其他角色的装备牌",
						filter(player) {
							return player.countCards("e");
						},
						async content(player) {
							const targets = game.filterPlayer(current => current !== player && current.countGainableCards(player, "e"));
							if (!targets?.length) {
								return;
							}
							const result =
								targets.length > 1
									? await player
											.chooseTarget("获得一名其他角色一张装备牌", (card, player, target) => player !== target && target.countGainableCards(player, "e"), true)
											.set("ai", target => {
												const player = get.player();
												return get.effect(target, { name: "shunshou_copy2", position: "e" }, player, player);
											})
											.forResult()
									: {
											bool: true,
											targets: targets,
										};
							if (!result?.bool || !result.targets?.length) {
								return;
							}
							const target = result.targets[0];
							await player.gainPlayerCard(target, "e", true);
						},
					},
					{
						info: "击杀数唯一最多",
						reward: "执行一个仅有出牌阶段的额外回合",
						filter(player) {
							return game.getRoundHistory("everything", evt => evt.name === "die" && evt.source === player).length;
						},
						async content(player) {
							const next = player.insertPhase("sm_kulian");
							next.phaseList = ["phaseUse"];
							next._noTurnOver = true;
						},
					},
					{
						info: "使用牌数唯一最多",
						reward: "摸五张牌",
						filter(player) {
							return player.getRoundHistory("useCard").length;
						},
						async content(player) {
							await player.draw(5);
						},
					},
					{
						info: "造成伤害唯一最多",
						reward: "使用【杀】造成伤害+1",
						filter(player) {
							return player.getRoundHistory("sourceDamage").reduce((sum, evt) => sum + evt.num, 0);
						},
						async content(player) {
							const skill = "sm_kulian_sha";
							player.addSkill(skill);
							player.addMark(skill, 1, false);
						},
					},
				],
				initList(skill) {
					if (!_status.prettyDerbyList || _status.prettyDerbyList.length < 2) {
						_status.prettyDerbyList = get.info(skill).rewardList.slice(0);
					}
					const list = _status.prettyDerbyList.randomRemove(2);
					game.broadcastAll(list => {
						_status.prettyDerbyList = list;
					}, _status.prettyDerbyList);
					return list;
				},
			},
			yingzi: {
				charlotte: true,
				mark: true,
				intro: {
					content: "你的手牌上限改为体力上限",
				},
				mod: {
					maxHandcardBase(player, num) {
						return player.maxHp;
					},
				},
			},
			sha: {
				charlotte: true,
				onremove: true,
				intro: {
					content: "使用杀造成的伤害+#",
				},
				trigger: {
					source: "damageBegin1",
				},
				filter(event, player) {
					return event.card?.name === "sha" && player.countMark("sm_kulian_sha");
				},
				forced: true,
				async content(event, trigger, player) {
					trigger.num += player.countMark(event.name);
				},
			},
			damaged: {
				charlotte: true,
			},
			reward: {
				nobracket: true,
				nopop: true,
			},
		},
	},
	sm_lema: {
		audio: 2,
		enable: "chooseToUse",
		filter(event, player) {
			if (event.type === "wuxie") {
				return false;
			}
			return get.inpileVCardList(info => get.type(info[2]) === "basic").some(card => event.filterCard(get.autoViewAs({ name: card[2], nature: card[3], isCard: true }), player, event));
		},
		usable: 1,
		chooseButton: {
			dialog(event, player) {
				const list = get.inpileVCardList(info => get.type(info[2]) === "basic").filter(card => event.filterCard(get.autoViewAs({ name: card[2], nature: card[3], isCard: true }), player, event));
				return ui.create.dialog("乐马", [list, "vcard"], "hidden");
			},
			check(button) {
				const event = get.event().getParent();
				if (event.type !== "phase") {
					return 1;
				}
				return get.player().getUseValue(get.autoViewAs({ name: button.link[2], nature: button.link[3], isCard: true }));
			},
			prompt(links) {
				const num = Math.max(
					1,
					game.countPlayer(current => current.getCards("e", card => get.subtypes(card).containsSome("equip3", "equip4", "equip6")).length)
				);
				return `视为使用${get.translation(links[0][3]) || ""}${get.translation(links[0][2])}并摸${get.cnNumber(num)}张牌`;
			},
			backup(links, player) {
				return {
					audio: "sm_lema",
					selectCard: -1,
					filterCard: () => false,
					viewAs: {
						name: links[0][2],
						nature: links[0][3],
						isCard: true,
					},
					popname: true,
					log: false,
					async precontent(event, trigger, player) {
						player.logSkill("sm_lema");
						const num = Math.max(
							1,
							game.countPlayer(current => current.getCards("e", card => get.subtypes(card).containsSome("equip3", "equip4", "equip6")).length)
						);
						await player.draw(num);
					},
				};
			},
		},
		hiddenCard(player, name) {
			if (player.getStat("skill").sm_lema) {
				return false;
			}
			return get.type(name) === "basic";
		},
		ai: {
			order: 10,
			respondShan: true,
			respondSha: true,
			skillTagFilter(player, tag, arg) {
				if (arg === "respond") {
					return false;
				}
				return get.info("sm_lema").hiddenCard(player, tag.slice("respond".length).toLowerCase());
			},
			result: {
				player(player) {
					if (_status.event.dying) {
						return get.attitude(player, _status.event.dying);
					}
					return 1;
				},
			},
		},
		subSkill: {
			backup: {},
		},
	},
	sm_chaoxuan: {
		audio: 2,
		trigger: {
			global: "perttyDerbyEnd",
		},
		filter(event, player) {
			return event.rewards?.length;
		},
		forced: true,
		async content(event, trigger, player) {
			for (const reward of trigger.rewards) {
				game.log(player, "执行了赛马奖励：", `#g${reward.reward}`);
				await reward.content(player);
			}
		},
	},
	sm_wandou: {
		audio: 2,
		trigger: {
			global: "withdrawPrettyDerby",
		},
		filter(event, player) {
			return event.player.getHp() !== 1;
		},
		check(event, player) {
			const bool1 = event.player.getHp() > 1;
			const bool2 = get.attitude(player, event.player) > 0;
			return bool1 !== bool2;
		},
		logTarget: "player",
		async content(event, trigger, player) {
			const target = event.targets[0];
			const num = target.getHp() - 1;
			if (num > 0) {
				await target.loseHp(num);
			} else if (num < 0) {
				await target.recoverTo(1);
			}
		},
	},
	sm_mabian_skill: {
		equipSkill: true,
		onremove: true,
		charlotte: true,
	},
};

export const translate = {
	sp_sm_shen_machao: "SP赛马神马超",
	sp_sm_shen_machao_prefix: "SP|赛马|神",
	sm_kulian: "酷练",
	sm_kulian_info: `锁定技，游戏开始时，你令所有角色依次装备牌堆中的一张坐骑牌，并从游戏外将一张${get.poptip("sm_mabian")}置入装备区，然后开始${get.poptip({
		name: "比赛",
		id: "sm_PrettyDerby",
		info: `
			1.每轮开始时，随机亮出两张${get.poptip("sm_PerttyDerby_reward")}，于本轮结束时执行效果<br>
			2.全部${get.poptip("sm_PerttyDerby_reward")}亮出后，重新洗切奖励牌堆<br>
			3.装备有${get.poptip("sm_mabian")}的角色称为“选手”<br>
			4.装备坐骑的“选手”使用牌无距离限制，每回合首次对其他“选手”造成伤害后摸一张牌<br>
			5.失去${get.poptip("sm_mabian")}的“选手”进行“退赛”，不再视为“选手”<br>
			6.快乐第一，比赛第二
		`,
		type: "character",
	})}。`,
	sm_kulian_reward: "赛马奖励",
	sm_lema: "乐马",
	sm_lema_info: "每回合限一次，你可以视为使用一张基本牌，然后摸X张牌（X为场上坐骑牌数量且至少为1）。",
	sm_chaoxuan: "潮炫",
	sm_chaoxuan_info: `锁定技，一次${get.poptip("sm_PrettyDerby")}结束时，你执行一次${get.poptip({
		id: "sm_PerttyDerby_reward",
		name: "赛马奖励",
		info: `
			1.受到伤害唯一最多<br>
			<li><span style='font-family: yuanli'>奖励：回复全部体力</span><br>
			2.手牌数唯一最多<br>
			<li><span style='font-family: yuanli'>奖励：手牌上限改为体力上限</span><br>
			3.体力值唯一最高<br>
			<li><span style='font-family: yuanli'>奖励：增加1点体力上限</span><br>
			4.装备区牌数唯一最多<br>
			<li><span style='font-family: yuanli'>奖励：获得一张其他角色的装备牌</span><br>
			5.击杀数唯一最多<br>
			<li><span style='font-family: yuanli'>奖励：执行一个仅有出牌阶段的额外回合</span><br>
			6.使用牌数唯一最多<br>
			<li><span style='font-family: yuanli'>奖励：摸五张牌</span><br>
			7.造成伤害唯一最多<br>
			<li><span style='font-family: yuanli'>奖励：使用【杀】造成伤害+1</span>
		`,
		type: "character",
	})}。`,
	sm_wandou: "玩斗",
	sm_wandou_info: "一名角色“退赛”时，你可令其将体力值调整至1点。",
};

export const characterTitle = {
	sp_sm_shen_machao: "赛马神",
};

export const rank = "ap";

export const rarity = "epic";
