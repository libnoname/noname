import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	mb_lingju: {
		sex: "female",
		group: "qun",
		hp: 3,
		skills: ["mbjieyuan", "mbfenxin"],
		names: "吕|null",
		dieAudios: ["lingju"],
	},
};

export const skill = {
	mbjieyuan: {
		audio: ["jieyuan_more.mp3", "jieyuan_less.mp3"],
		logAudio: (event, player, name) => (name == "damageBegin1" ? "jieyuan_more.mp3" : "jieyuan_less.mp3"),
		trigger: {
			source: "damageBegin1",
			player: "damageBegin4",
		},
		onremove(player, skill) {
			player.removeTip(skill);
			delete player.storage[skill + "_beishui"];
			delete player.storage[skill + "_removed"];
		},
		filter(event, player, name) {
			const beishui = player.getStorage("mbjieyuan_beishui", false);
			const removed = player.getStorage("mbjieyuan_removed", "");
			if (beishui) {
				if ((name === "damageBegin1" && removed === "damageSource") || (name === "damageBegin4" && removed === "damage")) {
					return false;
				}
			}
			if (name === "damageBegin1") {
				return event.num > 0;
			}
			if (name === "damageBegin4") {
				return event.num > 0;
			}
			return false;
		},
		async cost(event, trigger, player) {
			const name = event.triggername;
			const beishui = player.getStorage("mbjieyuan_beishui", false);
			const removed = player.getStorage("mbjieyuan_removed", "");
			const isSource = name === "damageBegin1";
			const color = isSource ? "black" : "red";
			const colorText = isSource ? "黑" : "红";
			const discardNum = 1;
			const effectNum = beishui ? 2 : 1;
			const canDiscard = player.countDiscardableCards(player, "he", card => get.color(card) === color) >= discardNum;
			const target = isSource ? trigger.player : trigger.source;
			const promptText = isSource ? get.prompt(event.skill, target) : get.prompt(event.skill);
			const choices = [];
			const choiceList = [];
			if (canDiscard) {
				choices.push("弃" + colorText + "牌伤害" + (isSource ? "+" : "-") + effectNum);
				choiceList.push("弃置一张" + get.translation(color) + "牌，令此伤害" + (isSource ? "+" : "-") + effectNum);
			}
			choices.push("获得" + colorText + "牌");
			choiceList.push("从牌堆中获得" + get.cnNumber(effectNum) + "张" + get.translation(color) + "牌");
			if (!beishui && !removed) {
				choices.push("背水");
				const beishuiDesc = isSource ? "删除受到伤害时的效果" : "删除造成伤害时的效果";
				choiceList.push("背水！" + beishuiDesc + "，升级技能");
			}
			choices.push("cancel2");
			const result = await player
				.chooseControl({
					controls: choices,
					choiceList: choiceList,
					prompt: promptText,
					ai() {
						const { controls } = get.event();
						if (controls.includes("背水")) {
							return "背水";
						}
						return controls.slice().randomGet();
					},
				})
				.forResult();
			if (typeof result?.control == "string" && result.control != "cancel2") {
				event.result = {
					bool: true,
					cost_data: result.control,
				};
			}
		},
		async content(event, trigger, player) {
			const control = event.cost_data;
			const name = event.triggername;
			const beishui = player.getStorage("mbjieyuan_beishui", false);
			const isSource = name === "damageBegin1";
			const color = isSource ? "black" : "red";
			const colorText = isSource ? "黑" : "红";
			const discardNum = 1;
			const effectNum = beishui ? 2 : 1;
			const isOption1 = control.startsWith("弃" + colorText + "牌");
			const isOption2 = control.startsWith("获得" + colorText + "牌");
			const isBeishui = control === "背水";
			if (isOption2 || isBeishui) {
				const pileCards = Array.from(ui.cardPile.childNodes);
				const colorCards = pileCards.filter(card => get.color(card) === color);
				const toGain = colorCards.slice(0, effectNum);
				if (toGain.length > 0) {
					await player.gain({ cards: toGain, animate: "draw" });
				}
			}
			const canDiscard = player.countDiscardableCards(player, "he", card => get.color(card) === color) >= discardNum;
			if (isOption1 || isBeishui) {
				if (canDiscard) {
					const result = await player
						.chooseToDiscard({
							position: "he",
							prompt: "竭缘：请选择一张" + get.translation(color) + "牌弃置",
							filterCard(card) {
								return get.color(card) === get.event().color;
							},
							ai(card) {
								return 10 - get.value(card);
							},
						})
						.set("color", color)
						.forResult();
					if (result?.bool && result.cards?.length > 0) {
						if (isSource) {
							trigger.num += effectNum;
							game.log(player, "令此次伤害+" + effectNum);
						} else {
							trigger.num -= effectNum;
							game.log(player, "令此次伤害-" + effectNum);
						}
					}
				}
			}
			if (isBeishui) {
				player.setStorage("mbjieyuan_beishui", true);
				const otherTrigger = isSource ? "damage" : "damageSource";
				player.setStorage("mbjieyuan_removed", otherTrigger);
				game.log(player, "发动了【竭缘】背水，删除了" + (isSource ? "受到伤害" : "造成伤害") + "时的效果");
				player.addTip(event.name, isSource ? "竭缘加伤" : "竭缘减伤");
			}
		},
		ai: {
			threaten: 1.5,
		},
	},
	mbfenxin: {
		//mode: ["identity", "doudizhu"],
		audio: "fenxin",
		skillAnimation: true,
		animationColor: "wood",
		trigger: {
			source: "dieBegin",
		},
		filter(event, player) {
			if (!["identity", "doudizhu"].includes(get.mode())) return true;
			const validIdentities = ["zhong", "fan", "nei", "zhu", "min"];
			return !event.reverseOut && validIdentities.includes(event.player.identity) && validIdentities.includes(player.identity);
		},
		async cost(event, trigger, player) {
			const target = trigger.player;
			const validSkills = target.getStockSkills(true, true).filter(skill => {
				const info = get.info(skill);
				return info && !info.charlotte && !info.limited && !info.juexingji && !info.zhuSkill && !info.dutySkill && !info.persevereSkill;
			});
			const isIdentityMode = get.mode() === "identity";
			const canSwap = isIdentityMode && !player.identityShown && !target.identityShown;
			const choices = [];
			const choiceList = [];
			if (validSkills.length) {
				choices.push("获得技能");
				choiceList.push("获得" + get.translation(target) + "的所有技能（限定技、觉醒技、使命技、主公技、持恒技除外）");
			}
			if (canSwap) {
				choices.push("交换身份牌");
				choiceList.push("与其交换身份牌");
			}
			if (!choices.length) return;
			choices.push("cancel2");
			const result = await player
				.chooseControl({
					controls: choices,
					choiceList: choiceList,
					prompt: get.prompt(event.skill, target),
					choice: (() => {
						if (validSkills.length > 0) {
							return 0;
						}
						if (canSwap) {
							return 1;
						}
						return 2;
					})(),
				})
				.forResult();
			event.result = {
				bool: result.control !== "cancel2",
				cost_data: {
					choice: result.control,
					skills: validSkills,
				},
				targets: [target],
			};
		},
		logTarget: "player",
		async content(event, trigger, player) {
			const { choice, skills } = event.cost_data;
			const target = trigger.player;
			if (choice === "获得技能") {
				if (player.identity !== target.identity || player.side != target.side) {
					if (skills.length > 0) {
						await player.addSkills(skills);
					}
				} else {
					game.log(player, "与", target, "身份相同，无法获得技能");
				}
			} else if (choice === "交换身份牌") {
				game.broadcastAll(
					function (player3, target2, shown) {
						const identity = player3.identity;
						player3.identity = target2.identity;
						if (shown || player3 === game.me) {
							player3.setIdentity();
						}
						target2.identity = identity;
						if (player3.identity === "zhu") {
							game.zhu = player3;
						} else if (target2.identity === "zhu") {
							game.zhu = target2;
						}
					},
					player,
					target,
					target.identityShown
				);
				player.line(target, "green");
				game.log(player, "与", target, "交换了身份牌");
			}
		},
	},
};

export const translate = {
	mb_lingju: "手杀灵雎",
	mb_lingju_prefix: "手杀",
	mbjieyuan: "竭缘",
	mbjieyuan_info: `你造成伤害时，你可以选择一项：1、弃置一张黑色牌，令此伤害+1；2、从牌堆中获得一张黑色牌。你受到伤害时，你可以选择一项：1、弃置一张红色牌，令此伤害-1；2、从牌堆中获得一张红色牌。${get.poptip("rule_beishui")}：删除另一个时机的效果，将伤害的增减、获得牌的数量改为2，然后失去“背水”选项。`,
	mbfenxin: "焚心",
	mbfenxin_info: "被你杀死的角色亮出其身份牌前，你可选择一项：1、其亮出身份牌后，若与你身份不同，你获得其武将牌上所有技能（限定技、觉醒技、使命技、主公技、持恒技除外）；2、与其交换身份牌（你与其的身份牌非明置时方可选择）。",
};

export const dynamicTranslate = {
	mbjieyuan(player) {
		const beishui = player?.getStorage("mbjieyuan_beishui", false);
		const removed = player?.getStorage("mbjieyuan_removed", "");
		if (beishui) {
			if (removed === "damageSource") {
				return "你受到伤害时，你可以选择一项：1、弃置一张红色牌，令此伤害-2；2、从牌堆中获得两张红色牌。";
			} else if (removed === "damage") {
				return "你造成伤害时，你可以选择一项：1、弃置一张黑色牌，令此伤害+2；2、从牌堆中获得两张黑色牌。";
			}
		}
		return `你造成伤害时，你可以选择一项：1、弃置一张黑色牌，令此伤害+1；2、从牌堆中获得一张黑色牌。你受到伤害时，你可以选择一项：1、弃置一张红色牌，令此伤害-1；2、从牌堆中获得一张红色牌。${get.poptip("rule_beishui")}：删除另一个时机的效果，将伤害的增减、获得牌的数量改为2，然后失去背水选项。`;
	},
};

export const characterTitle = {
	mb_lingju: "情随梦逝",
};

export const rank = "a";

export const rarity = "legend";
