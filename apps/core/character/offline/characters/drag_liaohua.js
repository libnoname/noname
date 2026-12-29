import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	drag_liaohua: {
		sex: "male",
		group: "shu",
		hp: 4,
		maxHp: 5,
		skills: ["dragzhawang", "dragxigui"],
	},
};

export const skill = {
	//龙廖化
	dragzhawang: {
		trigger: { player: "phaseBegin" },
		async cost(event, trigger, player) {
			const result = await player
				.chooseControl("选项一", "选项二", "背水！", "cancel2")
				.set("prompt", get.prompt(event.skill))
				.set("choiceList", ["本回合获得〖诈降〗", "失去1点体力，将本回合的准备阶段和结束阶段改为摸牌阶段", "背水！减少1点体力上限"])
				.set("ai", () => {
					const player = get.player();
					if (player.maxHp > 4) {
						return "背水！";
					}
					if (player.hasSkill("dragxigui") || player.hp > 1) {
						return "选项二";
					}
					return "cancel2";
				})
				.forResult();
			event.result = {
				bool: result.control !== "cancel2",
				cost_data: result.index,
			};
		},
		async content(event, trigger, player) {
			const index = event.cost_data;
			if (index !== 1) {
				await player.addTempSkills(["zhaxiang"]);
			}
			if (index !== 0) {
				await player.loseHp();
				player.addTempSkill("dragzhawang_draw");
			}
			if (index === 2) {
				await player.loseMaxHp();
			}
		},
		derivation: "zhaxiang",
		subSkill: {
			draw: {
				trigger: {
					player: "phaseChange",
				},
				direct: true,
				charlotte: true,
				filter(event, player) {
					return ["phaseZhunbei", "phaseJieshu"].some(key => event.phaseList[event.num].indexOf(key) !== -1);
				},
				async content(event, trigger, player) {
					trigger.phaseList[trigger.num] = `phaseDraw|${event.name}`;
				},
			},
		},
	},
	dragxigui: {
		trigger: {
			global: "roundEnd",
			player: "dying",
		},
		check(event, player) {
			return event.name === "dying";
		},
		limited: true,
		filter(event, player) {
			return event.name !== "dying" || event.player.hp <= 0;
		},
		skillAnimation: true,
		animationColor: "fire",
		async content(event, trigger, player) {
			player.awakenSkill(event.name);
			await player.recoverTo(player.maxHp);
			const next = game.createEvent("xiguiContent", false);
			next.player = player;
			next.setContent(async (event, trigger, player) => {
				player.when({ global: "roundEnd" }).step(async (event, trigger, player) => {
					await player.changeSkills(["tydangxian"], ["dragzhawang"]);
				});
			});
			if (trigger.name !== "dying") {
				event.next.remove(next);
				trigger.next.push(next);
			}
		},
		derivation: ["tydangxian"],
	},
};

export const translate = {
	drag_liaohua: "龙廖化",
	drag_liaohua_prefix: "龙",
	dragzhawang: "诈亡",
	dragzhawang_info: `回合开始时，你可选择一项：1.本回合获得${get.poptip("zhaxiang")}；2.失去1点体力，将本回合准备阶段和结束阶段改为摸牌阶段；3.${get.poptip("rule_beishui")}：减少1点体力上限。`,
	dragxigui: "西归",
	dragxigui_info: `限定技，你进入濒死或每轮结束时，你可以将体力值回复至体力上限。若如此做，下一个轮次结束时，你失去${get.poptip("dragzhawang")}并获得${get.poptip("tydangxian")}。`,
};

export const characterTitle = {
	drag_liaohua: "御敌屏障",
};

export const rank = "bm";

export const rarity = "rare";
