import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	ps_shen_jiangwei: {
		sex: "male",
		group: "shen",
		hp: 4,
		skills: ["psfenzhi", "psjiucheng", "psranjin"],
	},
};

export const skill = {
	//神姜维
	psfenzhi: {
		audio: 2,
		forced: true,
		trigger: {
			source: "damageBegin1",
			global: "damageEnd",
		},
		filter(event, player, name) {
			if (name == "damageBegin1") {
				return !event.hasNature("fire");
			}
			return event.hasNature("fire");
		},
		async content(event, trigger, player) {
			if (event.triggername == "damageBegin1") {
				game.setNature(trigger, "fire");
			} else {
				const zhu = game.findPlayer(current => current.getSeatNum() == 1);
				const result =
					zhu?.isIn() && zhu.isDamaged()
						? await player
								.chooseBool({
									prompt: `焚志：令${get.translation(zhu)}回复1点体力或点击“取消”摸一张牌`,
									ai() {
										const { player, zhu } = get.event();
										if (get.attitude(player, zhu) > 0) {
											return 1;
										}
										return 0;
									},
								})
								.set("zhu", zhu)
								.forResult()
						: { bool: false };
				if (result?.bool) {
					await zhu.recover();
				} else {
					await player.draw();
				}
			}
		},
	},
	psjiucheng: {
		audio: 2,
		enable: "chooseToUse",
		locked: false,
		mod: {
			cardUsable(card) {
				if (card?.storage?.psjiucheng) {
					return Infinity;
				}
			},
			targetInRange(card) {
				if (card?.storage?.psjiucheng) {
					return true;
				}
			},
		},
		filter(event, player) {
			if (player.hasSkill("psjiucheng_blocker")) return false;
			return get.inpileVCardList(info => {
				if (!["basic", "trick"].includes(info[0])) {
					return false;
				}
				return event.filterCard(
					get.autoViewAs(
						{
							name: info[2],
							nature: info[3],
							storage: { psjiucheng: true },
						},
						"unsure"
					),
					player,
					event
				);
			}).length;
		},
		chooseButton: {
			dialog(event, player) {
				const list = get.inpileVCardList(info => {
					if (!["basic", "trick"].includes(info[0])) {
						return false;
					}
					return event.filterCard(
						get.autoViewAs(
							{
								name: info[2],
								nature: info[3],
								storage: { psjiucheng: true },
							},
							"unsure"
						),
						player,
						event
					);
				});
				return ui.create.dialog("九乘", [list, "vcard"]);
			},
			filter(button, player) {
				return _status.event.getParent().filterCard(
					{
						name: button.link[2],
						nature: button.link[3],
						storage: { psjiucheng: true },
					},
					player,
					_status.event.getParent()
				);
			},
			check(button) {
				if (_status.event.getParent().type != "phase") {
					return 1;
				}
				const player = get.player();
				if (["wugu", "zhulu_card", "yiyi", "lulitongxin", "lianjunshengyan", "diaohulishan"].includes(button.link[2])) {
					return 0;
				}
				return player.getUseValue({
					name: button.link[2],
					nature: button.link[3],
				});
			},
			backup(links, player) {
				return {
					filterCard: () => false,
					selectCard: -1,
					viewAs: {
						name: links[0][2],
						nature: links[0][3],
						storage: { psjiucheng: true },
					},
					log: false,
					async precontent(event, trigger, player) {
						event.getParent().addCount = false;
						await player.draw(3);
						player.addSkill("psjiucheng_blocker");
						player
							.when({
								player: ["useCardAfter"],
							})
							.filter(evt => evt.getParent() == event.getParent())
							.step(async (event, trigger, player) => {
								player.addMark("psjiucheng_blocker", 9, false);
							})
							.assign({
								lastDo: true,
							});
						player.logSkill("psjiucheng");
					},
				};
			},
			prompt(links, player) {
				return "视为使用一张" + (get.translation(links[0][3]) || "") + get.translation(links[0][2]);
			},
		},
		hiddenCard(player, name) {
			if (!lib.inpile.includes(name)) {
				return false;
			}
			const type = get.type(name);
			return ["basic", "trick"].includes(type) && !player.hasSkill("psjiucheng_blocker");
		},
		ai: {
			fireAttack: true,
			skillTagFilter(player) {
				if (player.hasSkill("psjiucheng_blocker")) {
					return false;
				}
			},
			order: 13,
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
			blocker: {
				charlotte: true,
				onremove: true,
				silent: true,
				trigger: { player: "useCardAfter" },
				firstDo: true,
				intro: { content: (storage, player) => `当前进度：${9 - storage}/9` },
				filter(event, player) {
					return player.hasMark("psjiucheng_blocker");
				},
				async content(event, trigger, player) {
					player.removeMark(event.name, 1, false);
					if (!player.hasMark(event.name)) {
						player.removeSkill(event.name);
					}
				},
			},
		},
	},
	psranjin: {
		audio: 2,
		limited: true,
		skillAnimation: true,
		animationColor: "fire",
		trigger: { player: "phaseEnd" },
		check(event, player) {
			if (!game.hasPlayer(current => get.attitude(player, current) < 0)) {
				return false;
			}
			return player.countCards("hs", card => card.name == "sha") > 2 || player.hp <= 2;
		},
		async content(event, trigger, player) {
			player.awakenSkill(event.name);
			player
				.when({ player: "phaseBefore" })
				.filter(evt => evt.skill == event.name)
				.step(async (event, trigger, player) => {
					player.addTempSkill("psranjin_effect", "phaseAfter");
				});
			player.insertPhase();
		},
		subSkill: {
			effect: {
				charlotte: true,
				mark: true,
				forced: true,
				intro: { content: `本回合使用牌无次数限制，若此回合结束时你杀死过其他角色，你重新发动一次${get.poptip("psranjin")}，否则你死亡` },
				trigger: { player: "phaseEnd" },
				async content(event, trigger, player) {
					if (player.getStat("kill") > 0) {
						await player.useSkill({ skill: "psranjin", targets: [player] });
					} else {
						await player.die();
					}
				},
				mod: {
					cardUsable: () => Infinity,
				},
			},
		},
	},
};

export const translate = {
	ps_shen_jiangwei: "★神姜维",
	ps_shen_jiangwei_prefix: "★|神",
	psfenzhi: "焚志",
	psfenzhi_info: "锁定技，你造成的伤害改为火焰伤害；有角色受到火焰伤害后，你摸一张牌或令一号位回复1点体力。",
	psjiucheng: "九乘",
	psjiucheng_info: "你可以视为使用一张无距离次数限制的基本牌或普通锦囊牌并摸三张牌，然后此技能失效直到你使用了九张牌。",
	psranjin: "燃尽",
	psranjin_info: "限定技，回合结束时，你可执行一个使用牌无次数限制的额外回合，此回合结束时，若你此回合杀死了其他角色，你须重新发动此技能，否则你死亡。",
};

export const characterTitle = {
	ps_shen_jiangwei: "残阳泣血",
};

export const rank = "ap";

export const rarity = "legend";
