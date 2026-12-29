import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	huan_noname: {
		sex: "female",
		group: "qun",
		hp: 4,
		skills: ["noname_gongchuang", "huan_duocai", "noname_changeGroup"],
		names: "null|无",
	},
};

export const skill = {
	//幻小无
	noname_gongchuang: {
		forced: true,
		trigger: { player: "phaseZhunbeiBegin" },
		logTarget: () => game.filterPlayer().sortBySeat(),
		async content(event, trigger, player) {
			const { targets } = event;
			await game.doAsyncInOrder(targets, async target => {
				const cards = target.getCards("he");
				let result;
				if (!cards?.length) {
					result = { bool: false };
				} else {
					result = await target
						.chooseToGive(player, "he", `共创：是否交给${get.translation(player)}一张牌否则令其获得2枚“漏洞”（至多24枚）`)
						.set("ai", card => {
							const { sourcex, player } = get.event();
							const att = get.attitude(player, sourcex);
							if (sourcex == player) {
								if (get.position(card) == "e") {
									return -get.value(card, player);
								}
								return 0;
							}
							if (att > 0) {
								return get.value(card, sourcex) - 4;
							}
							return 5 - get.value(card, player);
						})
						.set("sourcex", player)
						.forResult();
				}
				if (!result?.bool) {
					get.info(event.name).addMark(player, 2);
					target.chat("不给！");
					await game.delayx();
				}
			});
			const give_map = new Map();
			const assigned = [];
			if (_status.connectMode) {
				game.broadcastAll(function () {
					_status.noclearcountdown = true;
				});
			}
			while (assigned.length < 4 && player.hasCard(card => !card.hasGaintag("noname_gongchuang_assigned"), "he")) {
				const result = await player
					.chooseCardTarget({
						prompt: `共创：你可以分配至多四张牌，请选择要分配的卡牌和目标`,
						filterCard(card) {
							if (card.hasGaintag("noname_gongchuang_assigned")) {
								return false;
							}
							return true;
						},
						selectCard: [1, 4 - assigned.length],
						filterTarget: true,
						position: "he",
						ai1: card => {
							if (!ui.selected.cards.length) {
								return 1;
							}
							return 0;
						},
						ai2: target => {
							const player = get.player(),
								card = ui.selected.cards[0];
							const val = target.getUseValue(card);
							if (val > 0) {
								return val * get.attitude(player, target) * 2;
							}
							return get.value(card, target) * get.attitude(player, target);
						},
					})
					.forResult();
				if (result?.bool && result.cards?.length && result.targets?.length) {
					const {
						cards,
						targets: [target],
					} = result;
					player.addGaintag(cards, "noname_gongchuang_assigned");
					assigned.addArray(cards);
					give_map.set(target, (give_map.get(target) || []).concat(cards));
				} else {
					break;
				}
			}
			if (_status.connectMode) {
				game.broadcastAll(function () {
					delete _status.noclearcountdown;
					game.stopCountChoose();
				});
			}
			player.line(Array.from(give_map.keys()), "green");
			for (const target of Array.from(give_map.keys()).sortBySeat()) {
				game.log(target, "从", player, `获得了${get.cnNumber(give_map.get(target).length)}张牌`);
			}
			const cards = Array.from(give_map.values()).flat();
			await game
				.loseAsync({
					gain_list: Array.from(give_map.entries()),
					giver: player,
					player: player,
					cards: cards,
					animate: "giveAuto",
				})
				.setContent("gaincardMultiple");
			if (cards.length >= 2) {
				player.addTempSkill(`${event.name}_directHit`);
			}
			if (cards.length >= 4) {
				player.addTempSkill(`${event.name}_draw`);
			}
		},
		addMark(player, num) {
			num = Math.min(num, 24 - player.countMark("noname_gongchuang"));
			if (num > 0) {
				player.addMark("noname_gongchuang", num);
			}
		},
		removeMark(player, num) {
			player.removeMark("noname_gongchuang", num);
		},
		markimage: "image/card/noname_bug.png",
		intro: {
			name: "共创（漏洞）",
			name2: "漏洞",
			markcount: "mark",
			content: "mark",
		},
		subSkill: {
			assigned: {
				name: "已分配",
			},
			directHit: {
				charlotte: true,
				priority: 10,
				forced: true,
				popup: false,
				trigger: {
					player: "useCard",
				},
				async content(event, trigger, player) {
					game.log(trigger.card, "不可响应");
					trigger.directHit.addArray(game.players.concat(game.dead));
				},
				ai: {
					directHit_ai: true,
					skillTagFilter(player, tag, arg) {
						return;
					},
				},
			},
			draw: {
				charlotte: true,
				trigger: {
					player: "useCard",
				},
				priority: 9,
				forced: true,
				async content(event, trigger, player) {
					await player.draw("nodelay");
				},
			},
		},
	},
	huan_duocai: {
		enable: "phaseUse",
		filter(event, player) {
			return player.countMark("noname_gongchuang") >= 4;
		},
		getSkills(player, target) {
			const skills = target.getSkills(null, false, false).filter(skill => {
				const info = get.info(skill);
				if (!info || info.charlotte || (info.unique && !info.gainable) || player.hasSkill(skill, null, false, false)) {
					return false;
				}
				return true;
			});
			return skills;
		},
		filterTarget(card, player, target) {
			return target != player && get.info("huan_duocai").getSkills(player, target).length;
		},
		async content(event, trigger, player) {
			get.info("noname_gongchuang").removeMark(player, 4);
			const { target } = event;
			const skills = get.info(event.name).getSkills(player, target);
			let result;
			if (skills.length == 1) {
				result = { bool: true, links: skills };
			} else {
				result = await player
					.chooseButton([`多彩：获得${get.translation(target)}的一个技能`, [skills, "skill"]], true)
					.set("ai", button => get.skillRank(button.link, "inout"))
					.forResult();
			}
			const { links } = result;
			if (links?.length) {
				const [skill] = links;
				player.flashAvatar(event.name, target.name);
				await player.addAdditionalSkills(`${event.name}_${target.playerid}`, skill, true);
				if (!get.info(skill).persevereSkill) {
					target.markAuto(`${event.name}_blocker`, skill);
				}
				target.addTempSkill(`${event.name}_blocker`, { player: "phaseAfter" });
			}
		},
		ai: {
			order: 7,
			result: { target: -1 },
			combo: "noname_gongchuang",
		},
		group: ["huan_duocai_target", "huan_duocai_damage"],
		subSkill: {
			target: {
				trigger: { target: "useCardToTarget" },
				filter(event, player) {
					return event.player != player && player.countMark("noname_gongchuang") > 0;
				},
				logTarget: "player",
				prompt2: (event, player) => `移去1枚“漏洞”令${get.translation(event.card)}对你无效`,
				check(event, player) {
					return get.effect(player, event.card, event.player, player) < 0;
				},
				async content(event, trigger, player) {
					get.info("noname_gongchuang").removeMark(player, 1);
					game.log(trigger.card, "对", player, "无效");
					trigger.getParent().excluded.add(player);
				},
			},
			damage: {
				trigger: { player: "damageEnd" },
				filter(event, player) {
					return event.source?.isIn();
				},
				logTarget: "source",
				prompt2(event, player) {
					return `对其发动一次〖共创〗`;
				},
				check: () => true,
				async content(event, trigger, player) {
					const next = game.createEvent("noname_gongchuang");
					next.player = player;
					next.targets = event.targets;
					next.setContent(get.info("noname_gongchuang").content);
					player.logSkill("noname_gongchuang", event.targets);
					await next;
				},
			},
			blocker: {
				charlotte: true,
				init(player, skill) {
					player.addSkillBlocker(skill);
				},
				onremove(player, skill) {
					delete player.storage[skill];
					player.removeSkillBlocker(skill);
					game.players.forEach(target => target.removeAdditionalSkills(`huan_duocai_${player.playerid}`));
				},
				skillBlocker(skill, player) {
					return player.getStorage("huan_duocai_blocker").includes(skill);
				},
				markimage: "image/card/noname_blocker.png",
				mark: true,
				intro: {
					content: (storage, player, skill) => (storage?.length ? `失效技能：${get.translation(storage)}` : "无失效技能"),
				},
			},
		},
	},
	noname_changeGroup: {
		charlotte: true,
		forced: true,
		popup: false,
		trigger: {
			player: ["changeHp", "enterGame"],
			global: "phaseBefore",
		},
		filter(event, player) {
			if (event.name != "changeHp") {
				return event.name != "phase" || game.phaseNumber == 0;
			}
			return event.player.getHp() > 0;
		},
		async content(event, trigger, player) {
			const list = ["wu", "wei", "shu", "qun"];
			const hp = player.getHp();
			if (hp > 0 && hp < 5) {
				const group = list[hp - 1];
				if (player.group != group) {
					await player.changeGroup(group);
				}
			}
			if (hp > 4 && player.group != "shen") {
				await player.changeGroup("shen");
			}
		},
	},
};

export const translate = {
	huan_noname: "幻小无",
	huan_noname_prefix: "幻",
	noname_gongchuang: "共创",
	noname_gongchuang_info: "锁定技，准备阶段，所有角色依次选择：1.交给你一张牌；2.令你获得2枚“漏洞”（至多24枚）。然后你交给任意名角色至多四张牌，若牌数不小于2/4，本回合你使用牌时不可被响应/摸一张牌。",
	huan_duocai: "多彩",
	huan_duocai_info: `出牌阶段，你可弃置4枚“漏洞”，获得一名其他角色的一个技能，其该技能失效，效果直至其下回合结束。当其他角色使用牌指定你为目标时，你可弃置1枚“漏洞”取消之。当你受到伤害后，你可视为对伤害来源发动一次${get.poptip("noname_gongchuang")}。`,
};

export const characterIntro = {
	huan_noname: "小无全新版本正式登场！<br>感谢大家的共同创作，共同发展，为大家带来多姿多彩的无名杀！<br>特别鸣谢：<br>代码：星语<br>原画，整合：空酱<br>小无形象及技能设计：李玉品(李木子)",
};
