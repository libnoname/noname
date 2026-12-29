import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	sp_zhujun: {
		sex: "male",
		group: "qun",
		hp: 4,
		skills: ["xinyangjie", "xinjuxiang", "houfeng"],
	},
};

export const skill = {
	//朱儁
	yangjie: {
		audio: 2,
		group: ["yangjie_add"],
		enable: "phaseUse",
		prompt: "摸一张牌并与一名其他角色进行拼点",
		usable: 1,
		filter(event, player) {
			return !player.hasSkillTag("noCompareSource");
		},
		filterTarget(card, player, target) {
			return target !== player && target.hasCards("h") && !target.hasSkillTag("noCompareTarget");
		},
		async content(event, trigger, player) {
			const target = event.target;
			await player.draw();
			if (!player.canCompare(target)) {
				return;
			}
			const result = await player.chooseToCompare(target).set("small", true).forResult();
			if (result.bool) {
				return;
			}
			const cards = [result.player, result.target].filterInD("d");
			if (!cards.length || !game.hasPlayer(current => current !== player && current !== target)) {
				return;
			}
			event.cards = cards;
			const result2 = await player
				.chooseTarget({
					prompt: "请选择一名角色",
					prompt2: `令其获得${get.translation(cards)}，且视为对${get.translation(target)}使用一张火【杀】`,
					filterTarget(card, player, target) {
						return target !== player && target !== get.event().getParent()?.target;
					},
					ai(target) {
						const player = get.player();
						const evt = get.event().getParent();
						if (evt == null) {
							return 0;
						}
						const cards = evt.cards;
						const target2 = evt.target;
						const val = get.value(cards, target) * get.attitude(player, target);
						if (val <= 0) {
							return 0;
						}
						return val + (target.canUse({ name: "sha", nature: "fire", isCard: true }, target2, false) ? get.effect(target2, { name: "sha", nature: "fire", isCard: true }, target, player) : 0);
					},
				})
				.forResult();
			if (!result2?.bool || !result2.targets?.length) {
				return;
			}
			const source = result2.targets[0];
			event.source = source;
			player.line(source);
			await source.gain({
				cards,
				animate: "gain2",
			});
			const card = get.autoViewAs({ name: "sha", nature: "fire", isCard: true });
			if (target.isIn() && source.isIn() && source.canUse(card, target, false)) {
				await source.useCard({
					card,
					targets: [target],
					addCount: false,
				});
			}
		},
		subSkill: {
			add: {
				trigger: { player: "compare" },
				forced: true,
				popup: false,
				filter(event, player) {
					return event.getParent()?.name === "yangjie" && event.num1 > 1 && player.isDamaged();
				},
				async content(event, trigger, player) {
					const num = player.getDamagedHp();
					game.log(player, "的拼点牌点数-", num);
					trigger.num1 = Math.max(1, trigger.num1 - num);
				},
			},
		},
		ai: {
			order: 3,
			result: { target: -1.5 },
		},
	},
	zjjuxiang: {
		audio: 2,
		trigger: { global: "dyingAfter" },
		logTarget: "player",
		limited: true,
		skillAnimation: true,
		animationColor: "thunder",
		filter(event, player) {
			return event.player !== player && event.player.isIn();
		},
		check(event, player) {
			return get.damageEffect(event.player, player, player) > 0;
		},
		async content(event, trigger, player) {
			player.awakenSkill(event.name);
			await trigger.player.damage();
			if (trigger.player.maxHp > 0) {
				await player.draw(trigger.player.maxHp);
			}
		},
		ai: { expose: 10 },
	},
	xinyangjie: {
		audio: "yangjie",
		enable: "phaseUse",
		filter(event, player) {
			return game.hasPlayer(target => player.canCompare(target));
		},
		filterTarget(card, player, target) {
			return player.canCompare(target);
		},
		usable: 1,
		async content(event, trigger, player) {
			const target = event.target;
			const result = await player.chooseToCompare(target).set("small", true).forResult();
			if (result.bool) {
				return;
			}
			if (!game.hasPlayer(current => current !== player && current !== target && current.canUse({ name: "sha", nature: "fire", isCard: true }, target, false))) {
				return;
			}
			const result2 = await player
				.chooseTarget({
					prompt: "佯解：是否选择另一名其他角色？",
					prompt2: `令其视为对${get.translation(target)}使用一张火【杀】`,
					filterTarget(card, player, target) {
						const evt = get.event().getParent();
						if (evt == null) {
							return false;
						}
						return target !== player && target !== evt.target;
					},
					ai(target) {
						const player = get.player();

						const evt = get.event().getParent();
						if (evt == null) {
							return 0;
						}
						const target2 = evt.target;
						return get.effect(target2, { name: "sha", nature: "fire", isCard: true }, target, player);
					},
				})
				.set("ai", target => {
					const player = _status.event.player;
					const target2 = _status.event.getParent().target;
					return get.effect(target2, { name: "sha", nature: "fire", isCard: true }, target, player);
				})
				.forResult();
			if (!result2.bool || !result2.targets?.length) {
				return;
			}
			const source = result2.targets[0];
			player.line(source);
			game.log(player, "选择了", source);
			const card = get.autoViewAs({ name: "sha", nature: "fire", isCard: true });
			if (!target.isIn() || !source.isIn() || !source.canUse(card, target, false)) {
				return;
			}
			await source.useCard({
				card,
				targets: [target],
				addCount: false,
				noai: true,
			});
		},
		ai: {
			order: 3,
			result: {
				target(player, target) {
					const hs = player.getCards("h").sort((a, b) => a.number - b.number);
					const ts = target.getCards("h").sort((a, b) => a.number - b.number);
					if (!hs.length || !ts.length) {
						return 0;
					}
					if (hs[0].number <= ts[0].number) {
						return -3;
					}
					if (player.countCards("h") >= target.countCards("h")) {
						return -10;
					}
					return -1;
				},
			},
		},
	},
	xinjuxiang: {
		audio: "zjjuxiang",
		inherit: "zjjuxiang",
		async content(event, trigger, player) {
			player.awakenSkill(event.name);
			await trigger.player.damage();
		},
	},
	houfeng: {
		audio: 3,
		trigger: { global: "phaseUseBegin" },
		filter(event, player) {
			if (!["zhengsu_leijin", "zhengsu_bianzhen", "zhengsu_mingzhi"].some(i => !event.player.hasSkill(i))) {
				return false;
			}
			return player.inRange(event.player);
		},
		check(event, player) {
			return get.attitude(player, event.player) > 0;
		},
		round: 1,
		logAudio: () => 1,
		logTarget: "player",
		async content(event, trigger, player) {
			const target = trigger.player;
			const result = await player
				.chooseButton({
					createDialog: [`选择${get.translation(target)}要进行的整肃类型`, [["zhengsu_leijin", "zhengsu_bianzhen", "zhengsu_mingzhi"].filter(i => !target.hasSkill(i)), "vcard"]],
					forced: true,
					ai() {
						return Math.random();
					},
				})
				.forResult();
			if (!result.bool || !result.links?.length) {
				return;
			}
			const name = result.links[0][2];
			target.addTempSkill("houfeng_share", {
				player: ["phaseDiscardAfter", "phaseAfter"],
			});
			target.markAuto("houfeng_share", [[player, name]]);
			target.addTempSkill(name, { player: ["phaseDiscardAfter", "phaseAfter"] });
			target.markAuto("houfeng", name);
			target.popup(name, "thunder");
			await game.delayx();
		},
		subSkill: {
			share: {
				audio: "houfeng",
				charlotte: true,
				onremove: ["houfeng", "houfeng_share"],
				trigger: { player: "phaseDiscardEnd" },
				forced: true,
				getIndex(event, player) {
					return player.getStorage("houfeng");
				},
				logAudio(event, player, _3, data) {
					if (!player.storage[data]) {
						return "houfeng3.mp3";
					}
					return "houfeng2.mp3";
				},
				async content(event, trigger, player) {
					player.unmarkAuto("houfeng", event.indexedData);
					if (!player.storage[event.indexedData]) {
						player.popup("整肃失败", "fire");
						game.log(player, "整肃失败");
						return;
					}
					player.popup("整肃成功", "wood");
					game.log(player, "整肃成功");
					const list = player
						.getStorage("houfeng_share")
						.filter(entry => entry[1] === event.indexedData && entry[0].isIn())
						.map(entry => entry[0]);
					list.unshift(player);
					let control;
					if (list.some(i => i.isDamaged())) {
						let drawEffect = 0;
						let recoverEffect = 0;
						for (const target of list) {
							drawEffect += 2 * get.effect(target, { name: "draw" }, player, player);
							recoverEffect += get.recoverEffect(target, player, player);
						}
						control = (
							await trigger.player
								.chooseControl({
									prompt: `整肃奖励：请选择${get.translation(list)}的整肃奖励`,
									controls: ["摸两张牌", "回复体力"],
									ai() {
										const evt = get.event();
										return ["摸两张牌", "回复体力"][evt.goon.indexOf(Math.max(...evt.goon))];
									},
								})
								.set("goon", [drawEffect, recoverEffect])
								.forResult()
						).control;
					} else {
						control = "摸两张牌";
					}
					if (control === "摸两张牌") {
						await game.asyncDraw(list, 2);
					} else {
						for (const target of list) {
							await target.recover();
						}
					}
					await game.delayx();
				},
			},
		},
	},
	houfeng1: { audio: true },
};

export const translate = {
	sp_zhujun_prefix: "手杀",
	sp_zhujun: "手杀朱儁",
	yangjie: "佯解",
	yangjie_info: "出牌阶段限一次，你可以摸一张牌并和一名其他角色A拼点。当你以此法展示你的拼点牌时，你令此牌点数-X（X为你已损失的体力值）。若你没赢，则你可以令另一名其他角色B获得两张拼点牌，然后其视为对A使用一张火【杀】。",
	zjjuxiang: "拒降",
	zjjuxiang_info: "限定技，一名其他角色脱离濒死状态时，你可以对其造成1点伤害，然后摸X张牌（X为其体力上限且至多为5）。",
	xinyangjie: "佯解",
	xinyangjie_info: "出牌阶段限一次，你可以与一名其他角色A拼点。若你没赢，则你可以令另一名其他角色B视为对A使用一张火【杀】。",
	xinjuxiang: "拒降",
	xinjuxiang_info: "限定技，一名其他角色脱离濒死状态时，你可以对其造成1点伤害。",
	houfeng: "厚俸",
	houfeng_info: `每轮限一次。一名其他角色的出牌阶段开始时，若其在你的攻击范围内，则你可以令其进行“${get.poptip("rule_zhengsu")}”。其因此获得整肃奖励后，你获得相同的整肃奖励。`,
	"#yangjie1": "全军彻围，待其出城迎敌，再攻敌自散矣！",
	"#yangjie2": "佯解敌围，而后城外击之，此为易破之道！",
	"#zjjuxiang1": "今非秦项之际，如若受之，徒增逆意！",
	"#zjjuxiang2": "兵有形同而势异者，此次乞降断不可受！",
	"#houfeng1": "交汝统领，勿负我望！",
	"#houfeng2": "有功自当行赏，来人呈上！",
	"#houfeng3": "叉出去！罚其二十军杖！",
	"#sp_zhujun:die": "郭汜小竖！气煞我也！嗯……",
};

export const characterTitle = {
	sp_zhujun: "功成师克",
};

export const rank = "b";

export const rarity = "epic";
