import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	re_nanhualaoxian: {
		sex: "male",
		group: "qun",
		hp: 4,
		skills: ["gongxiu", "jinghe"],
		names: "庄|周",
	},
};

export const skill = {
	//南华老仙
	jinghe: {
		audio: 2,
		enable: "phaseUse",
		filter(event, player) {
			return !player.hasSkill("jinghe_clear");
		},
		selectCard() {
			if (ui.selected.targets.length) {
				return [ui.selected.targets.length, 4];
			}
			return [1, 4];
		},
		selectTarget() {
			return ui.selected.cards.length;
		},
		filterTarget: true,
		filterCard(card) {
			if (ui.selected.cards.length) {
				const name = get.name(card);
				for (const selectedCard of ui.selected.cards) {
					if (get.name(selectedCard) === name) {
						return false;
					}
				}
			}
			return true;
		},
		check(card) {
			const player = _status.event.player;
			if (game.countPlayer(current => get.attitude(player, current) > 0) > ui.selected.cards.length) {
				return 1;
			}
			return 0;
		},
		position: "h",
		complexCard: true,
		discard: false,
		lose: false,
		delay: false,
		multitarget: true,
		multiline: true,
		async content(event, trigger, player) {
			const { cards, targets } = event;
			const showEvent = player.showCards(cards, `${get.translation(player)}发动了【经合】`);
			const skills = lib.skill.jinghe.derivation.randomGets(4);
			player.addTempSkill("jinghe_clear", { player: "phaseBegin" });
			targets.sortBySeat();
			await showEvent;
			for (const target of targets) {
				const result = await target
					.chooseControl({
						controls: [...skills, "cancel2"],
						choiceList: skills.map(skill => `<div class="skill">【${get.translation(lib.translate[`${skill}_ab`] || get.translation(skill).slice(0, 2))}】</div><div>${get.skillInfoTranslation(skill, player, false)}</div>`),
						displayIndex: false,
						prompt: "选择获得一个技能",
					})
					.forResult();
				const skill = result.control;
				if (skill !== "cancel2") {
					skills.remove(skill);
					await target.addAdditionalSkills(`jinghe_${player.playerid}`, skill, true);
				}
				if (target !== game.me && !target.isOnline2()) {
					await game.delayx();
				}
			}
		},
		ai: {
			threaten: 3,
			order: 10,
			result: {
				target: 1,
			},
		},
		derivation: ["releiji", "rebiyue", "new_retuxi", "remingce", "xinzhiyan", "nhyinbing", "nhhuoqi", "nhguizhu", "nhxianshou", "nhlundao", "nhguanyue", "nhyanzheng"],
		subSkill: {
			clear: {
				onremove(player) {
					game.countPlayer(current => current.removeAdditionalSkills(`jinghe_${player.playerid}`));
				},
			},
		},
	},
	gongxiu: {
		audio: 2,
		trigger: { player: "phaseJieshuBegin" },
		filter(event, player) {
			return player.hasSkill("jinghe_clear");
		},
		async cost(event, trigger, player) {
			const list1 = [];
			const list2 = [];
			let addIndex = 0;
			const choices = [];
			for (const current of game.filterPlayer()) {
				if (current.additionalSkills[`jinghe_${player.playerid}`]) {
					list1.push(current);
				} else {
					list2.push(current);
				}
			}
			list1.sortBySeat();
			if (list1.length) {
				choices.push(`令${get.translation(list1)}${list1.length > 1 ? "各" : ""}摸一张牌`);
			} else {
				addIndex++;
			}
			list2.sortBySeat();
			if (list2.length) {
				choices.push(`令${get.translation(list2)}${list2.length > 1 ? "各" : ""}弃置一张手牌`);
			}
			const result = await player
				.chooseControl({
					controls: ["cancel2"],
					choiceList: choices,
					prompt: get.prompt("gongxiu"),
					ai: () => {
						if (list2.filter(current => get.attitude(player, current) <= 0 && !current.hasSkillTag("noh")).length - list1.length > 1) {
							return 1 - addIndex;
						}
						return 0;
					},
				})
				.forResult();
			if (result.control === "cancel2") {
				event.result = { bool: false };
				return;
			}
			const discard = result.index + addIndex !== 0;
			event.result = {
				bool: true,
				targets: discard ? list2 : list1,
				cost_data: discard,
			};
		},
		async content(event, trigger, player) {
			if (event.cost_data) {
				const discardEvents = event.targets.map(current =>
					current.chooseToDiscard({
						position: "h",
						forced: true,
					})
				);
				await Promise.all(discardEvents);
				return;
			}
			await game.asyncDraw(event.targets);
			await game.delayx();
		},
		ai: {
			combo: "jinghe",
		},
	},
	nhyinbing: {
		trigger: { source: "damageBefore" },
		forced: true,
		filter(event, player) {
			return event.card && event.card.name === "sha";
		},
		async content(event, trigger, player) {
			trigger.cancel();
			await trigger.player.loseHp(trigger.num);
		},
		group: "nhyinbing_draw",
		subSkill: {
			draw: {
				trigger: { global: "loseHpAfter" },
				forced: true,
				filter(event, player) {
					return player !== event.player;
				},
				async content(event, trigger, player) {
					await player.draw();
				},
			},
		},
		ai: {
			jueqing: true,
		},
	},
	nhhuoqi: {
		enable: "phaseUse",
		usable: 1,
		filter(event, player) {
			return player.hasCards("he");
		},
		position: "he",
		filterCard: true,
		filterTarget(card, player, target) {
			return target.isMinHp();
		},
		check(card) {
			return 7 - get.value(card);
		},
		async content(event, trigger, player) {
			await event.target.recover();
			await event.target.draw();
		},
		ai: {
			order: 1,
			tag: {
				draw: 1,
				recover: 1,
			},
			result: {
				target(player, target) {
					if (target.isDamaged()) {
						return 3;
					}
					if (ui.selected.cards.length) {
						return 0;
					}
					return 1;
				},
			},
		},
	},
	nhguizhu: {
		trigger: { global: "dying" },
		usable: 1,
		logTarget: "player",
		frequent: true,
		async content(event, trigger, player) {
			await player.draw(2);
		},
	},
	nhxianshou: {
		enable: "phaseUse",
		usable: 1,
		filterTarget: true,
		async content(event, trigger, player) {
			await event.target.draw(event.target.isHealthy() ? 2 : 1);
		},
		ai: {
			order: 1,
			tag: {
				draw: 1,
			},
			result: {
				target(player, target) {
					return target.isHealthy() ? 2 : 0.5;
				},
			},
		},
	},
	nhlundao: {
		trigger: { player: "damageEnd" },
		filter(event, player) {
			return event.source && player !== event.source && player.countCards("h") !== event.source.countCards("h");
		},
		logTarget: "source",
		check(event, player) {
			return player.countCards("h") < event.source.countCards("h") || get.effect(event.source, { name: "guohe_copy2" }, player, player) > 0;
		},
		async content(event, trigger, player) {
			if (player.countCards("h") > trigger.source.countCards("h")) {
				await player.draw();
			} else {
				await player.discardPlayerCard({ target: trigger.source, position: "he", forced: true });
			}
		},
	},
	nhguanyue: {
		trigger: { player: "phaseJieshuBegin" },
		frequent: true,
		async content(event, trigger, player) {
			const cards = get.cards(2, true);
			const result = await player
				.chooseButton(["观月：选择获得一张牌", cards.slice(0)], true)
				.set("ai", function (button) {
					return get.value(button.link, _status.event.player);
				})
				.forResult();
			if (result.bool && result.links?.length) {
				await player.gain(result.links, "gain2");
			}
		},
	},
	nhyanzheng: {
		trigger: { player: "phaseZhunbeiBegin" },
		direct: true,
		filter(event, player) {
			return player.hasCards("h");
		},
		async content(event, trigger, player) {
			const num = player.countCards("h") - 1;
			const goon = game.countPlayer(current => get.damageEffect(current, player, player) > 0) >= Math.min(3, num);
			const cardResult = await player
				.chooseCard({
					position: "h",
					prompt: get.prompt("nhyanzheng"),
					ai: card => {
						if (_status.event.goon) {
							return Math.max(1, get.value(card));
						}
						return 0;
					},
				})
				.set("goon", goon)
				.forResult();
			if (!cardResult.bool) {
				return;
			}
			player.logSkill("nhyanzheng");
			const cards = player.getCards("h", card => card !== cardResult.cards[0] && lib.filter.cardDiscardable(card, player, "nhyanzheng"));
			if (!cards.length) {
				return;
			}
			await player.discard({ cards });
			const targetNum = Math.min(cards.length, game.countPlayer());
			const targetResult = await player
				.chooseTarget({
					selectTarget: [1, targetNum],
					forced: true,
					prompt: `对${targetNum > 1 ? "至多" : ""}${get.cnNumber(targetNum)}名角色造成1点伤害`,
					ai: target => {
						const player = _status.event.player;
						return get.damageEffect(target, player, player);
					},
				})
				.forResult();
			if (!targetResult.bool) {
				return;
			}
			const targets = targetResult.targets.sortBySeat();
			player.line(targets, "green");
			for (const target of targets) {
				await target.damage();
			}
		},
	},
};

export const translate = {
	re_nanhualaoxian: "南华老仙",
	gongxiu: "共修",
	gongxiu_info: `结束阶段，若你本回合内发动过${get.poptip("jinghe")}，则你选择一项：①令所有本回合内成为过${get.poptip("jinghe")}目标的角色各摸一张牌；②令所有本回合内未成为过${get.poptip("jinghe")}目标的角色各弃置一张手牌。`,
	jinghe: "经合",
	jinghe_info: `每回合限一次，出牌阶段，你可以展示至多四张牌名各不相同的手牌并选择等量的角色。系统从“写满技能的天书”（${["releiji", "rebiyue", "new_retuxi", "remingce", "xinzhiyan", "nhyinbing", "nhhuoqi", "nhguizhu", "nhxianshou", "nhlundao", "nhguanyue", "nhyanzheng"].map(skill => get.poptip(skill)).join("、")} ）中随机选择四个技能，然后这些角色依次选择获得其中的一个直到你的下回合开始。`,
	nhyinbing: "阴兵",
	nhyinbing_info: "锁定技，你使用的【杀】造成伤害改为失去体力。其他角色失去体力后，你摸一张牌。",
	nhhuoqi: "活气",
	nhhuoqi_info: "出牌阶段限一次，你可以弃置一张牌，然后令体力值最少的一名角色回复1点体力并摸一张牌。",
	nhguizhu: "鬼助",
	nhguizhu_info: "一名角色进入濒死状态时，你可以摸两张牌（每回合限一次）。",
	nhxianshou: "仙授",
	nhxianshou_info: "出牌阶段限一次，你可以选择一名角色令其摸一张牌。若其未受伤，则多摸一张。",
	nhlundao: "论道",
	nhlundao_info: "当你受到伤害后，若伤害来源比你手牌多，你可以弃置其一张牌；若伤害来源比你手牌少，你摸一张牌。",
	nhguanyue: "观月",
	nhguanyue_info: "结束阶段，你可以观看牌堆顶两张牌，然后获得其中一张，另一张放回牌堆顶。",
	nhyanzheng: "言政",
	nhyanzheng_info: "准备阶段，若你的手牌数大于1，你可以保留一张手牌并弃置其余的牌，然后选择至多等于弃牌数量的角色，对这些角色各造成1点伤害。",
	"#gongxiu1": "福祸与共，业山可移。",
	"#gongxiu2": "修行退智，遂之道也。",
	"#jinghe1": "大哉乾元，万物资始。",
	"#jinghe2": "无极之外，复无无极。",
	"#re_nanhualaoxian:die": "道亦有穷时……",
};

export const characterTitle = {
	re_nanhualaoxian: "仙人指路",
};

export const rank = "am";

export const rarity = "legend";
