import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	tw_zhangji: {
		sex: "male",
		group: "wei",
		hp: 3,
		skills: ["twdingzhen", "twyouye"],
	},
};

export const skill = {
	//张既
	twdingzhen: {
		audio: 2,
		trigger: { global: "roundStart" },
		filter(event, player) {
			return game.hasPlayer(function (current) {
				return get.distance(player, current) <= player.getHp();
			});
		},
		async cost(event, trigger, player) {
			event.result = await player
				.chooseTarget({
					prompt: get.prompt2(event.skill),
					selectTarget: [1, Infinity],
					filterTarget(card, player, target) {
						return get.distance(player, target) <= player.getHp();
					},
					ai(target) {
						const player = get.player();
						if (target == player) {
							return 0;
						}
						return Math.max(-get.attitude(player, target), 1);
					},
				})
				.forResult();
		},
		async content(event, trigger, player) {
			const { targets } = event;
			await game.doAsyncInOrder(targets, async target => {
				const result = await target
					.chooseToDiscard({
						position: "h",
						filterCard(card, player) {
							return get.name(card) == "sha";
						},
						prompt: "定镇：弃置一张【杀】，或本轮你于回合内使用的第一张牌不能指定" + get.translation(player) + "为目标",
						ai(card) {
							if (_status.event.goon) {
								return 1;
							}
							return 0;
						},
					})
					.set(
						"goon",
						get.attitude(target, player) < 0 &&
							player.countCards("hs") <= 3 &&
							target.countCards("hs", card => {
								return target.hasValueTarget(card);
							}) > 1
					)
					.forResult();
				if (result.bool) {
					target.addExpose(0.1);
				} else {
					target.addSkill(`${event.name}_target`);
					target.markAuto(`${event.name}_target`, [player]);
				}
			});
		},
		subSkill: {
			target: {
				charlotte: true,
				onremove: true,
				mark: true,
				silent: true,
				trigger: { global: "roundStart" },
				firstDo: true,
				async content(event, trigger, player) {
					player.removeSkill(event.name);
				},
				intro: {
					markcount: () => 0,
					content: "回合内使用的第一张牌不能指定$为目标",
				},
				mod: {
					playerEnabled(card, player, target) {
						if (_status.currentPhase == player && !player.countUsed() && player.getStorage("twdingzhen_target").includes(target)) {
							return false;
						}
					},
				},
			},
		},
	},
	twyouye: {
		audio: 2,
		trigger: { global: "phaseJieshuBegin" },
		filter(event, player) {
			return event.player != player && !event.player.hasHistory("sourceDamage", evt => evt.player == player) && player.getExpansions("twyouye").length < 5;
		},
		forced: true,
		group: "twyouye_give",
		async content(event, trigger, player) {
			await player.addToExpansion({
				cards: get.cards(1, true),
				animate: "gain2",
				gaintag: [event.name],
			});
		},
		marktext: "蓄",
		intro: {
			name: "蓄(攸业)",
			content: "expansion",
			markcount: "expansion",
		},
		onremove(player, skill) {
			const cards = player.getExpansions(skill);
			if (cards.length) {
				player.loseToDiscardpile(cards);
			}
		},
		subSkill: {
			give: {
				audio: "twyouye",
				trigger: { source: "damageSource", player: "damageEnd" },
				filter(event, player) {
					return player.getExpansions("twyouye").length;
				},
				forced: true,
				async content(event, trigger, player) {
					let boolx = _status.currentPhase?.isIn();
					const cards = player.getExpansions("twyouye");
					if (_status.connectMode) {
						game.broadcastAll(function () {
							_status.noclearcountdown = true;
						});
					}
					const given_map = new Map();
					while (cards.length > 0) {
						const result =
							cards.length > 1
								? await player
										.chooseButtonTarget({
											createDialog: [`攸业：请选择要分配的牌${boolx ? `（至少分给${get.translation(_status.currentPhase)}一张）` : ""}`, cards],
											selectButton: [1, Infinity],
											forced: true,
											filterTarget(card, player, target) {
												if (!get.event().boolx) {
													return true;
												}
												return target == _status.currentPhase;
											},
											ai1(button) {
												if (!get.event().boolx) {
													return get.value(button.link);
												}
												const att = get.attitude(get.player(), _status.currentPhase);
												if (att <= 0) {
													if (ui.selected.buttons.length) {
														return 0;
													}
													return -get.value(button.link);
												}
												return get.value(button.link);
											},
											canHidden: true,
											ai2(target) {
												const { player, boolx } = get.event();
												if (!boolx) {
													return 1;
												}
												const card = ui.selected.buttons[0].link;
												if (card) {
													return get.value(card, target) * get.attitude(player, target);
												}
												return 1;
											},
										})
										.set("allowChooseAll", true)
										.set("boolx", boolx)
										.forResult()
								: await player
										.chooseTarget(
											`攸业：令一名角色获得${get.translation(cards)}`,
											(card, player, target) => {
												if (!get.event().boolx) {
													return true;
												}
												return target == _status.currentPhase;
											},
											true
										)
										.set("ai", target => {
											const { player, enemy } = get.event();
											const att = get.attitude(player, target);
											if (enemy) {
												return -att;
											} else if (att > 0) {
												return att / (1 + target.countCards("h"));
											} else {
												return att / 100;
											}
										})
										.set("enemy", get.value(cards[0], player, "raw") < 0)
										.forResult();
						if (result?.bool) {
							let links;
							if (!result.links?.length) {
								links = cards.slice();
							} else {
								links = result.links;
							}
							cards.removeArray(links);
							const [target] = result.targets;
							if (target == _status.currentPhase) {
								boolx = false;
							}
							if (!given_map.has(target)) {
								given_map.set(target, links);
							} else {
								given_map.get(target).addArray(links);
							}
						} else {
							break;
						}
					}
					if (_status.connectMode) {
						game.broadcastAll(() => {
							delete _status.noclearcountdown;
							game.stopCountChoose();
						});
					}
					if (given_map.size) {
						await game
							.loseAsync({
								gain_list: Array.from(given_map),
								player,
								cards: Object.values(given_map).slice().flat(),
								giver: player,
								animate: "gain2",
							})
							.setContent("gaincardMultiple");
					}
				},
			},
		},
	},
};

export const translate = {
	tw_zhangji: "TW张既",
	tw_zhangji_prefix: "TW",
	twdingzhen: "定镇",
	//丁真
	twdingzhen_info: "每轮开始时，你可以选择任意名你至其距离不大于X的角色（X为你的体力值），这些角色选择一项：1.弃置一张【杀】；2.本轮其于回合内使用的第一张牌不能指定你为目标。",
	twyouye: "攸业",
	twyouye_info: "锁定技。①其他角色的结束阶段，若其本回合未对你造成过伤害且“蓄”数小于5，你将牌堆顶的牌置于武将牌上，称为“蓄”。②当你造成或受到伤害后，若你有“蓄”，你将所有“蓄”分配给任意角色（若当前回合角色存活，则你至少为当前回合角色分配一张）。",
	"#twdingzhen1": "招抚流民，兴复县邑。",
	"#twdingzhen2": "容民畜众，群羌归土。",
	"#twyouye1": "筑城西疆，开万代太平。",
	"#twyouye2": "镇边戍卫，许万民攸业。",
	"#tw_zhangji:die": "恨不见四海肃眘，羌胡徕服……",
};

export const characterTitle = {
	tw_zhangji: "边安入宁",
};

export const characterIntro = {
	tw_zhangji: "张既（？—223年），字德容，冯翊高陵（今陕西西安市高陵区）人。汉末三国时期曹魏名臣。举秀才出身，授新丰县令，治绩为三辅第一。河东之战时，劝说马腾参与讨伐高干、张晟叛乱。迁京兆尹，抚民兴政，联合夏侯渊平宋建，定临洮，取狄道，安郡民，迁徙氐人。张鲁投降后，建议曹操迁徙汉中百姓充实三辅，辅助曹洪击败吴兰。魏国建立后，拜尚书。黄初二年（221年），临危受命，拜雍州刺史，平定诸胡叛乱。迁凉州刺史，封西乡侯。在任期间，降苏衡，邻戴众，修工事，安抚百姓，平定西平郡麹光叛乱。一生以惠政闻名，征辟杨阜、胡遵等人，皆有名位。黄初四年（223年）去世。魏明帝曹叡即位后，追谥肃侯，其子张缉为关内侯。",
};

export const rank = "a";

export const rarity = "legend";
