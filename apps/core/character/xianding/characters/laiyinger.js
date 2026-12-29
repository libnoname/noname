import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	laiyinger: {
		sex: "female",
		group: "qun",
		hp: 3,
		skills: ["xiaowu", "huaping"],
	},
};

export const skill = {
	//来莺儿
	xiaowu: {
		audio: 2,
		enable: "phaseUse",
		usable: 1,
		selectTarget() {
			return [1, game.countPlayer() - 1];
		},
		complexSelect: true,
		complexTarget: true,
		filterTarget(card, player, target) {
			if (player === target) {
				return false;
			}
			const next = player.getNext();
			const prev = player.getPrevious();
			const selected = ui.selected.targets;
			if (!selected.includes(next) && !selected.includes(prev)) {
				return target === next || target === prev;
			}
			for (const current of selected) {
				if (current.getNext() === target || current.getPrevious() === target) {
					return true;
				}
			}
			return false;
		},
		async contentBefore(event, trigger, player) {
			event.getParent()._xiaowu_targets = [];
		},
		async content(event, trigger, player) {
			const { target } = event;
			if (!target.isIn()) {
				return;
			}
			const result = await target
				.chooseControl({
					choiceList: [`令${get.translation(player)}摸一张牌`, "令自己摸一张牌"],
					ai: () => {
						const player = _status.event.player;
						const target = _status.event.getParent().player;
						const all = _status.event.getParent().targets.length;
						const dam = _status.event.getParent(2)._xiaowu_targets.length;
						if (get.attitude(player, target) > 0 || dam >= Math.floor(all / 2)) {
							return 0;
						}
						return 1;
					},
				})
				.forResult();
			if (result.index === 0) {
				await player.draw();
			} else {
				await target.draw();
				event.getParent()._xiaowu_targets.push(target);
			}
		},
		async contentAfter(event, trigger, player) {
			const targetsx = event.getParent()._xiaowu_targets;
			const num = event.targets.length - targetsx.length - targetsx.length;
			if (num > 0) {
				player.addMark("shawu", 1);
			} else if (num < 0) {
				player.line(targetsx, "fire");
				for (const target of targetsx) {
					await target.damage();
				}
			}
		},
		ai: {
			order: 8,
			result: { player: 1 },
		},
	},
	huaping: {
		audio: 2,
		trigger: { global: "die" },
		limited: true,
		skillAnimation: true,
		animationColor: "fire",
		filter(event, player) {
			return player !== event.player;
		},
		logTarget: "player",
		check(event, player) {
			return get.rank(event.player.name, true) >= 5;
		},
		async content(event, trigger, player) {
			player.awakenSkill(event.name);
			const skills = trigger.player.getSkills(null, false, false).filter(skill => {
				const info = get.info(skill);
				return info && !info.charlotte;
			});
			if (skills.length) {
				await player.addSkills(skills);
			}
			await player.removeSkills("xiaowu");
			const num = player.countMark("shawu");
			if (num > 0) {
				player.removeMark("shawu", num);
				await player.draw(num);
			}
		},
		group: "huaping_give",
		subSkill: {
			give: {
				audio: "huaping",
				trigger: { player: "die" },
				direct: true,
				filter(event, player) {
					return event.player === player;
				},
				forceDie: true,
				skillAnimation: true,
				animationColor: "gray",
				async content(event, trigger, player) {
					const result = await player
						.chooseTarget({
							prompt: get.prompt("huaping"),
							prompt2: "令一名其他角色获得〖沙舞〗",
							filterTarget: lib.filter.notMe,
							ai: target => get.attitude(_status.event.player, target) + 100,
						})
						.set("forceDie", true)
						.forResult();
					if (!result.bool) {
						return;
					}
					const target = result.targets[0];
					player.awakenSkill("huaping");
					player.logSkill("huaping_give", target);
					await target.addSkills("shawu");
					const num = player.countMark("shawu");
					if (num > 0) {
						player.removeMark("shawu", num);
						target.addMark("shawu", num);
					}
				},
			},
		},
		derivation: "shawu",
	},
	shawu: {
		trigger: { player: "useCardToTargeted" },
		filter(event, player) {
			return event.card.name === "sha" && event.player.isIn() && (player.hasMark("shawu") || player.countCards("h", card => lib.filter.cardDiscardable(card, player, "shawu")) > 1);
		},
		async cost(event, trigger, player) {
			const target = trigger.target;
			const list = [];
			if (player.countCards("h", card => lib.filter.cardDiscardable(card, player, "shawu")) > 1) {
				list.push("弃置手牌");
			}
			if (player.hasMark("shawu")) {
				list.push("移除标记");
			}
			list.push("cancel2");
			const result = await player
				.chooseControl({
					controls: list,
					prompt: get.prompt(event.skill, target),
					prompt2: "弃置两张手牌，或移去一枚“沙”并摸两张牌，然后对该角色造成1点伤害",
					ai: () => {
						if (get.damageEffect(target, player, player) <= 0) {
							return "cancel2";
						}
						if (player.hasMark("shawu")) {
							return "移除标记";
						}
						if (player.countCards("h", card => lib.filter.cardDiscardable(card, player, "shawu") && get.value(card) <= 6.5) > 1) {
							return "弃置手牌";
						}
						return "cancel2";
					},
				})
				.forResult();
			event.result = {
				bool: result.control !== "cancel2",
				targets: [target],
				cost_data: result.control,
			};
		},
		async content(event, trigger, player) {
			const target = event.targets[0];
			if (event.cost_data === "移除标记") {
				player.removeMark("shawu", 1);
				await player.draw(2);
				await target.damage();
				return;
			}
			await player.chooseToDiscard({ position: "h", forced: true, selectCard: 2 });
			await target.damage();
		},
		intro: {
			content: "mark",
		},
	},
};

export const translate = {
	laiyinger: "来莺儿",
	xiaowu: "绡舞",
	xiaowu_info: "出牌阶段限一次，你可以选择任意名座位连续且包含你的上家/下家的其他角色。这些角色依次选择一项：⒈令你摸一张牌；⒉其摸一张牌。然后若选择选项一的角色数大于选项二的角色数，则你获得一枚“沙”；若选择选项二的角色数大于选项一的角色数，则你对这些角色依次造成1点伤害。",
	huaping: "化萍",
	huaping_info: `限定技。①一名其他角色死亡时，你可获得其当前拥有的所有不带有「Charlotte」标签的技能，然后你失去${get.poptip("xiaowu")}，移去所有“沙”并摸等量的牌。②当你死亡时，你可令一名其他角色获得${get.poptip("shawu")}和你的所有“沙”。`,
	shawu: "沙舞",
	shawu_info: "当你使用【杀】指定目标后，你可选择一项：⒈弃置两张手牌；⒉移去一枚“沙”并摸两张牌。然后你对目标角色造成1点伤害。",
	"#xiaowu1": "繁星临云袖，明月耀舞衣。",
	"#xiaowu2": "逐舞飘轻袖，传歌共绕梁。",
	"#huaping1": "风絮飘残，化萍而终。",
	"#huaping2": "莲泥刚倩，藕丝萦绕。",
	"#laiyinger:die": "谷底幽兰艳，芳魂永留香……",
};

export const characterTitle = {
	laiyinger: "雀台歌女",
};

export const characterIntro = {
	laiyinger: "来莺儿，是个传说中的人物，正史及古代典籍并无记载。相传来莺儿是东汉歌妓，建安年间洛阳名妓，后爱上曹操的侍卫王图，王图因延误军机而押赴刑场，当时来莺儿奋不顾身以己命换王图一死。新编古装潮剧《曹营恋歌》，秦腔《雀台歌女》讲述了歌女来莺儿与情人王图及曹操三人之间催人泪下的故事。",
};

export const rank = "am";

export const rarity = "rare";
