import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	shen_sunce: {
		sex: "male",
		group: "shen",
		hp: 1,
		maxHp: 6,
		skills: ["yingba", "scfuhai", "pinghe"],
		groupInGuozhan: "wu",
	},
};

export const skill = {
	//神孙策
	yingba: {
		audio: 2,
		mod: {
			aiOrder(player, card, num) {
				if (num > 0 && _status.event && _status.event.type === "phase" && get.tag(card, "recover")) {
					if (player.needsToDiscard()) {
						return num / 3;
					}
					return 0;
				}
			},
			targetInRange(card, player, target) {
				if (target.hasMark("yingba_mark")) {
					return true;
				}
			},
			/*cardUsableTarget(card, player, target) {
				if (target.hasMark("yingba_mark")) {
					return Infinity;
				}
			},*/
		},
		enable: "phaseUse",
		usable: 1,
		filter(event, player) {
			return game.hasPlayer(current => get.info("yingba").filterTarget(null, player, current));
		},
		filterTarget(card, player, target) {
			return target !== player && target.maxHp > 1;
		},
		async content(event, trigger, player) {
			const { target } = event;
			await target.loseHp();
			if (target?.isIn()) {
				await target.loseMaxHp();
				target.addSkill("yingba_mark");
				target.addMark("yingba_mark", 1);
			}
			await player.loseMaxHp();
		},
		locked: false,
		//group: "yingba_limit",
		ai: {
			threaten(player, target) {
				if (player === target || player.isDamaged() || get.attitude(player, target) > 0) {
					return 1;
				}
				return 8 / player.maxHp;
			},
			order: 11,
			result: {
				player(player, target) {
					if (player.maxHp === 1) {
						return -2.5;
					}
					return -0.25;
				},
				target(player, target) {
					if (target.isHealthy()) {
						return -2;
					}
					if (!target.hasMark("yingba_mark")) {
						return -1;
					}
					return -0.2;
				},
			},
		},
		subSkill: {
			limit: {
				silent: true,
				trigger: { player: "useCard1" },
				filter(event, player) {
					return event.targets?.some(target => target.hasMark("yingba_mark")) && event.addCount != false;
				},
				async content(event, trigger, player) {
					trigger.addCount = false;
					const stat = player.getStat().card,
						name = trigger.card.name;
					if (typeof stat[name] === "number") {
						stat[name]--;
					}
				},
			},
			mark2: { charlotte: true, onremove: true },
			mark: {
				marktext: "定",
				intro: {
					name: "平定",
					content(storage, player) {
						const num = player.countMark("yingba_mark2");
						return `<li>当前拥有${storage}个平定标记且每回合使用的前${storage}张牌不能指定拥有〖英霸〗的角色<li>本回合已使用${num}张牌`;
					},
					onunmark: true,
				},
				init(player, skill) {
					if (player.hasHistory("useCard")) {
						player.addTempSkill("yingba_mark2");
						player.addMark("yingba_mark2", player.countHistory("useCard"), false);
					}
				},
				onremove: true,
				charlotte: true,
				mod: {
					playerEnabled(card, player, target) {
						if (!target.hasSkill("yingba", null, false, false) || !player.hasMark("yingba_mark")) {
							return;
						}
						const num = player.countMark("yingba_mark2");
						if (num < player.countMark("yingba_mark")) {
							return false;
						}
					},
				},
				silent: true,
				popup: false,
				firstDo: true,
				trigger: { player: "useCard1" },
				async content(event, trigger, player) {
					player.addTempSkill("yingba_mark2");
					player.addMark("yingba_mark2", 1, false);
					player.markSkill(event.name);
				},
			},
		},
	},
	scfuhai: {
		audio: 2,
		trigger: { player: "useCardToPlayered" },
		forced: true,
		filter(event, player) {
			return event.target.hasMark("yingba_mark");
		},
		logTarget: "target",
		async content(event, trigger, player) {
			trigger.getParent().directHit.add(trigger.target);
			if (player.getHistory("gain", evt => evt.getParent(2).name === "scfuhai").length < 3) {
				await player.draw();
			}
		},
		group: ["scfuhai_die"],
		ai: {
			directHit_ai: true,
			skillTagFilter(player, tag, arg) {
				return arg && arg.target && arg.target.hasMark("yingba_mark");
			},
			combo: "yingba",
		},
		subSkill: {
			usea: {
				audio: "scfuhai",
				trigger: { player: "useCardAfter" },
				forced: true,
				filter(event, player) {
					return lib.skill.scfuhai_usea.logTarget(event, player).length > 0;
				},
				logTarget(event, player) {
					return event.targets.filter(target => target.hasMark("yingba_mark")).sortBySeat();
				},
				async content(event, trigger, player) {
					let num = 0;
					for (const target of trigger.targets) {
						const numx = target.countMark("yingba_mark");
						if (numx) {
							num += numx;
							target.clearMark("yingba_mark");
						}
					}
					if (num) {
						await player.gainMaxHp(num);
					}
				},
			},
			die: {
				audio: "scfuhai",
				trigger: { global: "die" },
				forced: true,
				filter(event, player) {
					return event.player.hasMark("yingba_mark");
				},
				async content(event, trigger, player) {
					const num = trigger.player.countMark("yingba_mark");
					await player.gainMaxHp(num);
					await player.draw(num);
				},
			},
		},
	},
	pinghe: {
		derivation: "yingba",
		audio: 2,
		mod: {
			maxHandcardBase(player) {
				return player.maxHp;
			},
		},
		trigger: { player: "damageBegin4" },
		forced: true,
		filter(event, player) {
			return event.source && event.source !== player && player.maxHp > 1 && player.hasCards("h");
		},
		async content(event, trigger, player) {
			trigger.cancel();
			await player.loseMaxHp();
			if (!player.hasCards("h")) {
				return;
			}
			const result = await player
				.chooseCardTarget({
					prompt: "冯河：将一张手牌交给一名其他角色或重铸一张手牌",
					filterCard: true,
					forced: true,
					filterTarget: lib.filter.notMe,
					selectTarget: [0, 1],
					position: "h",
					filterOk() {
						if (!ui.selected.cards?.length) return false;
						if (ui.selected.targets?.length) return true;
						const card = ui.selected.cards[0];
						return lib.filter.cardRecastable(card, get.player());
					},
					ai1(card) {
						const player = get.player();
						if (get.tag(card, "recover") && !game.hasPlayer(current => get.attitude(current, player) > 0 && !current.hasSkillTag("nogain"))) {
							return 0;
						}
						return 1 / Math.max(0.1, get.value(card));
					},
					ai2(target) {
						const player = get.player();
						if (game.hasPlayer(current => current != player && get.attitude(player, current) > 0)) {
							return (Math.random() >= 0.5 ? 0 : 1) * get.attitude(player, target);
						}
						return 0;
					},
				})
				.forResult();
			if (result?.bool && result.cards?.length) {
				const { targets, cards } = result;
				if (targets?.length) {
					player.line(targets, "green");
					await player.give(cards, targets[0]);
				} else {
					await player.recast(cards);
				}
				if (trigger.source?.isIn() && player.hasSkill("yingba", null, false, false)) {
					trigger.source.addSkill("yingba_mark");
					trigger.source.addMark("yingba_mark", 1);
				}
			}
		},
		ai: {
			maixie_defend: true,
			effect: {
				target(card, player, target) {
					if (player !== target && target.maxHp > 1 && target.countCards("h") > 0) {
						if (get.tag(card, "damage") && target.hasSkill("yingba")) {
							let damage = 1.6;
							if (target.isHealthy()) {
								damage += 1.6;
							}
							if (game.hasPlayer(cur => cur !== target && get.attitude(target, cur) > 0)) {
								damage -= 0.9;
							}
							return [0, -damage, 0, -0.4];
						}
						if (card.name === "tiesuo") {
							return 0.4;
						}
					}
					if (get.tag(card, "recover") && _status.event.type === "phase" && !player.needsToDiscard()) {
						return 0;
					}
				},
			},
		},
	},
};

export const translate = {
	shen_sunce: "神孙策",
	shen_sunce_prefix: "神",
	yingba: "英霸",
	yingba_info: "①出牌阶段限一次，你可令一名体力上限大于1的其他角色，令其失去1点体力、减少1点体力上限并获得1枚“平定”标记，然后你减少1点体力上限。②你对拥有“平定”标记的角色使用牌没有距离限制。拥有“平定”标记的角色每回合前X张牌不能指定你为目标（X为其拥有的“平定”标记数）。",
	scfuhai: "覆海",
	scfuhai_info: "锁定技。①当你使用牌指定目标后，若目标角色有“平定”标记，则其不可响应此牌。若你本回合内以此法得到的牌数小于3，则你摸一张牌。②拥有“平定”标记的角色死亡时，你增加X点体力上限并摸X张牌（X为其拥有的“平定”标记数）。",
	pinghe: "冯河",
	pinghe_info: `锁定技。①你的手牌上限基数等于体力上限。②当你受到其他角色造成的伤害时，若你有手牌且你的体力上限大于1，则你防止此伤害，减1点体力上限并选择一项：1.将一张手牌交给一名其他角色；2.重铸一张手牌。然后若你拥有技能${get.poptip("yingba")}，令伤害来源获得1个“平定”标记。`,
	"#yingba1": "从我者可免，拒我者难容！",
	"#yingba2": "卧榻之侧，岂容他人鼾睡！",
	"#scfuhai1": "翻江复蹈海，六合定乾坤！",
	"#scfuhai2": "力攻平江东，威名扬天下！",
	"#pinghe1": "不过胆小鼠辈，吾等有何惧哉！",
	"#pinghe2": "只可得胜而返，岂能败战而归！",
	"#shen_sunce:die": "无耻小人！竟敢暗算于我……",
};

export const characterTitle = {
	shen_sunce: "踞江鬼雄",
};

export const rank = "a";

export const rarity = "legend";
