import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	lx_simafu: {
		sex: "male",
		group: "wei",
		hp: 3,
		skills: ["lxpanxiang", "lxchenjie"],
		dieAudios: ["mb_simafu"],
		names: "司马|孚",
	},
};

export const skill = {
	//司马孚
	lxpanxiang: {
		audio: "mbpanxiang",
		trigger: { global: ["damageBegin1", "damageBegin3"] },
		filter(event, player, name) {
			const target = name == "damageBegin1" ? event.source : event.player;
			if (!target?.isIn()) {
				return false;
			}
			return target.group == player.group && ((!player.getStorage("lxpanxiang").includes("add") && target.hasCards("he")) || (!player.getStorage("lxpanxiang").includes("reduce") && player.hasDiscardableCards(player, "he")));
		},
		logTarget(event, player, name) {
			return name == "damageBegin1" ? event.source : event.player;
		},
		async cost(event, trigger, player) {
			const name = event.triggername;
			const target = name == "damageBegin1" ? trigger.source : trigger.player;
			const target2 = name != "damageBegin1" ? trigger.source : trigger.player;
			const controls = [],
				choiceList = [`令${get.translation(target)}交给你一张牌，此伤害+1`, "你弃置一张牌，此伤害-1"];
			const pos = target == player ? "e" : "he";
			if (!player.getStorage("lxpanxiang").includes("add") && target.hasCards(pos)) {
				controls.push("选项一");
			} else {
				choiceList[0] = `<span style="opacity:0.5">` + choiceList[0] + "</span>";
			}
			if (!player.getStorage("lxpanxiang").includes("reduce") && player.hasDiscardableCards(player, "he")) {
				controls.push("选项二");
			} else {
				choiceList[1] = `<span style="opacity:0.5">` + choiceList[1] + "</span>";
			}
			if (!controls.length) {
				return;
			}
			controls.push("cancel2");
			const result = await player
				.chooseControl({
					controls,
					choiceList,
					prompt: "蹒襄：你可以选择一项",
					ai() {
						const { player, target, controls, name, target2 } = get.event();
						if (name == "damageBegin1") {
							if (controls.includes("选项一") && get.damageEffect(target2, target, player) > 0) {
								return "选项一";
							}
							if (controls.includes("选项二") && get.damageEffect(target2, target, player) < 0) {
								return "选项二";
							}
						} else {
							if (controls.includes("选项一") && get.damageEffect(target, target2, player) > 0) {
								return "选项一";
							}
							if (controls.includes("选项二") && get.damageEffect(target, target2, player) < 0) {
								return "选项二";
							}
						}
						return "cancel2";
					},
				})
				.set("target", target)
				.set("target2", target2)
				.set("name", name)
				.forResult();
			if (typeof result?.control == "string" && result.control != "cancel2") {
				event.result = {
					bool: true,
					cost_data: result.control,
				};
			}
		},
		async content(event, trigger, player) {
			const link = event.cost_data,
				target = event.targets[0];
			player.markAuto(event.name, [link == "选项一" ? "add" : "reduce"]);
			player.markAuto(event.name + "_targets", [target]);
			if (link == "选项一") {
				const pos = target == player ? "e" : "he";
				if (target.hasCards(pos)) {
					await target.chooseToGive({ target: player, forced: true, position: pos });
				}
				trigger.num++;
			} else {
				await player.chooseToDiscard({ forced: true, position: "he" });
				trigger.num--;
			}
			if (player.getStorage("lxpanxiang").length >= 2) {
				player.setStorage("lxpanxiang", [], true);
			}
		},
		intro: {
			content(storage, player) {
				const s = player.getStorage("lxpanxiang");
				if (!s.length) {
					return "当前没触发任何选项";
				}
				let str = "";
				if (s.includes("add")) {
					str += "当前触发了加伤选项";
				} else {
					str += "当前触发了减伤选项";
				}
				return str;
			},
		},
		subSkill: {
			targets: {
				intro: { content: "$成为过【蹒襄】的目标" },
			},
		},
	},
	lxchenjie: {
		audio: "mbchenjie",
		forced: true,
		trigger: { global: "die" },
		filter(event, player) {
			return player.getStorage("lxpanxiang_targets").includes(event.player) && event.source?.isIn();
		},
		logTarget(event, player) {
			return event.source;
		},
		async content(event, trigger, player) {
			const target = event.targets[0],
				cards = target.getCards("h");
			if (cards.length && target != player) {
				await player.gain({ cards, animate: "giveAuto", target });
			}
			player.addTempSkill(event.name + "_effect", "roundStart");
			player.markAuto(event.name + "_effect", [target]);
		},
		subSkill: {
			effect: {
				charlotte: true,
				intro: { content: "$本轮使用牌不能指定你为目标" },
				mod: {
					targetEnabled(card, player, target) {
						if (target.getStorage("lxchenjie_effect").includes(player)) {
							return false;
						}
					},
				},
			},
		},
	},
};

export const translate = {
	lx_simafu: "PE司马孚",
	lx_simafu_prefix: "PE",
	lxpanxiang: "蹒襄",
	lxpanxiang_info: "一名与你同势力的角色造成或受到伤害时，你可选择一项：1.令其交给你一张牌，此伤害+1；2.你弃置一张牌，此伤害-1（每项限一次，当两项均选择后，此技能视为未发动过）。",
	lxchenjie: "臣节",
	lxchenjie_info: `锁定技，一名成为过${get.poptip("lxpanxiang")}目标的角色死亡后，你获得伤害来源所有手牌，且其本轮不能使用牌指定你为目标。`,
};

export const characterTitle = {
	lx_simafu: "徒难夷惠",
};

export const rank = "bp";

export const rarity = "rare";
