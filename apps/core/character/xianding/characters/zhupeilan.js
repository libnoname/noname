import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	zhupeilan: {
		sex: "female",
		group: "wu",
		hp: 3,
		skills: ["dccilv", "dctongdao"],
	},
};

export const skill = {
	//朱佩兰
	dccilv: {
		audio: 2,
		trigger: { target: "useCardToTargeted" },
		filter(event, player) {
			return get.type(event.card) === "trick" && player.getStorage("dccilv").length < 3;
		},
		async content(event, trigger, player) {
			await player.draw(3 - player.getStorage("dccilv").length);
			if (player.countCards("h") > player.maxHp) {
				let result;
				const list = ["无效", "防伤", "获得"].filter(i => !player.getStorage("dccilv").includes(i));
				if (list.length === 1) {
					result = { control: list[0] };
				} else {
					result = await player
						.chooseControl(list)
						.set("prompt", "辞虑：选择执行并移去一项")
						.set("ai", () => {
							const player = get.event().player;
							const trigger = get.event().getTrigger();
							const card = trigger.card;
							const controls = get.event().controls.slice();
							if (controls.includes("防伤")) {
								if (get.tag(card, "damage")) {
									return "防伤";
								} else {
									controls.remove("防伤");
								}
							}
							if (get.effect(player, trigger.card, trigger.player, player) < 0 && controls.includes("无效")) {
								return "无效";
							}
							return controls[controls.length - 1];
						})
						.forResult();
				}
				const choice = result.control;
				player.popup(choice);
				game.log(player, "选择了", `#y${choice}`);
				switch (choice) {
					case "无效":
						trigger.getParent().excluded.add(player);
						game.log(trigger.card, "对", player, "无效");
						break;
					case "防伤":
						trigger.player.addTempSkill("dccilv_effect");
						trigger.player.markAuto("dccilv_effect", [trigger.card]);
						break;
					case "获得":
						player
							.when({ global: "useCardAfter" })
							.filter(evt => evt === trigger.getParent())
							.step(async (event, trigger, player) => {
								const cards = (trigger.cards || []).filterInD();
								if (cards.length) {
									await player.gain(cards, "gain2");
								}
							});
						break;
				}
				player.markAuto("dccilv", [choice]);
			}
		},
		mark: true,
		intro: {
			markcount: storage => 3 - (storage || []).length,
			content: storage => ((storage || []).length ? `已移去了${storage}项` : "暂未移去任何项"),
		},
		subSkill: {
			effect: {
				audio: "dccilv",
				charlotte: true,
				onremove: true,
				trigger: { source: "damageBegin2" },
				filter(event, player) {
					const evt = event.getParent(2);
					return evt && evt.name === "useCard" && player.getStorage("dccilv_effect").includes(evt.card);
				},
				forced: true,
				async content(event, trigger, player) {
					trigger.cancel();
				},
				ai: {
					notricksource: true,
					skillTagFilter(player, tag, arg) {
						return player.getStorage("dccilv_effect").includes(arg.card);
					},
					effect: {
						player(card, player, target) {
							if (player.getStorage("dccilv_effect").includes(card)) {
								return "zeroplayertarget";
							}
						},
					},
				},
			},
		},
	},
	dctongdao: {
		limited: true,
		audio: 2,
		trigger: { player: "dying" },
		skillAnimation: true,
		animationColor: "fire",
		async cost(event, trigger, player) {
			event.result = await player
				.chooseTarget(get.prompt2(event.skill))
				.set("ai", target => {
					const player = get.event().player;
					if (player.hp + player.countCards("hs", card => player.canSaveCard(card, player)) > 0) {
						return target === player ? 1 : 0;
					}
					return target.hp + 114514;
				})
				.forResult();
		},
		async content(event, trigger, player) {
			const target = event.targets[0];
			player.awakenSkill(event.name);
			const removeSkills = target.getSkills(null, false, false).filter(i => {
				const info = get.info(i);
				return !info || !info.charlotte;
			});
			if (removeSkills.length) {
				target.removeSkill(removeSkills);
			}
			const gainSkills = target.getStockSkills(true, true).filter(i => {
				const info = get.info(i);
				return info && !info.charlotte && (!info.zhuSkill || target.isZhu2());
			});
			if (gainSkills.length) {
				//抽象
				//混沌初开——牢戏
				Object.keys(target.storage)
					.filter(i => gainSkills.some(skill => i.startsWith(skill)))
					.forEach(storage => delete target.storage[storage]);
				target.addSkill(gainSkills);
				const suffixs = ["used", "round", "block", "blocker"];
				for (const skill of gainSkills) {
					const info = get.info(skill);
					if (info.usable !== undefined) {
						if (typeof target.getStat("triggerSkill")[skill] === "number" && target.getStat("triggerSkill")[skill] >= 1) {
							delete target.getStat("triggerSkill")[skill];
						}
						if (typeof target.getStat("skill")[skill] === "number" && target.getStat("skill")[skill] >= 1) {
							delete target.getStat("skill")[skill];
						}
					}
					if (info.round && target.storage[`${skill}_roundcount`]) {
						delete target.storage[`${skill}_roundcount`];
					}
					if (target.storage[`temp_ban_${skill}`]) {
						delete target.storage[`temp_ban_${skill}`];
					}
					if (target.awakenedSkills.includes(skill)) {
						target.restoreSkill(skill);
					}
					for (const suffix of suffixs) {
						if (target.hasSkill(`${skill}_${suffix}`)) {
							target.removeSkill(`${skill}_${suffix}`);
						}
					}
				}
			}
			if (target !== player && target.hp > player.hp) {
				await player.recoverTo(target.hp);
			}
		},
	},
};

export const translate = {
	zhupeilan: "朱佩兰",
	dccilv: "辞虑",
	dccilv_info: "当你成为普通锦囊牌的目标后，你可以摸剩余选项数的牌，然后若你的手牌数大于你的体力上限，则你选择执行并移去一项：①令此牌对你无效；②防止此牌造成的伤害；③于此牌结算完毕后获得此牌对应的所有实体牌。",
	dctongdao: "痛悼",
	dctongdao_info: "限定技，当你进入濒死状态时，你可以选择一名角色，令其将其拥有的技能重置至游戏开始时的状态，然后若其不为你，则你将体力值回复至与其相同。",
	"#dctongdao1": "安定宫无一丈之长，恐难七步成诗。",
	"#dctongdao2": "故峻恶，皓恶甚于峻。",
	"#dccilv1": "妾一介女流，安知社稷之虑。",
	"#dccilv2": "家国无损、宗庙得续，我无异议。",
	"#zhupeilan:die": "生如浮萍，随波而逝……",
};

export const characterTitle = {
	zhupeilan: "景皇后",
};

export const characterIntro = {
	zhupeilan: "景皇后朱氏（234年―265年），吴郡吴县（今江苏省苏州市）人，吴景帝孙休的皇后，野史记载其名为朱佩兰。骠骑将军朱据与朱公主的独生女，吴末帝孙皓的表姐和叔母。出身江南四大姓之一吴郡朱氏。赤乌末年，与孙休成婚，永安元年（258年），孙休继位，封为夫人，永安五年（262年），被立为皇后。孙休去世后为太后，甘露元年秋（265年）被孙皓逼杀，葬于定陵。",
};

export const rank = "bp";

export const rarity = "rare";
