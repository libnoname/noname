import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	xia_zhangwei: {
		sex: "female",
		group: "qun",
		hp: 3,
		skills: ["twhuzhong", "twfenwang"],
	},
};

export const skill = {
	//张葳
	twhuzhong: {
		audio: 2,
		trigger: { player: "useCardToPlayer" },
		filter(event, player) {
			return event.card.name === "sha" && !game.hasNature(event.card, "linked") && event.targets.length === 1 && player.isPhaseUsing() && (game.hasPlayer(target => !event.targets.includes(target) && player.canUse(event.card, target)) || event.target.hasCards("h"));
		},
		async cost(event, trigger, player) {
			const target = trigger.target;
			const list = ["cancel2"];
			const choiceList = ["令此【杀】可以额外指定一个目标", `弃置${get.translation(target)}一张手牌，若此【杀】造成伤害，则你本阶段可以额外使用一张【杀】`];
			if (target.hasCards("h")) {
				list.unshift("其弃置");
			} else {
				choiceList[1] = `<span style="opacity:0.5">${choiceList[1]}</span>`;
			}
			if (game.hasPlayer(targetx => !trigger.targets.includes(targetx) && player.canUse(trigger.card, targetx))) {
				list.unshift("多指");
			} else {
				choiceList[0] = `<span style="opacity:0.5">${choiceList[0]}</span>`;
			}
			const goon =
				(!target.mayHaveShan(player, "use") ||
					player.hasSkillTag(
						"directHit_ai",
						true,
						{
							target,
							card: trigger.card,
						},
						true
					)) &&
				get.attitude(player, target) < 0 &&
				!player.hasSkillTag("jueqing", false, target);
			const controlResult = await player
				.chooseControl({
					controls: list,
					choiceList,
					prompt: "护众：是否摸一张牌并执行其中一项？",
					ai: () => {
						if (list.includes("其弃置") && goon) {
							return "其弃置";
						}
						if (list.includes("多指") && game.hasPlayer(targetx => !trigger.targets.includes(targetx) && player.canUse(trigger.card, targetx) && get.effect(targetx, trigger.card, player, player) > 0)) {
							return "你弃置";
						}
						return "cancel2";
					},
				})
				.setHiddenSkill(event.skill)
				.forResult();
			event.result = {
				bool: controlResult.control !== "cancel2",
				targets: [target],
				cost_data: controlResult.control,
			};
		},
		async content(event, trigger, player) {
			const target = event.targets[0];
			await player.draw();
			if (event.cost_data === "其弃置") {
				await player.discardPlayerCard({
					target,
					position: "h",
					forced: true,
				});
				player
					.when("useCardAfter")
					.filter(evt => evt === trigger.getParent())
					.step(async (event, trigger, player) => {
						if (player.getHistory("sourceDamage", evt => evt.card === trigger.card).length) {
							player.addTempSkill("twhuzhong_sha", "phaseUseAfter");
							player.addMark("twhuzhong_sha", 1, false);
						}
					});
				return;
			}
			const targetResult = await player
				.chooseTarget({
					prompt: `请选择${get.translation(trigger.card)}的额外目标`,
					filterTarget: (card, player, target) => {
						const trigger = _status.event.getTrigger();
						return !trigger.targets.includes(target) && player.canUse(trigger.card, target);
					},
					ai: target => {
						const player = _status.event.player;
						const trigger = _status.event.getTrigger();
						return get.effect(target, trigger.card, player, player);
					},
				})
				.forResult();
			if (targetResult.bool) {
				player.line(targetResult.targets);
				trigger.getParent().targets.addArray(targetResult.targets);
				game.log(targetResult.targets, "成为了", trigger.card, "的额外目标");
			}
		},
		subSkill: {
			sha: {
				charlotte: true,
				onremove: true,
				mod: {
					cardUsable(card, player, num) {
						if (card.name === "sha") {
							return num + player.countMark("twhuzhong_sha");
						}
					},
				},
			},
		},
	},
	twfenwang: {
		audio: 2,
		trigger: { source: "damageBegin2", player: "damageBegin4" },
		filter(event, player, name) {
			if (name === "damageBegin2") {
				if (event.hasNature() || event.player === player) {
					return false;
				}
				return player.countCards("h") >= event.player.countCards("h");
			}
			return event.hasNature();
		},
		forced: true,
		logAudio(event, player, name) {
			return name === "damageBegin2" ? "twfenwang2.mp3" : "twfenwang1.mp3";
		},
		async content(event, trigger, player) {
			if (event.triggername === "damageBegin2") {
				player.line(trigger.player);
				trigger.num++;
				return;
			}
			const result = await player
				.chooseToDiscard({
					position: "h",
					prompt: "弃置一张手牌，或令此伤害+1",
					ai: card => 8 - get.value(card),
				})
				.forResult();
			if (!result.bool) {
				trigger.num++;
			}
		},
	},
};

export const translate = {
	xia_zhangwei: "张葳",
	twhuzhong: "护众",
	twhuzhong_info: "当你于出牌阶段使用无属性【杀】指定唯一目标角色时，你可以摸一张牌并选择一项：①为此牌额外选择一个目标；②弃置其一张手牌，此牌结算完毕后，若此牌造成过伤害，则你本阶段可以额外使用一张【杀】。",
	twfenwang: "焚亡",
	twfenwang_info: "锁定技。①当你受到属性伤害时，你须弃置一张手牌或令此伤害+1。②当你对其他角色造成非属性伤害时，若你的手牌数大于等于其，则此伤害+1。",
	"#twhuzhong1": "此难当头，吾誓保百姓无恙！",
	"#twhuzhong2": "天崩于前，吾必先众人而死！",
	"#twfenwang1": "洛阳逢此大难，吾，亦难脱身。",
	"#twfenwang2": "大火之下，黑影，已无所遁形！",
	"#xia_zhangwei:die": "百姓……安否……",
};

export const characterTitle = {
	xia_zhangwei: "舍生取义",
};
