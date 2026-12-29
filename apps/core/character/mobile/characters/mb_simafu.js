import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	mb_simafu: {
		sex: "male",
		group: "wei",
		hp: 3,
		skills: ["mbpanxiang", "mbchenjie"],
		names: "司马|孚",
		groupBorder: "jin",
	},
};

export const skill = {
	//新司马孚
	mbpanxiang: {
		initSkill(skill) {
			if (!lib.skill[skill]) {
				lib.skill[skill] = {
					charlotte: true,
					onremove(player, skill) {
						delete player.storage[skill];
						player.removeTip(skill);
					},
					mark: true,
					marktext: "襄",
					intro: {
						markcount: () => 0,
						content: storage => `上次${get.translation(storage[1])}对你发动【蹒襄】选择的选项是：${storage[0]}`,
					},
				};
				lib.translate[skill] = "蹒襄";
			}
		},
		init(player, skill) {
			game.countPlayer(current => {
				const history = game.getAllGlobalHistory("everything", evt => evt.name == skill && evt.player == player && evt.targets?.[0] == current);
				if (history.length) {
					const { control } = history.at(-1).cost_data;
					const mark = `${skill}_${player.playerid}`;
					game.broadcastAll(lib.skill.mbpanxiang.initSkill, mark);
					const storage = [control, player];
					current.storage[mark] = storage;
					current.addSkill(mark);
					current.markSkill(mark);
					current.addTip(mark, `${get.translation(mark)}(${get.translation(storage[1])}) ${storage[0]}`);
				}
			});
		},
		onremove(player, skill) {
			delete player.storage[skill];
			game.countPlayer(current => {
				current.removeSkill(`${skill}_${player.playerid}`);
			});
		},
		audio: 4,
		trigger: { global: "damageBegin3" },
		async cost(event, trigger, player) {
			const { player: target, source, card } = trigger;
			const history = game.getAllGlobalHistory("everything", evt => evt.name == event.skill && evt.player == player && evt.targets?.[0] == target);
			const [SUB, ADD] = ["减伤", "加伤"];
			const list = ["减伤", "加伤"].filter(text => {
				if (!history.length) {
					return true;
				}
				const { control } = history.at(-1).cost_data;
				return text !== control;
			});
			list.push("cancel2");
			let prompt = `${get.translation(target)}即将受到${source ? "来自" + get.translation(source) : "无来源"}的${trigger.num}点伤害，你可以选择一项：`;
			const choiceTexts = [`⒈令此伤害-1${source && source.isIn() ? "，" + get.translation(source) + "摸两张牌" : ""}；`, `⒉令此伤害+1，${get.translation(target)}摸三张牌。`];
			if (!list.includes(SUB)) {
				choiceTexts[0] = `<span style="text-decoration: line-through;">${choiceTexts[0]}（上次选过）</span>`;
			}
			if (!list.includes(ADD)) {
				choiceTexts[1] = `<span style="text-decoration: line-through;">${choiceTexts[1]}（上次选过）</span>`;
			}
			choiceTexts.forEach(text => (prompt += text));
			const result = await player
				.chooseControl(list)
				.set("prompt", get.prompt(event.skill, target))
				.set("prompt2", prompt)
				.set("ai", () => {
					return get.event().choice;
				})
				.set(
					"choice",
					(() => {
						const damageEff = get.damageEffect(target, source, player);
						const att = get.attitude(player, target),
							attSource = get.attitude(player, source);
						const canFilterDamage = target.hasSkillTag("filterDamage", null, {
							player: source,
							card,
						});
						if (list.includes(ADD)) {
							if (damageEff > 0) {
								if (!canFilterDamage && target.getHp() <= trigger.num + 1) {
									return ADD;
								}
							} else {
								if (att > 0 && (damageEff === 0 || canFilterDamage)) {
									return ADD;
								}
								if (
									target.getHp() +
										target.countCards("hs", card => {
											return target.canSaveCard(card, target);
										}) >
										trigger.num + 1 &&
									!list.includes(SUB)
								) {
									return ADD;
								}
							}
						}
						if (list.includes(SUB)) {
							if (att > 0 && attSource >= 0) {
								return SUB;
							}
							if (canFilterDamage && att > 0) {
								return "cancel2";
							}
							if (damageEff > 0) {
								if (target.getHp() > trigger.num && attSource > 0 && source.countCards("h") + source.getHp() <= 4) {
									return SUB;
								}
							} else {
								if (att > 0) {
									if (trigger.num >= target.getHp()) {
										return SUB;
									}
									if (
										source &&
										!source.countCards("hs", card => {
											return source.canUse(card, target, true) && get.effect(target, card, source, player) > 0;
										})
									) {
										return Math.random() < 0.7 && list.includes(ADD) ? ADD : "cancel2";
									}
								} else {
									if (attSource >= 0) {
										return SUB;
									}
									if (target.hasSkillTag("maixie") && trigger.num === 1 && damageEff < -20) {
										return SUB;
									}
								}
							}
						}
						return "cancel2";
					})()
				)
				.forResult();
			if (result.control !== "cancel2") {
				event.result = {
					bool: true,
					cost_data: {
						control: result.control,
					},
				};
			}
		},
		logTarget: "player",
		logAudio(event, player, name, indexedData, evt) {
			const { control } = evt.cost_data;
			return control == "减伤" ? ["mbpanxiang1.mp3", "mbpanxiang2.mp3"] : ["mbpanxiang3.mp3", "mbpanxiang4.mp3"];
		},
		async content(event, trigger, player) {
			const { control } = event.cost_data;
			const { player: target, source } = trigger;
			player.markAuto("mbpanxiang_mark", [trigger.player]);
			const skill = `mbpanxiang_${player.playerid}`;
			game.broadcastAll(lib.skill.mbpanxiang.initSkill, skill);
			const storage = [control, player];
			target.storage[skill] = storage;
			target.addSkill(skill);
			target.markSkill(skill);
			target.addTip(skill, `${get.translation(skill)}(${get.translation(storage[1])}) ${storage[0]}`);
			if (control === "减伤") {
				trigger.num--;
				game.log(player, "令此伤害", "#y-1");
				if (source && source.isIn()) {
					await source.draw(2);
				}
			} else {
				trigger.num++;
				game.log(player, "令此伤害", "#y+1");
				await target.draw(3);
			}
		},
		subSkill: {
			mark: {
				mark: true,
				marktext: "襄",
				charlotte: true,
				intro: {
					content: "已对$发动过〖蹒襄〗",
				},
			},
		},
	},
	mbchenjie: {
		audio: 2,
		trigger: { global: "dieAfter" },
		filter(event, player) {
			return (
				player.hasSkill("mbpanxiang", null, false, false) &&
				player.hasAllHistory("useSkill", evt => {
					return evt.skill === "mbpanxiang" && evt.targets.includes(event.player);
				})
			);
		},
		forced: true,
		async content(event, trigger, player) {
			const cards = player.getCards("hej", card => lib.filter.cardDiscardable(card, player, "mbchenjie"));
			if (cards.length) {
				await player.discard(cards);
			}
			await player.draw(4);
		},
		ai: {
			combo: "mbpanxiang",
		},
	},
};

export const translate = {
	mb_simafu: "手杀司马孚",
	mb_simafu_prefix: "手杀",
	mbpanxiang: "蹒襄",
	mbpanxiang_info: "当一名角色受到伤害时，你可以选择一项（不能与上次你因其发动此技能时选择的选项相同）：⒈令此伤害-1，伤害来源摸两张牌；⒉令此伤害+1，其摸三张牌。",
	mbchenjie: "臣节",
	mbchenjie_info: `锁定技，当一名角色死亡后，若你有${get.poptip("mbpanxiang")}且其成为过你${get.poptip("mbpanxiang")}的目标，你弃置区域里的所有牌，摸四张牌。`,
	"#mbpanxiang1": "殿下当以国事为重，奈何效匹夫之孝乎？",
	"#mbpanxiang2": "诸君当早拜嗣君，以镇海内，而但哭邪？",
	"#mbpanxiang3": "身负托孤之重，但坐谈清论，此亦可乎？",
	"#mbpanxiang4": "老臣受命督军，自竭拒吴蜀于疆外。",
	"#mbchenjie1": "身为魏臣，终不背魏。",
	"#mbchenjie2": "杀陛下者，臣之罪也。",
	"#mb_simafu:die": "生此篡逆之事，罪臣难辞其咎……",
};

export const characterTitle = {
	mb_simafu: "徒难夷惠",
};

export const rank = "bp";

export const rarity = "epic";
