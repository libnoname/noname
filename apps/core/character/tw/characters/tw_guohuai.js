import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	tw_guohuai: {
		sex: "male",
		group: "wei",
		hp: 4,
		skills: ["twjingce", "yuzhang"],
		dieAudios: ["guohuai"],
	},
};

export const skill = {
	//Powered by @污言噫对
	twjingce: {
		marktext: "策",
		intro: {
			name: "策",
			content: "mark",
		},
		audio: 2,
		trigger: { player: "useCardAfter" },
		frequent: true,
		filter(event, player) {
			const evt = event.getParent("phaseUse");
			if (!evt || evt.player !== player) {
				return false;
			}
			const history = player.getHistory("useCard", evtx => {
				return evtx.getParent("phaseUse") === evt;
			});
			return history && history.indexOf(event) === player.hp - 1;
		},
		frequent: true,
		async content(event, trigger, player) {
			await player.draw(2);
			if (
				player.getHistory("sourceDamage").length ||
				player.getHistory("gain", evt => {
					return evt.getParent("phaseUse") === trigger.getParent("phaseUse") && evt.getParent().name === "draw";
				}).length > 1
			) {
				player.addMark("twjingce", 1);
			}
		},
	},
	yuzhang: {
		audio: 2,
		trigger: {
			player: "damageEnd",
		},
		filter(event, player) {
			return event.source && player.hasMark("twjingce");
		},
		async cost(event, trigger, player) {
			const { source } = trigger;
			const choiceList = [`令${get.translation(source)}本回合不能再使用或打出牌`];
			if (source.hasCards("he")) {
				choiceList.push(`令${get.translation(source)}弃置两张牌`);
			}
			const result = await player
				.chooseControl({
					controls: ["cancel2"],
					prompt2: get.prompt2(event.skill),
					choiceList,
					ai: () => {
						if (get.attitude(player, source) >= 0) {
							return "cancel2";
						}
						if (source.hasSkillTag("noh") || source.hasSkillTag("noe") || source.countCards("h") >= 4) {
							return 0;
						}
						if (source.hp > 1 && source.countCards("he") > 1) {
							return 1;
						}
						return [0, 1].randomGet();
					},
				})
				.forResult();
			event.result = {
				bool: result.control !== "cancel2",
				targets: [source],
				cost_data: result.index,
			};
		},
		async content(event, trigger, player) {
			const { source } = trigger;
			player.removeMark("twjingce", 1);
			if (event.cost_data === 0) {
				source.addTempSkill("yuzhang_dontuse");
			} else {
				await source.chooseToDiscard({
					position: "he",
					selectCard: 2,
					forced: true,
				});
			}
		},
		group: "yuzhang_skip",
		subSkill: {
			skip: {
				audio: "yuzhang",
				trigger: {
					player: ["phaseZhunbeiBefore", "phaseJudgeBefore", "phaseDrawBefore", "phaseUseBefore", "phaseDiscardBefore", "phaseJieshuBefore"],
				},
				filter(event, player) {
					return player.hasMark("twjingce");
				},
				prompt2(event, player) {
					const list = lib.skill.yuzhang.subSkill.skip.trigger.player.slice().map(i => i.slice(0, -6));
					const phaseName = ["准备", "判定", "摸牌", "出牌", "弃牌", "结束"][list.indexOf(event.name)];
					return `弃置一枚“策”并跳过${phaseName}阶段`;
				},
				check(event, player) {
					if (event.name === "phaseDiscard") {
						return player.needsToDiscard();
					}
					if (event.name === "phaseJudge") {
						return player.hasCards("j");
					}
					return false;
				},
				async content(event, trigger, player) {
					player.removeMark("twjingce", 1);
					trigger.cancel();
				},
			},
			dontuse: {
				charlotte: true,
				mark: true,
				mod: {
					cardEnabled(card) {
						return false;
					},
					cardRespondable(card) {
						return false;
					},
					cardSavable(card) {
						return false;
					},
				},
				intro: {
					content: "不能使用或打出牌",
				},
			},
		},
		ai: {
			combo: "twjingce",
		},
	},
};

export const translate = {
	tw_guohuai: "TW郭淮",
	tw_guohuai_prefix: "TW",
	twjingce: "精策",
	twjingce_info: "当你于出牌阶段使用第X张牌结算完毕后，你可以摸两张牌（X为你的体力值）。若此阶段你此前已摸过牌或本回合造成过伤害，你获得一枚“策”标记。",
	yuzhang: "御嶂",
	yuzhang_info: "你可以弃置一枚“策”标记，然后跳过一个阶段。当你受到伤害后，你可弃置一枚“策”标记，然后选择一项：⒈令伤害来源弃置两张牌；⒉令伤害来源本回合不能再使用或打出牌。",
	"#twjingce1": "方策精详，有备无患。",
	"#twjingce2": "精兵拒敌，策守如山。",
	"#yuzhang1": "吾已料敌布防，蜀军休想进犯！",
	"#yuzhang2": "诸君依策行事，定保魏境无虞！",
};

export const characterTitle = {
	tw_guohuai: "屡破羌胡",
};

export const rank = "am";

export const rarity = "legend";
