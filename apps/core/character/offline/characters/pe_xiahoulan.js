import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	pe_xiahoulan: {
		sex: "female",
		group: "shu",
		hp: 3,
		skills: ["pexunji", "peshuangfeng"],
		names: "夏侯|岚",
	},
};

export const skill = {
	//夏侯岚
	pexunji: {
		audio: 2,
		trigger: {
			player: "gainAfter",
			global: "loseAsyncAfter",
		},
		filter(event, player) {
			if (!event.getg?.(player)?.length) {
				return false;
			}
			return lib.phaseName.some(
				phase =>
					player
						.getHistory("gain", evt => evt.getParent(phase) === event.getParent(phase))
						.map(evt => (event.name === "gain" ? evt : evt.getParent()))
						.indexOf(event) === 0
			);
		},
		async cost(event, trigger, player) {
			const list = get.inpileVCardList(info => {
				if (info[0] !== "basic") {
					return false;
				}
				return player.hasUseTarget(get.autoViewAs({ name: info[2], nature: info[3] }, "unsure"), false, false);
			});
			const result = await player
				.chooseButton({
					createDialog: ["迅击：你可以视为使用一张基本牌", [list, "vcard"]],
					ai(button) {
						return get.player().getUseValue({ name: button.link[2], nature: button.link[3] });
					},
				})
				.forResult();
			if (result?.bool && result.links?.length) {
				event.result = {
					bool: true,
					cost_data: result.links,
				};
			}
		},
		async content(event, trigger, player) {
			const { cost_data: links } = event;
			await player.chooseUseTarget(get.autoViewAs({ name: links[0][2], nature: links[0][3] }, "unsure"), true, false, "nodistance").set("oncard", () => {
				const event = _status.event;
				event.directHit.addArray(game.players);
			});
		},
	},
	peshuangfeng: {
		audio: 2,
		derivation: ["peguiren", "peyichi"],
		trigger: { player: "phaseBegin" },
		async cost(event, trigger, player) {
			const result = await player
				.chooseControl({
					controls: ["phaseDraw", "phaseUse", "cancel2"],
					prompt: "双锋：将本回合所有阶段改为一个阶段",
					ai() {
						const { controls, player } = get.event();
						if (!player.hasCard(card => get.is.damageCard(card) && player.hasUseTarget(card, false, false), "hs")) {
							controls.remove("phaseUse");
						}
						return controls.slice(0).remove("cancel2").randomGet();
					},
				})
				.forResult();
			if (typeof result?.control === "string" && result.control !== "cancel2") {
				event.result = {
					bool: true,
					cost_data: result.control,
				};
			}
		},
		async content(event, trigger, player) {
			const { cost_data: phase } = event;
			let num = 0;
			while (true) {
				if (trigger.phaseList[num]) {
					trigger.phaseList[num] = `${phase}|${event.name}`;
				} else {
					break;
				}
				num++;
			}
			player.addTempSkills(phase === "phaseDraw" ? "peyichi" : "peguiren");
		},
	},
	peguiren: {
		audio: 2,
		forced: true,
		locked: false,
		trigger: { source: "damageSource" },
		async content(event, trigger, player) {
			player.addTempSkill(`${event.name}_effect`, "phaseAnyAfter");
			const result = await player
				.chooseTarget({
					prompt: "归刃：选择一名角色与其各摸一张牌",
					forced: true,
					ai(target) {
						const player = get.player();
						return get.effect(target, { name: "draw" }, player, player);
					},
				})
				.forResult();
			if (result?.bool && result.targets?.length) {
				const target = result.targets[0];
				player.line(target);
				await game.asyncDraw([player, target]);
			}
		},
		subSkill: {
			effect: {
				charlotte: true,
				mark: true,
				intro: { content: "本阶段使用牌无次数限制" },
				mod: {
					cardUsable: () => Infinity,
				},
			},
		},
	},
	peyichi: {
		audio: 2,
		trigger: { player: "phaseDrawEnd" },
		filter(event, player) {
			return game.hasPlayer(current => current !== player && current.isDamaged());
		},
		async cost(event, trigger, player) {
			event.result = await player
				.chooseTarget({
					prompt: get.prompt(event.skill),
					prompt2: "选择一名其他角色令其回复1点体力",
					filterTarget(card, player, target) {
						return target !== player && target.isDamaged();
					},
					ai(target) {
						const player = get.player();
						return get.recoverEffect(target, player, player);
					},
				})
				.forResult();
		},
		async content(event, trigger, player) {
			await event.targets[0].recover();
		},
	},
};

export const translate = {
	pe_xiahoulan: "夏侯岚",
	pexunji: "迅击",
	pexunji_info: "每阶段你首次获得牌后，你可以视为使用一张无距离限制且不可被响应的基本牌。",
	peshuangfeng: "双锋",
	peshuangfeng_info: `回合开始时，你可以令你本回合所有阶段改为出牌/摸牌阶段并获得${get.poptip("peguiren")}/${get.poptip("peyichi")}直到回合结束。`,
	peguiren: "归刃",
	peguiren_info: "你造成伤害后本阶段使用牌无次数限制，然后你和一名角色各摸一张牌。",
	peyichi: "义驰",
	peyichi_info: "你执行摸牌阶段后，你可以令一名其他角色回复1点体力。",
};

export const characterTitle = {
	pe_xiahoulan: "不驯巾帼",
};

export const rank = "a";

export const rarity = "legend";
