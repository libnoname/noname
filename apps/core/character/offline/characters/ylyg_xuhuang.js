import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	ylyg_xuhuang: {
		sex: "male",
		group: "wei",
		hp: 4,
		skills: ["ylyg_duanliang", "ylyg_zier"],
	},
};

export const skill = {
	//雁翎徐晃
	ylyg_duanliang: {
		audio: "duanliang",
		enable: "chooseToUse",
		filterCard(card) {
			return get.type2(card) !== "trick" && get.color(card) === "black";
		},
		filter(event, player) {
			return player.hasCard(card => get.type2(card) !== "trick" && get.color(card) === "black", "hes");
		},
		position: "hes",
		viewAs: {
			name: "bingliang",
		},
		filterTarget(card, player, target) {
			return lib.filter.targetEnabled.call(this, card, player, target);
		},
		prompt: "将一张黑色非锦囊牌当做无距离限制的兵粮寸断使用",
		check(card) {
			return 6 - get.value(card);
		},
		onuse(result, player) {
			player.addTempSkill(`${result.skill}_draw`);
		},
		subSkill: {
			draw: {
				charlotte: true,
				forced: true,
				trigger: {
					player: "useCardAfter",
				},
				filter(event, player) {
					return event.skill === "ylyg_duanliang" && event.targets[0].countCards("h") > player.countCards("h");
				},
				async content(event, trigger, player) {
					await player.draw();
				},
			},
		},
	},
	ylyg_zier: {
		audio: "jiezi",
		trigger: {
			global: "phaseBegin",
		},
		round: 1,
		filter(event, player) {
			return event.phaseList?.length && player.getStorage("ylyg_zier").length > 0;
		},
		async cost(event, trigger, player) {
			const target = trigger.player;
			const result = await player
				.chooseButton({
					createDialog: [get.prompt2(event.skill, target), `<div class="text center">${get.translation(target)}当前回合的阶段</div>`, [trigger.phaseList.map((name, index) => [index + 1, "", `lusu_${name.split("|")[0]}`]), "vcard"], `<div class="text center">你已记录的阶段</div>`, [player.getStorage(event.skill).map(name => ["", "", `lusu_${name.split("|")[0]}`]), "vcard"]],
					filterButton(button) {
						if (!ui.selected.buttons?.length) {
							return typeof button.link[0] === "number";
						}
						return typeof button.link[0] !== "number";
					},
					selectButton: 2,
					att: get.attitude(player, target),
					target,
					ai(button) {
						const { att, target } = get.event();
						const { link } = button;
						if (!ui.selected.buttons?.length) {
							if (att > 0) {
								if (link[2].includes("phaseDiscard")) {
									return 5;
								}
								if (link[2].includes("phaseJudge") && target.hasCards("j")) {
									return 4;
								}
							}
							if (att < 0) {
								if (link[2].includes("phaseUse")) {
									return 5;
								}
								if (link[2].includes("phaseDraw")) {
									return 4;
								}
							}
							return 0;
						} else {
							if (att > 0) {
								if (link[2].includes("phaseUse")) {
									return 5;
								}
								if (link[2].includes("phaseDraw")) {
									return 4 + (target.countCards("h") < 3 ? 2 : 0);
								}
							}
							if (att < 0) {
								if (!["phaseUse", "phaseDraw"].some(i => link[2].includes(i))) {
									return 5;
								}
							}
							return 0;
						}
					},
				})
				.forResult();
			if (result?.bool) {
				result.links?.forEach(i => (i[2] = i[2].slice(5)));
				event.result = {
					bool: true,
					cost_data: result.links,
				};
			}
		},
		logTarget: "player",
		async content(event, trigger, player) {
			const {
				cost_data: [prev, cur],
			} = event;
			game.log(event.targets[0], "的", `#g${get.translation(prev[2])}`, "改为了", `#g${get.translation(cur[2])}`);
			trigger.phaseList[prev[0] - 1] = `${cur[2]}|${event.name}`;
		},
		intro: {
			content: "已记录：$",
		},
		group: "ylyg_zier_record",
		subSkill: {
			record: {
				trigger: {
					global: ["phaseAnyCancelled", "phaseAnySkipped"],
				},
				filter(event, player) {
					return !player.getStorage("ylyg_zier").includes(event.name);
				},
				prompt2(event, player) {
					return `记录${get.translation(event.name)}`;
				},
				async content(event, trigger, player) {
					player.markAuto("ylyg_zier", trigger.name);
					player.addTempSkill("ylyg_zier_clear", "roundStart");
				},
			},
			clear: {
				charlotte: true,
				onremove(player, skill) {
					player.setStorage("ylyg_zier", [], true);
				},
			},
		},
	},
};

export const translate = {
	ylyg_xuhuang: "雁翎徐晃",
	ylyg_xuhuang_prefix: "雁翎",
	ylyg_duanliang: "断粮",
	ylyg_duanliang_info: "你可以将一张黑色非锦囊牌当无距离限制的【兵粮寸断】使用；若目标数手牌大于你，你摸一张牌。",
	ylyg_zier: "辎饵",
	ylyg_zier_info: "当一名角色跳过一个阶段后，你可以记录此阶段。每轮限一次，一名角色回合开始时，你可以将其本回合的一个阶段改为你本轮记录的阶段。",
};

export const characterTitle = {
	ylyg_xuhuang: "公明大义",
};

export const rank = "b";

export const rarity = "rare";
