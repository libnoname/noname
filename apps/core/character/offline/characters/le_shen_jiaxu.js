import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	le_shen_jiaxu: {
		sex: "male",
		group: "shen",
		hp: 4,
		skills: ["jxlianpo", "jxzhaoluan"],
		groupInGuozhan: "qun",
	},
};

export const skill = {
	//神贾诩
	jxlianpo: {
		init: () => {
			game.addGlobalSkill("jxlianpo_global");
		},
		onremove: () => {
			if (!game.hasPlayer(i => i.hasSkill("jxlianpo", null, null, false), true)) {
				game.removeGlobalSkill("jxlianpo_global");
			}
		},
		trigger: { global: "dieAfter" },
		filter(event, player) {
			if (lib.skill.jxlianpo.getMax(event.player).length <= 1) {
				return false;
			}
			return event.source && event.source.isIn();
		},
		forced: true,
		logTarget: "source",
		getMax: dead => {
			const curs = game.players.slice(0);
			if (get.itemtype(dead) === "player" && !curs.includes(dead)) {
				curs.push(dead);
			}
			const map = {
				zhu: curs.reduce((count, current) => {
					let num = 0;
					if (["zhu", "zhong", "mingzhong"].includes(current.identity)) {
						num++;
					}
					num += current.countMark("jxlianpo_mark_zhong");
					return num + count;
				}, 0),
				fan: curs.reduce((count, current) => {
					let num = 0;
					if (current.identity === "fan") {
						num++;
					}
					num += current.countMark("jxlianpo_mark_fan");
					return num + count;
				}, 0),
				nei: curs.reduce((count, current) => {
					let num = 0;
					if (current.identity === "nei") {
						num++;
					}
					num += current.countMark("jxlianpo_mark_nei");
					return num + count;
				}, 0),
				commoner: curs.reduce((count, current) => {
					let num = 0;
					if (current.identity === "commoner") {
						num++;
					}
					num += current.countMark("jxlianpo_mark_commoner");
					return num + count;
				}, 0),
			};
			let population = 0;
			let identities = [];
			for (const i in map) {
				const curPopulation = map[i];
				if (curPopulation >= population) {
					if (curPopulation > population) {
						identities = [];
					}
					identities.add(i);
					population = curPopulation;
				}
			}
			return identities;
		},
		group: "jxlianpo_show",
		async content(event, trigger, player) {
			const source = trigger.source;
			source.chooseDrawRecover(2, true);
		},
		mark: true,
		intro: {
			content: () =>
				`场上最大阵营为${lib.skill.jxlianpo
					.getMax()
					.map(i => {
						if (i === "zhu") {
							return "主忠";
						}
						return get.translation(`${i}2`);
					})
					.join("、")}`,
		},
		$createButton(item, type, position, noclick, node) {
			node = ui.create.identityCard(item, position, noclick);
			node.link = item;
			return node;
		},
		subSkill: {
			show: {
				trigger: { global: "roundStart" },
				filter(event, player) {
					const list = lib.config.mode_config.identity.identity.lastItem.slice();
					list.removeArray(
						game.filterPlayer().map(i => {
							let identity = i.identity;
							if (identity === "mingzhong") {
								identity = "zhong";
							}
							return identity;
						})
					);
					return list.length;
				},
				forced: true,
				async content(event, trigger, player) {
					const list = lib.config.mode_config.identity.identity.lastItem.slice();

					const needRemoved = game.filterPlayer().map(current => {
						const identity = current.identity;
						return identity === "mingzhong" ? "zhong" : identity;
					});
					list.removeArray(needRemoved).unique();

					const cards = [list, createCard];
					const title = '###炼魄：请选择一个身份###<div class="text center">你选择的身份对应的阵营角色数于本轮内视为+1</div>';
					const next = player.chooseButton([title, cards], true);

					const result = await next.forResult();
					const choice = result.links[0];
					const mark = `jxlianpo_mark_${choice}`;

					player
						.when({ global: "roundStart" }, false)
						.assign({
							firstDo: true,
						})
						.filter(evt => evt !== trigger)
						.step(async (event, trigger, player) => {
							for (const storage in player.storage) {
								if (storage.startsWith("jxlianpo_mark_")) {
									player.clearMark(storage);
								}
							}
						});

					player.addMark(mark, 1, false);
					event.videoId = lib.status.videoId++;
					const createDialog = (player, identity, id) => {
						const dialog = ui.create.dialog(`${get.translation(player)}展示了“${get.translation(`${identity}2`)}”的身份牌<br>`, "forcebutton");
						dialog.videoId = id;
						ui.create.spinningIdentityCard(identity, dialog);
					};
					game.broadcastAll(createDialog, player, choice, event.videoId);
					let color = "";
					if (choice === "zhong") {
						color = "#y";
					} else if (choice === "fan") {
						color = "#g";
					} else if (choice === "nei") {
						color = "#b";
					}
					game.log(player, "展示了", `${color}${get.translation(`${choice}2`)}`, "的身份牌");
					await game.delay(3);
					game.broadcastAll("closeDialog", event.videoId);

					return;

					function createCard(item, type, position, noclick, node) {
						return lib.skill.jxlianpo.$createButton(item, type, position, noclick, node);
					}
				},
			},
			global: {
				mod: {
					maxHandcard(player, num) {
						if (!lib.skill.jxlianpo.getMax().includes("fan")) {
							return;
						}
						return num - game.countPlayer(current => current !== player && current.hasSkill("jxlianpo"));
					},
					cardUsable(card, player, num) {
						if (card.name === "sha") {
							if (!lib.skill.jxlianpo.getMax().includes("fan")) {
								return;
							}
							return num + game.countPlayer(current => current.hasSkill("jxlianpo"));
						}
					},
					attackRange(player, num) {
						if (!lib.skill.jxlianpo.getMax().includes("fan")) {
							return;
						}
						return num + game.countPlayer(current => current.hasSkill("jxlianpo"));
					},
					cardSavable(card, player, target) {
						if (card.name === "tao" && !player.hasSkill("jxlianpo")) {
							if (!lib.skill.jxlianpo.getMax().includes("zhu")) {
								return;
							}
							if (player === target) {
								return;
							}
							return false;
						}
					},
					playerEnabled(card, player, target) {
						if (card.name === "tao" && !player.hasSkill("jxlianpo")) {
							if (!lib.skill.jxlianpo.getMax().includes("zhu")) {
								return;
							}
							if (player === target) {
								return;
							}
							return false;
						}
					},
				},
				trigger: { player: "dieAfter" },
				filter: () => !game.hasPlayer(i => i.hasSkill("jxlianpo", null, null, false), true),
				silent: true,
				forceDie: true,
				async content(event, trigger, player) {
					game.removeGlobalSkill("jxlianpo_global");
				},
			},
		},
	},
	jxzhaoluan: {
		audio: 4,
		logAudio: () => 2,
		trigger: { global: "dieBegin" },
		filter(event, player) {
			return event.getParent().name === "dying" && event.player.isIn();
		},
		limited: true,
		skillAnimation: true,
		animationColor: "metal",
		logTarget: "player",
		check(event, player) {
			if (event.source && event.source.isIn() && get.attitude(player, event.source) > 0 && player.identity === "fan") {
				return false;
			}
			return get.attitude(player, event.player) > 3.5;
		},
		async content(event, trigger, player) {
			const target = trigger.player;
			player.awakenSkill(event.name);
			trigger.cancel();
			const skills = target.getSkills(null, false, false).filter(skill => {
				const info = get.info(skill);
				if (info && !info.charlotte && !get.is.locked(skill)) {
					return true;
				}
			});
			if (skills.length) {
				await target.removeSkills(skills);
			}
			await target.gainMaxHp(3);
			const num = 3 - target.getHp(true);
			if (num > 0) {
				await target.recover(num);
			}
			target.draw(4);
			player.addSkill("jxzhaoluan_effect");
			player.markAuto("jxzhaoluan_effect", target);
		},
		ai: {
			expose: 0.5,
			threaten: 3,
		},
		subSkill: {
			effect: {
				audio: ["jxzhaoluan3.mp3", "jxzhaoluan4.mp3"],
				enable: "phaseUse",
				filter(event, player) {
					return player.getStorage("jxzhaoluan_effect").some(i => i.isIn());
				},
				filterTarget(card, player, target) {
					return !player.getStorage("jxzhaoluan_hit").includes(target);
				},
				line: false,
				locked: true,
				charlotte: true,
				promptfunc() {
					const bodies = _status.event.player.getStorage("jxzhaoluan_effect").filter(i => i.isIn());
					return `选择一名角色，你令${get.translation(bodies)}${bodies.length > 1 ? "中的一人" : ""}减1点体力上限，然后你对选择的角色造成1点伤害。`;
				},
				delay: false,
				async content(event, trigger, player) {
					const bodies = player.getStorage("jxzhaoluan_effect").filter(target => target.isIn());

					let result;
					if (bodies.length === 1) {
						result = { bool: true, targets: bodies };
					} else {
						result = await player
							.chooseTarget("兆乱：请选择被减上限的傀儡", true, (card, player, target) => get.event().targets.includes(target))
							.set("targets", bodies)
							.set("ai", target => 8 - get.attitude(_status.event.player, target))
							.forResult();
					}

					if (!result.bool) {
						return;
					}

					const target = result.targets[0];
					player.line(target);
					await target.loseMaxHp();
					await game.delayex();

					player.line(target);
					await event.targets[0].damage();
					if (!player.storage.jxzhaoluan_hit) {
						player.when("phaseUseAfter").step(async (event, trigger, player) => {
							delete player.storage.jxzhaoluan_hit;
						});
					}
					player.markAuto("jxzhaoluan_hit", event.targets);
				},
				ai: {
					order: 9,
					result: {
						player(player) {
							const bodies = player.getStorage("jxzhaoluan_effect").filter(i => i.isIn());
							let body;
							if (bodies.length === 1) {
								body = bodies[0];
							} else {
								body = bodies.sort((a, b) => get.attitude(player, a) - get.attitude(player, b))[0];
							}
							if (get.attitude(player, body) > 4 && !body.isDamaged() && body.getHp() <= 2) {
								return -10;
							}
							return 0;
						},
						target(player, target) {
							return Math.sign(get.damageEffect(target, player, target));
						},
					},
				},
			},
		},
	},
};

export const translate = {
	le_shen_jiaxu: "神贾诩",
	le_shen_jiaxu_prefix: "神",
	jxlianpo: "炼魄",
	jxlianpo_info: "锁定技。①若场上最大阵营为：反贼，其他角色的手牌上限-1，所有角色使用【杀】的次数上限和攻击范围+1；主忠，其他角色不能对其以外的角色使用【桃】。若有多个最大阵营，其他角色死亡后，来源摸两张牌或回复1点体力。②每轮开始时，你展示一张未加入游戏或已死亡角色的身份牌，本轮视为该身份对应阵营的角色数+1。",
	jxzhaoluan: "兆乱",
	jxzhaoluan_info: `限定技，一名角色死亡前，若其此次进入过濒死状态，你可以取消之，令其加3点体力上限并失去所有非锁定技，回复体力至3点，摸四张牌。然后你获得如下效果：出牌阶段，你可以令一名成为过你此技能目标的角色减1点体力上限，然后对一名此阶段未以此法选择过的角色造成1点伤害。`,
};

export const characterTitle = {
	le_shen_jiaxu: "倒悬云衢",
};

export const characterFilter = {
	le_shen_jiaxu(mode) {
		return mode == "identity" && _status.mode != "purple";
	},
};

export const rank = "a";

export const rarity = "legend";
