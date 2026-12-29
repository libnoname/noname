import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	yj_madai: {
		sex: "male",
		group: "qun",
		hp: 4,
		skills: ["yinfeng", "longxiao", "juechou", "mashu"],
	},
};

export const skill = {
	//马岱
	yinfeng: {
		audio: 4,
		logAudio: index => (typeof index == "number" ? `yinfeng${index}.mp3` : 2),
		forced: true,
		direct: true,
		trigger: {
			player: "damageBegin3",
			source: "damageBegin1",
		},
		filter(event, player) {
			return event.source?.isIn() || event.player?.isIn();
		},
		async content(event, trigger, player) {
			const source2 = trigger.source == player ? "你" : get.translation(trigger.source),
				player2 = trigger.player == player ? "你" : get.translation(trigger.player);
			const bool = event.triggername == "damageBegin3";
			const cards = trigger.cards?.filterInD();
			const result = trigger.player?.isIn()
				? await player
						.chooseControl({
							controls: ["选项一", "选项二"],
							choiceList: [`令${trigger.source?.isIn() ? source2 : ""}${trigger.player?.isIn() ? (trigger.source == trigger.player ? "" : `与${player2}`) : ""}本回合无法回复体力`, `令${player2}${cards?.length ? `获得${get.translation(cards)}，并` : ""}于伤害结算后减1点体力上限`],
							ai() {
								const { player, source2, player2, bool, cards } = get.event();
								if (bool) {
									if (player.maxHp > 2 && cards?.length) {
										return "选项二";
									}
									if (player.getHp() <= 2) {
										return "选项二";
									}
									return "选项一";
								}
								if (get.attitude(player, player2) > 0 && cards?.length) {
									return "选项二";
								}
								if (get.attitude(player, player2) < 0 && player2.maxHp <= 2) {
									return "选项二";
								}
								return "选项一";
							},
							cards,
							bool,
							source2: trigger.source,
							player2: trigger.player,
						})
						.forResult()
				: { control: "选项一" };
			if (typeof result?.control == "string") {
				const control = result.control;
				player.logSkill(event.name, control == "选项一" ? [trigger.source, trigger.player] : [trigger.player], null, null, [control == "选项一" ? get.rand(1, 2) : get.rand(3, 4)]);
				if (control == "选项一") {
					if (trigger.source?.isIn()) {
						trigger.source.addTempSkill(event.name + "_effect");
					}
					if (trigger.player?.isIn()) {
						trigger.player.addTempSkill(event.name + "_effect");
					}
				} else {
					trigger.player.gain({ cards, animate: "gain2" });
					trigger.player
						.when({ player: "damageAfter" })
						.filter(evt => evt == trigger)
						.step(async (event, trigger, player) => await player.loseMaxHp());
				}
			}
		},
		subSkill: {
			effect: {
				mark: true,
				charlotte: true,
				intro: { content: "本回合不能回复体力" },
				trigger: { player: "recoverBefore" },
				forced: true,
				firstDo: true,
				async content(event, trigger, player) {
					trigger.cancel();
				},
				ai: {
					effect: {
						target(card, player, target) {
							if (get.tag(card, "recover")) {
								return "zeroplayertarget";
							}
						},
					},
				},
			},
		},
	},
	longxiao: {
		audio: 2,
		forced: true,
		trigger: { global: ["gainMaxHpEnd", "loseMaxHpEnd"] },
		filter(event, player) {
			return event.player?.isIn();
		},
		async content(event, trigger, player) {
			await player.draw();
		},
		mod: {
			cardUsableTarget(card, player, target) {
				if (target.getDamagedHp() < player.getDamagedHp()) {
					return true;
				}
			},
		},
	},
	juechou: {
		audio: 2,
		enable: "phaseUse",
		limited: true,
		skillAnimation: true,
		animationColor: "wood",
		filterTarget(card, player, target) {
			return get.distance(player, target) <= 1 && target.isDamaged();
		},
		selectTarget: -1,
		manualConfirm: true,
		multiline: true,
		multitarget: true,
		async content(event, trigger, player) {
			player.awakenSkill(event.name);
			const targets = event.targets.sortBySeat();
			await game.doAsyncInOrder(targets, async target => {
				const num = target.maxHp - target.getHp();
				if (num > 0) {
					await target.loseMaxHp({ num });
				}
			});
		},
		ai: {
			order: 13,
			result: {
				target(player, target) {
					if (game.hasPlayer(current => current.isDamaged() && get.distance(player, current) <= 1 && get.attitude(player, current) < 0)) return -1;
					return 0;
				},
			},
		},
	},
};

export const translate = {
	yj_madai: "☆马岱",
	yj_madai_prefix: "☆",
	yinfeng: "隐锋",
	yinfeng_info: "锁定技，你造成或受到伤害时，选择一项：1.伤害来源与受伤角色本回合不能回复体力；2.受伤角色获得此伤害牌，并于伤害结算后减1点体力上限。",
	longxiao: "陇骁",
	longxiao_info: "锁定技，一名角色的体力上限变化后，你摸一张牌；你对已损失体力值小于你的角色使用牌无次数限制。",
	juechou: "决仇",
	juechou_info: "限定技，出牌阶段，你可令距离1以内的所有角色各将体力上限调整至与其体力值相同。",
	"#yinfeng1": "只待叔父一令，必除奸贼！",
	"#yinfeng2": "马门犹在，老贼休想安生！",
	"#yinfeng3": "伏波忠血未断，国贼自当授首！",
	"#yinfeng4": "家仇在骨，当速报兄长知悉！",
	"#longxiao1": "寒风复卷陇上，兴兵又叩潼关！",
	"#longxiao2": "夜雪映吾素铠，西风传吾军威！",
	"#juechou1": "一族之血尽洒许都，不雪此仇誓不为人！",
	"#juechou2": "每思此仇眦目裂齿，纵归九泉何面亲族！",
	"#yj_madai:die": "一夜之间，如何铸此坚城……",
};

export const characterTitle = {
	yj_madai: "银锋陇骑",
};

export const rank = "bp";

export const rarity = "epic";
