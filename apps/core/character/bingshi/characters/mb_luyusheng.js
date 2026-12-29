import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	mb_luyusheng: {
		sex: "female",
		group: "wu",
		hp: 3,
		skills: ["mbrunwei", "mbshuanghuai"],
		clans: ["吴郡陆氏"],
	},
};

export const skill = {
	//手杀陆郁生
	mbrunwei: {
		audio: 4,
		logAudio: index => (typeof index === "number" ? "mbrunwei" + index + ".mp3" : 2),
		enable: "phaseUse",
		usable: 1,
		chooseButton: {
			dialog(event, player) {
				return ui.create.dialog(get.prompt2("mbrunwei"));
			},
			chooseControl(event, player) {
				return [1, 2, 3, 4, 5, "cancel2"];
			},
			check() {
				return 4;
			},
			backup(result, player) {
				return {
					num: result.control,
					log: false,
					delay: false,
					async content(event, trigger, player) {
						const num = lib.skill.mbrunwei_backup.num,
							skill = "mbrunwei";
						const cards = get.cards(num, true);
						player.logSkill("mbrunwei", null, null, null, [get.rand(1, 2)]);
						await player.showCards(cards, `${get.translation(player)}发动了【${get.translation(skill)}】`);
						const used = player.hasSkill(skill + "_twice");
						if (
							used &&
							!game.hasPlayer(target => {
								return !target.hasHistory("gain", evt => evt.cards?.length);
							})
						) {
							return;
						}
						const list = get.addNewRowList(cards, "color");
						const result = await player
							.chooseButtonTarget({
								createDialog: [
									[
										[[`润微：选择一名角色令其获得其中一种颜色的牌`], "addNewRow"],
										[
											dialog => {
												dialog.forcebutton = false;
												dialog._scrollset = false;
												dialog.css({
													top: "20%",
												});
											},
											"handle",
										],
										list.map(item => [Array.isArray(item) ? item : [item], "addNewRow"]),
									],
								],
								forced: true,
								used: used,
								targetsx: game.filterPlayer(target => !target.hasHistory("gain", evt => evt.cards?.length)),
								filterButton(button) {
									return button.links.length;
								},
								filterTarget(card, player, target) {
									if (get.event().used) {
										return get.event().targetsx?.includes(target);
									}
									return true;
								},
								ai1(button) {
									return button.links.length;
								},
								ai2(target) {
									const player = get.player();
									if (!get.event().used && player == target) {
										return 114514;
									}
									return get.attitude(player, target);
								},
							})
							.forResult();
						if (result?.links?.length && result?.targets.length) {
							const target = result.targets[0],
								gain = cards.filter(card => get.color(card, false) == result.links[0]);
							player.line(target);
							if (!player.hasSkill(skill + "_twice")) {
								player.addTempSkill(skill + "_twice", "phaseChange");
								player.addMark(skill + "_twice", gain.length, false);
								player.addTip(skill + "_twice", `润微  ${gain.length}`);
							}
							let gaintag = [];
							if (player == target) {
								gaintag = ["mbrunwei"];
								player
									.when({ player: "phaseUseEnd" })
									.filter(evt => event.getParent("phaseUse") == evt)
									.step(async () => {
										const cards = player.getCards("h", card => card.hasGaintag("mbrunwei"));
										if (cards.length) {
											player.logSkill("mbrunwei", null, null, null, [4]);
											await player.modedDiscard(cards, player);
										}
									});
							}
							const next = target.gain(gain, "gain2");
							next.gaintag.addArray(gaintag);
							await next;
						}
					},
				};
			},
		},
		ai: {
			order: 10,
			result: {
				player(player) {
					const used = player.hasSkill("mbrunwei_twice");
					if (!used) {
						return 1;
					} else if (
						game.hasPlayer(target => {
							return !target.hasHistory("gain", evt => evt.cards.length) && get.attitude(player, target) > 0;
						})
					) {
						return 1;
					}
					return 0;
				},
			},
		},
		subSkill: {
			twice: {
				onremove(player, skill) {
					delete player.storage[skill];
					player.removeTip(skill);
				},
				intro: {
					markcount: "mark",
					content: "再失去#张牌重置技能",
				},
				trigger: {
					player: "loseAfter",
					global: ["loseAsyncAfter", "equipAfter", "gainAfter", "addToExpansionAfter", "addJudgeAfter"],
				},
				filter(event, player) {
					if (!event.getl?.(player)?.cards2?.length || !player.hasMark("mbrunwei_twice")) {
						return false;
					}
					const evt2 = event.relatedEvent || event.getParent();
					if (evt2.name === "useCard" && evt2.player === player && get.type(evt2.card, null, false) === "equip") {
						return false;
					}
					return true;
				},
				silent: true,
				async content(event, trigger, player) {
					const num = trigger.getl(player)?.cards2?.length;
					if (num >= player.countMark(event.name)) {
						player.logSkill("mbrunwei", null, null, null, [3]);

						const info = get.info(event.name);
						if (typeof info.onremove === "function") {
							info.onremove(player, event.name);
						}
						player.unmarkSkill(event.name);
						delete player.getStat().skill.mbrunwei;
						game.log(player, "重置了", `#g【${get.translation(event.name)}】`);
					} else {
						player.removeMark(event.name, num, false);
						player.addTip(event.name, `润微  ${player.countMark(event.name)}`);
					}
				},
			},
		},
	},
	mbshuanghuai: {
		audio: 3,
		logAudio: index => (typeof index === "number" ? "mbshuanghuai" + index + ".mp3" : 3),
		init(player, skill) {
			const history = player.getAllHistory("useSkill", evt => evt.skill == skill && evt.targets);
			if (history.length) {
				const target = history[history.length - 1].targets[0];
				if (target) {
					player.storage[skill] = target;
					player.markSkill(skill);
					player.addTip(skill, `霜怀 ${get.translation(target)}`);
				}
			}
		},
		onremove(player, skill) {
			delete player.storage[skill];
			player.removeTip(skill);
		},
		trigger: { global: "damageBegin4" },
		usable: 1,
		filter(event, player) {
			return get.distance(event.player, player) <= 1; // && player != event.player
		},
		popup: false,
		logTarget: "player",
		async cost(event, trigger, player) {
			const result = await player
				.chooseButton([
					get.prompt2(event.skill, trigger.player),
					[
						[
							["cancel", `防止此伤害`],
							["tao", `令其从弃牌堆获得一张【桃】`],
						],
						"textbutton",
					],
				])
				.set("filterButton", button => {
					return get.event().links.includes(button.link);
				})
				.set(
					"links",
					["cancel", "tao"].filter(link => {
						if (link == "tao") {
							const card = get.discardPile(cardx => cardx.name == "tao");
							if (!card) {
								return false;
							}
						}
						return true;
					})
				)
				.set("ai", button => {
					const trigger = get.event().getTrigger(),
						eff = get.damageEffect(trigger.player, trigger.source, get.player());
					if (eff > 0) {
						return 0;
					}
					if (trigger.player.hasSkillTag("maixie") && trigger.num === 1 && button.link == "tao") {
						return 1 + Math.random();
					}
					return Math.random();
				})
				.forResult();
			if (result.bool) {
				event.result = {
					bool: true,
					cost_data: result.links[0],
				};
			}
		},
		async content(event, trigger, player) {
			const link = event.cost_data,
				target = trigger.player,
				last = player.storage[event.name];
			player.logSkill("mbshuanghuai", target, null, null, [link == "cancel" ? 1 : 2]);
			if (link == "cancel") {
				trigger.cancel();
			} else {
				const card = get.discardPile("tao");
				if (card) {
					await target.gain(card, "gain2");
				}
			}
			if (last && last == target) {
				await game.asyncDraw([player, target]);
				return;
			}
			if (last && last != target) {
				player.logSkill("mbshuanghuai", null, null, null, [3]);
				await player.loseHp();
			}
			player.storage[event.name] = target;
			player.markSkill(event.name);
			player.addTip(event.name, `霜怀 ${get.translation(target)}`);
		},
		intro: {
			content: "player",
			markcount: () => 0,
		},
	},
};

export const translate = {
	mb_luyusheng: "势陆郁生",
	mb_luyusheng_prefix: "势",
	mbrunwei: "润微",
	mbrunwei_info: "出牌阶段限一次，你可以展示牌堆顶至多五张牌，令一名角色获得其中一种颜色的所有牌。若如此做：1.每阶段限一次，你不因自己使用装备牌而再失去X张牌后（X为其因此获得的牌数），该技能本阶段改为“限两次”，但不能以本回合获得过牌的角色为目标；2.本阶段结束时，你弃置以此法获得的手牌。",
	mbshuanghuai: "霜怀",
	mbshuanghuai_info: "每回合限一次，当与你距离1以内的角色受到伤害时，你可以选择一项：1.防止此伤害；2.令其从弃牌堆中获得一张【桃】。若该角色与你上一次发动时：相同，你与其各摸一张牌；不同，你失去1点体力。",
	"#mbrunwei1": "以妾身微躯，亦可奉叔妹无虞。",
	"#mbrunwei2": "妾力虽微，然足挑一肩家计。",
	"#mbrunwei3": "君等困顿未解，我岂可半途而废。",
	"#mbrunwei4": "有舍有得，此固自然之理。",
	"#mbshuanghuai1": "女子有节，宁兰摧玉折，无负心违愿。",
	"#mbshuanghuai2": "谦则德之柄，顺则妇之行。",
	"#mbshuanghuai3": "颜子贵于能改，仲尼嘉其不贰，而况妇人者哉!",
	"#mb_luyusheng:die": "有辱家族之荣，亦负父亲之望。",
};

export const characterTitle = {
	mb_luyusheng: "义姑",
};

export const rank = "bm";

export const rarity = "rare";
