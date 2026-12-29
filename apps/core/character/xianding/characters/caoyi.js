import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	caoyi: {
		sex: "female",
		group: "wei",
		hp: 4,
		skills: ["dcmiyi", "dcyinjun"],
	},
};

export const skill = {
	//曹轶
	dcmiyi: {
		audio: 2,
		trigger: { player: "phaseZhunbeiBegin" },
		direct: true,
		async content(event, trigger, player) {
			if (_status.connectMode) {
				game.broadcastAll(() => {
					_status.noclearcountdown = true;
				});
			}
			let result = await player
				.chooseControl(["回复体力", "受到伤害"], "cancel2")
				.set("choiceList", ["令你即将选择的角色各回复1点体力", "令你即将选择的角色各受到你造成的1点伤害"])
				.set("prompt", get.prompt("dcmiyi"))
				.set("ai", () => {
					return get.event().choice;
				})
				.set(
					"choice",
					(() => {
						let damage = 0;
						game.countPlayer(current => {
							let eff = get.damageEffect(current, player, player);
							if (!current.isDamaged()) {
								if (eff > 0) {
									eff = -eff;
								}
							} else if (current.hasSkillTag("maixie")) {
								if (get.attitude(player, current) <= 0) {
									if (current.getHp(true) >= 2) {
										eff = 0;
									} else {
										eff /= 10;
									}
								} else if (current.getHp(true) >= 2) {
									eff += 30;
								}
							} else {
								eff /= 3;
							}
							damage += eff;
						});
						if (damage < -20) {
							return 0;
						}
						if (damage > 5) {
							return 1;
						}
						if (lib.skill.mbhuiyao.getUnrealDamageTargets(player, [[player], game.filterPlayer()])) {
							return 0;
						}
						return "cancel2";
					})()
				)
				.forResult();
			if (result.control === "cancel2") {
				if (_status.connectMode) {
					game.broadcastAll(() => {
						delete _status.noclearcountdown;
						game.stopCountChoose();
					});
				}
				return event.finish();
			}
			const func = ["recover", "damage"];
			const index = result.index;
			const fn = func[index];
			result = await player
				.chooseTarget(`蜜饴：令任意名角色${result.control.slice(0, 2)}1点${result.control.slice(2)}`, [1, Infinity])
				.set("ai", target => {
					const toDamage = get.event().toDamage;
					let eff = get.damageEffect(target, player, player);
					if (toDamage) {
						if (target.hasSkillTag("maixie")) {
							if (get.attitude(player, target) <= 0) {
								if (target.getHp(true) >= 2) {
									eff = 0;
								} else {
									eff /= 10;
								}
							} else if (target.getHp(true) >= 2) {
								eff += 30;
							}
						}
						return eff;
					}
					if (!target.isDamaged()) {
						eff *= -2;
					}
					if (target.getHp(true) >= 2) {
						return -eff;
					}
					return 0;
				})
				.set("toDamage", result.index === 1)
				.forResult();
			if (_status.connectMode) {
				game.broadcastAll(() => {
					delete _status.noclearcountdown;
					game.stopCountChoose();
				});
			}
			if (!result.bool) {
				return event.finish();
			}
			const targets = result.targets.slice().sortBySeat();
			player.logSkill("dcmiyi", targets, fn === "damage" ? "fire" : "green");
			while (targets.length) {
				const target = targets.shift();
				if (!target.isIn()) {
					continue;
				}
				target[fn]();
				const source = player;
				target.when({ global: "phaseJieshuBegin" }).step(async (event, trigger, player) => {
					if (source.isIn()) {
						if (!trigger._dcmiyi_logged) {
							source.logSkill("dcmiyi");
							trigger._dcmiyi_logged = true;
						}
						source.line(player, fn === "damage" ? "fire" : "green");
					}
					player[func[1 - index]](source);
				});
			}
		},
	},
	dcyinjun: {
		audio: 2,
		trigger: { player: "useCardAfter" },
		filter(event, player) {
			if (get.name(event.card, false) !== "sha" && get.type2(event.card) !== "trick") {
				return false;
			}
			if (event.targets.length !== 1 || !event.targets[0].isIn()) {
				return false;
			}
			if (!player.canUse(new lib.element.VCard({ name: "sha", isCard: true }), event.targets[0], false)) {
				return false;
			}
			return player.hasHistory("lose", evt => {
				if ((evt.relatedEvent || evt.getParent()) !== event) {
					return false;
				}
				return event.cards.every(card => {
					return evt.hs.includes(card);
				});
			});
		},
		prompt2(event, player) {
			return `视为对${get.translation(event.targets)}使用一张无伤害来源的【杀】`;
		},
		check(event, player) {
			const sha = new lib.element.VCard({ name: "sha", isCard: true });
			return Math.max(...[event.targets[0], player].map(source => get.effect(event.targets[0], sha, source, player))) > 0;
		},
		logTarget: "targets",
		async content(event, trigger, player) {
			const target = trigger.targets[0];
			await player.useCard(new lib.element.VCard({ name: "sha", isCard: true }), target, false).set("oncard", () => {
				get.event().customArgs.default.customSource = {
					isDead: () => true,
				};
			});
			if (player.getHistory("useSkill", evt => evt.skill === "dcyinjun").length > player.getHp()) {
				player.tempBanSkill("dcyinjun");
			}
		},
	},
};

export const translate = {
	caoyi: "曹轶",
	dcmiyi: "蜜饴",
	dcmiyi_info: "准备阶段，你可以选择一项：1.回复1点体力；2.受到你造成的1点伤害。然后你令任意名角色执行该项。若如此做，这些角色于结束阶段执行另一项。",
	dcyinjun: "寅君",
	dcyinjun_info: `当你使用对应实体牌均为你的手牌的【杀】或锦囊牌结算结束后，若此牌目标为1，你可以视为对该目标使用一张无伤害来源的【杀】。然后若你本回合发动此技能的次数大于你的体力值，此技能失效直到回合结束。`,
	"#dcmiyi1": "百战黄沙苦，舒颜红袖甜。",
	"#dcmiyi2": "撷蜜凝饴糖，入喉润心颜。",
	"#dcyinjun1": "既乘虎豹之威，当弘大魏万年。",
	"#dcyinjun2": "今日青锋在手，可驯四方虎狼。",
	"#caoyi:die": "霜落寒鸦浦，天下无故人……",
};

export const characterTitle = {
	caoyi: "飒姿缔燹",
};

export const characterIntro = {
	caoyi: "曹轶，游卡桌游旗下产品《三国杀》原创角色。设定上为曹纯所收养的孙女，从小受到曹纯的教导，在军营中长大，性情坚毅有担当，军事谋略丰富，战斗能力超强。曹轶喜欢美食，特别是甜食，并且擅长制作各种点心。她身边跟随的雪白小老虎是曹纯在她及笄时送的生辰礼物，希望她如小老虎一样，英勇无畏。曹轶与曹婴交好，两人以姐妹相称。曹轶成年后继承祖父衣钵，接手精锐部队“虎豹骑”，成为新的虎豹骑的统领者。",
};

export const rank = "bm";

export const rarity = "rare";
