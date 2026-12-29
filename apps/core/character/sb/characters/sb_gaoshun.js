import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	sb_gaoshun: {
		sex: "male",
		group: "qun",
		hp: 4,
		skills: ["sbxianzhen", "sbjinjiu"],
	},
};

export const skill = {
	//高顺
	sbxianzhen: {
		audio: 2,
		enable: "phaseUse",
		usable: 1,
		filterTarget(card, player, target) {
			if (get.mode() === "identity" && target.getHp() >= player.getHp()) {
				return false;
			}
			return target !== player;
		},
		async content(event, trigger, player) {
			const target = event.targets[0];
			player.addTempSkill("sbxianzhen_attack", "phaseUseAfter");
			player.markAuto("sbxianzhen_attack", target);
		},
		ai: {
			expose: 0.2,
			order(item, player) {
				return get.order({ name: "sha" }) + 1;
			},
			result: {
				target(player, target) {
					if (
						!player.countCards("hs", card => {
							return get.name(card) === "sha" && player.canUse(card, target, false);
						})
					) {
						return -0.1;
					}
					if (target.countCards("h") === 1 && player.canCompare(target)) {
						return -2;
					}
					return -1.5;
				},
			},
		},
		subSkill: {
			attack: {
				audio: "sbxianzhen",
				trigger: { player: "useCardToPlayered" },
				filter(event, player) {
					if (event.card.name !== "sha") {
						return false;
					}
					return player.getStorage("sbxianzhen_attack").includes(event.target) && event.target.isIn() && player.canCompare(event.target);
				},
				charlotte: true,
				onremove: true,
				logTarget: "target",
				check(event, player) {
					return get.attitude(player, event.target) < 0;
				},
				prompt(event, player) {
					return `陷阵：是否与${get.translation(event.target)}拼点？`;
				},
				prompt2(event, player) {
					const target = event.target;
					const card = event.card;
					return `若你赢，${get.translation(card)}无视防具且不计入次数，且若你本回合以此法对其造成的伤害小于2，你对其造成1点伤害；<br>若其拼点牌为【杀】，则你获得之；<br>若其拼点牌为其最后的手牌，则${get.translation(card)}对其造成伤害时，此伤害+1。`;
				},
				//group: "sbxianzhen_record",
				async content(event, trigger, player) {
					const target = trigger.target;
					const card = trigger.card;
					const next = player.chooseToCompare(target);
					const result = await next.forResult();
					if (result.bool) {
						target.addTempSkill("qinggang2");
						target.storage.qinggang2.add(card);
						if (trigger.addCount !== false) {
							trigger.addCount = false;
							const stat = player.getStat("card");
							if (stat[card.name] && stat[card.name] > 0) {
								stat[card.name]--;
							}
						}
						game.log(card, "无视防具且不计入次数限制");
						if (!player.storage.sbxianzhen_damaged) {
							player.storage.sbxianzhen_damaged = (player.storage.sbxianzhen_damaged || 0) + 1;
							player.when("phaseAfter").step(async () => {
								delete player.storage.sbxianzhen_damaged;
							});
						} else {
							player.storage.sbxianzhen_damaged++;
						}
						if (player.storage.sbxianzhen_damaged <= 1) {
							await target.damage();
							await game.delayx();
						}
					}
					const toGain = [];
					for (const lose_list of next.lose_list) {
						const comparer = lose_list[0];
						let cards = lose_list[1];
						if (!Array.isArray(cards)) {
							cards = [cards];
						}
						if (comparer === player) {
							continue;
						}
						for (const card of cards) {
							if (get.name(card, comparer) === "sha" && get.position(card, true) === "d") {
								toGain.push(card);
							}
						}
					}
					if (toGain.length) {
						await player.gain({ cards: toGain, animate: "gain2" });
					}
					if (player.getStorage("sbxianzhen_recorded").includes(target)) {
						const id = target.playerid;
						const map = trigger.getParent().customArgs;
						if (!map[id]) {
							map[id] = {};
						}
						if (typeof map[id].extraDamage !== "number") {
							map[id].extraDamage = 0;
						}
						map[id].extraDamage++;
						game.log(card, "对", target, "造成的伤害+1");
					}
				},
				intro: {
					content: "本阶段对$使用牌无距离限制，且使用杀指定其为目标后可以与其拼点",
				},
				mod: {
					targetInRange(card, player, target) {
						if (player.getStorage("sbxianzhen_attack").includes(target)) {
							return true;
						}
					},
				},
			},
			record: {
				trigger: {
					global: "loseAsyncEnd",
				},
				charlotte: true,
				silent: true,
				filter(event, player) {
					if (event.getParent(2).name !== "sbxianzhen_attack") {
						return false;
					}
					return game.hasPlayer(current => {
						if (current.countCards("h")) {
							return false;
						}
						const evt = event.getl(current);
						return evt && evt.hs && evt.hs.length;
					});
				},
				async content(event, trigger, player) {
					const targets = [];
					game.countPlayer(current => {
						if (current.countCards("h")) {
							return false;
						}
						const evt = trigger.getl(current);
						if (evt && evt.hs && evt.hs.length) {
							targets.add(current);
						}
					});
					if (!player.storage.sbxianzhen_recorded) {
						player.when("sbxianzhen_attackAfter").step(async () => {
							delete player.storage.sbxianzhen_recorded;
						});
					}
					player.markAuto("sbxianzhen_recorded", targets);
				},
			},
		},
	},
	sbjinjiu: {
		audio: 2,
		inherit: "rejinjiu",
		group: ["sbjinjiu_decrease", "sbjinjiu_compare"],
		global: "sbjinjiu_global",
		subSkill: {
			decrease: {
				audio: "sbjinjiu",
				forced: true,
				trigger: { player: "damageBegin3" },
				filter(event, player) {
					return event.getParent(evt => evt.name === "useCard" && evt.card === event.card).jiu;
				},
				async content(event, trigger, player) {
					trigger.num = 1;
				},
				ai: {
					filterDamage: true,
					skillTagFilter(player, tag, arg) {
						return arg && arg.jiu;
					},
				},
			},
			global: {
				mod: {
					cardEnabled(card, player) {
						if (card.name === "jiu" && _status.currentPhase && _status.currentPhase !== player && _status.currentPhase.hasSkill("sbjinjiu")) {
							return false;
						}
					},
					cardSavable(card, player) {
						if (card.name === "jiu" && _status.currentPhase && _status.currentPhase !== player && _status.currentPhase.hasSkill("sbjinjiu")) {
							return false;
						}
					},
				},
			},
			compare: {
				trigger: {
					global: "compare",
				},
				filter(event, player) {
					const participant = [event.player];
					if (event.targets) {
						participant.addArray(event.targets);
					} else {
						participant.add(event.target);
					}
					if (!participant.includes(player)) {
						return false;
					}
					if (event.player !== player && event.card1 && event.card1.name === "jiu") {
						return true;
					}
					if (event.target !== player && event.card2 && event.card2.name === "jiu") {
						return true;
					}
					return false;
				},
				forced: true,
				direct: true,
				async content(event, trigger, player) {
					for (const [role, ind] of [
						["player", 1],
						["target", 2],
					]) {
						const current = trigger[role];
						const card = trigger[`card${ind}`];
						if (current !== player && card && card.name === "jiu") {
							await player.logSkill("sbjinjiu_compare", current);
							game.log(current, "拼点牌点数视为", "#yA");
							trigger[`num${ind}`] = 1;
						}
					}
				},
			},
		},
	},
};

export const translate = {
	sb_gaoshun: "谋高顺",
	sb_gaoshun_prefix: "谋",
	sbxianzhen: "陷阵",
	sbxianzhen_info_identity: "出牌阶段限一次。你可以选择一名体力值小于你的角色，你于本阶段获得如下效果：⒈你对其使用牌无距离限制；⒉当你使用【杀】指定其为目标后，你可以与其拼点：若你赢，此【杀】无视防具且不计入次数，且若你本回合以此法对其造成的伤害小于1，你对其造成1点伤害；若其拼点牌为【杀】，则你获得之。",
	sbxianzhen_info: "出牌阶段限一次。你可以选择一名其他角色，你于本阶段获得如下效果：⒈你对其使用牌无距离限制；⒉当你使用【杀】指定其为目标后，你可以与其拼点：若你赢，此【杀】无视防具且不计入次数，且若你本回合以此法对其造成的伤害小于1，你对其造成1点伤害；若其拼点牌为【杀】，则你获得之。",
	sbjinjiu: "禁酒",
	sbjinjiu_info: "锁定技。①你的【酒】均视为【杀】。②当你受到酒【杀】的伤害时，你令此伤害减至1。③其他角色不能于你的回合内使用【酒】。④当一名其他角色的拼点牌亮出后，若你为发起者或参与者且此牌为【酒】，则此牌的点数视为A。",
	"#sbxianzhen1": "陷阵营中，皆是以一敌百之士！",
	"#sbxianzhen2": "军令既出，使命必完！",
	"#sbjinjiu1": "军规严戒，不容稍纵形骸！",
	"#sbjinjiu2": "黄汤乱军误事，不可不禁！",
	"#sb_gaoshun:die": "宁为断头鬼，不当受降虏……",
};

export const characterTitle = {
	sb_gaoshun: "攻无不克",
};

export const rank = "b";

export const rarity = "rare";
