import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	ol_huangfusong: {
		sex: "male",
		group: "qun",
		hp: 4,
		skills: ["olyanjing", "olfenyue"],
		names: "皇甫|嵩",
	},
};

export const skill = {
	//皇甫嵩
	olyanjing: {
		onChooseTarget(event, player) {
			event.targetprompt2.add(target => {
				if (
					event.getParent().skill !== "olyanjing" ||
					!(() => {
						if (target.classList.contains("selected") || target.classList.contains("selectable")) return true;
						return target === player && ui.selected.targets.length > 0;
					})()
				)
					return;
				if (target !== player) return target.getHp() - 2 >= 0 ? get.translation(lib.phaseName[target.getHp() - 2]) : "";
				if (_status.currentPhase === player) {
					const phase = event.getParent("phase");
					if (phase.num + 1 < phase.phaseList.length) {
						return phase.phaseList
							.slice(phase.num + 1, phase.num + ui.selected.targets[0].getHp())
							.map(get.translation)
							.join("<br>");
					}
				}
			});
		},
		audio: 2,
		trigger: { player: "phaseZhunbeiBegin" },
		async cost(event, trigger, player) {
			event.result = await player
				.chooseTarget({
					prompt: get.prompt(event.skill),
					prompt2: `${get.translation(`${event.skill}_info`)}<br><span class='firetext'>选中角色后会以其体力值-1的数值显示你与其可能跳过的阶段，仅供参考</span>`,
					filterTarget(card, player, target) {
						return target !== player && !ui.selected.targets.length;
					},
					selectTarget: [1, 2],
					complexTarget: true,
					ai(target) {
						const player = get.player();
						let effect = get.damageEffect(target, player, player, "fire");
						if (_status.currentPhase === player) {
							const phase = get.event().getParent("phase");
							const phaseList = phase.phaseList.slice(phase.num + 1, phase.num + target.getHp());
							if (phaseList.includes("phaseJudge")) effect -= player.getCards("j", card => !lib.card[card.name].noEffect).reduce((sum, card) => sum + get.effect(player, card, player, player), 0);
							if (phaseList.includes("phaseDraw")) effect += get.effect(player, { name: "bingliang" }, player, player);
							if (phaseList.includes("phaseUse")) effect += get.effect(player, { name: "lebu" }, player, player);
						}
						if (target.getHp() - 2 >= 0) {
							const phase = lib.phaseName[target.getHp() - 2];
							if (phase === "phaseJudge") effect -= target.getCards("j", card => !lib.card[card.name].noEffect).reduce((sum, card) => sum + get.effect(target, card, target, player), 0);
							if (phase === "phaseDraw") effect += get.effect(target, { name: "bingliang" }, target, player);
							if (phase === "phaseUse") effect += get.effect(target, { name: "lebu" }, target, player);
						}
						return effect;
					},
				})
				.forResult();
		},
		async content(event, trigger, player) {
			const {
				targets: [target],
			} = event;
			await target.damage({ nature: "fire" });
			if (!target?.isIn()) return;
			const xValue = target.getHp();
			if (_status.currentPhase === player) {
				player.addTempSkill(`${event.name}_skip`);
				player.setMark(`${event.name}_skip`, xValue, false);
			}
			target.addTempSkill(`${event.name}_targetSkip`, { player: "phaseAfter" });
			target.setMark(`${event.name}_targetSkip`, xValue, false);
		},
		subSkill: {
			skip: {
				charlotte: true,
				onremove: true,
				intro: { content: "跳过下#个阶段" },
				trigger: { player: "phaseAnyBefore" },
				filter(event, player) {
					return player.hasMark("olyanjing_skip");
				},
				forced: true,
				popup: false,
				async content(event, trigger, player) {
					player.removeMark(event.name, 1, false);
					if (!player.hasMark(event.name)) player.removeSkill(event.name);
					game.log(player, "跳过了", `#g${get.translation(trigger)}`);
					trigger.cancel();
				},
			},
			targetSkip: {
				charlotte: true,
				onremove: true,
				trigger: { player: "phaseAnyBefore" },
				intro: {
					markcount: () => false,
					content: "跳过下回合第#个阶段",
				},
				filter(event, player) {
					const evt = event.getParent("phase");
					if (_status.currentPhase !== player || evt.player !== player) return false;
					return player.countMark("olyanjing_targetSkip") - 1 === evt.num;
				},
				forced: true,
				popup: false,
				async content(event, trigger, player) {
					player.removeSkill(event.name);
					game.log(player, "跳过了", `#g${get.translation(trigger)}`);
					trigger.cancel();
				},
			},
		},
	},
	olfenyue: {
		audio: 2,
		zhuanhuanji: true,
		mark: true,
		marktext: "☯",
		intro: {
			content(storage, player) {
				return `每回合结束时，若本回合你受到过伤害或有角色受到过属性伤害，你可以${!storage ? "摸两张牌" : "使用一张牌"}`;
			},
		},
		trigger: { global: "phaseEnd" },
		filter(event, player) {
			return player.hasSkill("olfenyue_mark");
		},
		direct: true,
		frequent: true,
		clearTime: true,
		async content(event, trigger, player) {
			const bool = player.storage[event.name];
			if (!bool) {
				const result = await player
					.chooseBool({
						prompt: get.prompt(event.name),
						prompt2: "摸两张牌",
						choice: true,
						frequentSkill: event.name,
					})
					.forResult();
				if (result?.bool) {
					player.logSkill(event.name);
					player.changeZhuanhuanji(event.name);
					await player.draw({ num: 2 });
				}
			} else {
				await player
					.chooseToUse({
						prompt: get.prompt(event.name),
						prompt2: "使用一张牌",
						addCount: false,
					})
					.set("onresult", () => {
						const player = get.player();
						player.logSkill("olfenyue");
						player.changeZhuanhuanji("olfenyue");
					});
			}
		},
		init(player, skill) {
			player.addSkill(`${skill}_load`);
		},
		onremove(player, skill) {
			player.removeSkill(`${skill}_load`);
		},
		subSkill: {
			load: {
				//写子技能的原因是OL实际结算为受伤后若受伤角色存活则挂标记，有标记即可发动技能，历史办不到，孩子们不要看到这里就改了
				charlotte: true,
				trigger: { global: "damage" },
				filter(event, player) {
					if (!event.player.isIn()) return false;
					return event.player === player || event.hasNature();
				},
				silent: true,
				async content(event, trigger, player) {
					player.addTempSkill("olfenyue_mark");
				},
			},
			mark: {
				charlotte: true,
				init(player, skill) {
					player.addTip(skill, get.translation(skill));
				},
				onremove(player, skill) {
					player.removeTip(skill);
				},
				mark: true,
				intro: { content: "已满足发动条件" },
			},
		},
	},
};

export const translate = {
	ol_huangfusong: "OL皇甫嵩",
	ol_huangfusong_prefix: "OL",
	olyanjing: "焰靖",
	olyanjing_info: "准备阶段，你可以对一名其他角色造成1点火焰伤害，然后跳过本回合下X个阶段，跳过其下回合第X个阶段（X为其当前体力值）。",
	olfenyue: "奋钺",
	olfenyue_info: "转换技，每回合结束时，若本回合你受到过伤害或有角色受到过属性伤害，你可以：阳：摸两张牌；阴：使用一张牌。",
	"#olyanjing1": "四面俱合，可成田单之功！",
	"#olyanjing2": "蛾贼妖风，怎摧炎汉之火！",
	"#olfenyue1": "格黄天易，然格苍天难。",
	"#olfenyue2": "黄贼可伐，而善不可伐！",
	"#ol_huangfusong:die": "杖钺振旅，只堪一用……",
};

export const dynamicTranslate = {
	olfenyue(player, skill) {
		const bool = player.storage[skill];
		let yang = "阳：摸两张牌",
			yin = "阴：使用一张【杀】";
		if (!bool) yang = `<span class=firetext>${yang}</span>`;
		else yin = `<span class=bluetext>${yin}</span>`;
		return `转换技，每回合结束时，若本回合你受到过伤害或有角色受到过属性伤害，你可以：${yang}；${yin}。`;
	},
};

export const characterTitle = {
	ol_huangfusong: "汤雪折枯",
};

export const rank = "b";

export const rarity = "epic";
