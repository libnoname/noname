import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	xk_luoli: {
		sex: "male",
		group: "qun",
		hp: 4,
		skills: ["xkjuluan", "xkxianxing"],
	},
};

export const skill = {
	//罗历
	xkjuluan: {
		trigger: {
			global: "phaseBefore",
			player: "enterGame",
		},
		forced: true,
		filter(event, player) {
			return event.name !== "phase" || game.phaseNumber === 0;
		},
		async content(event, trigger, player) {
			await lib.skill.xk_qiyijun.qiyi(player);
			if (game.hasPlayer(target => target.getSeatNum() !== 1 && !target.hasSkill("xk_qiyijun") && target !== player)) {
				const result = await player
					.chooseTarget("聚乱：令至多两名其他角色选择是否成为起义军", [1, 2], true, (card, player, target) => target.getSeatNum() !== 1 && !target.hasSkill("xk_qiyijun") && target !== player)
					.set("ai", target => Math.random())
					.forResult();
				if (result.bool && result.targets) {
					for (const target of result.targets) {
						const result2 = await target.chooseBool(`是否响应${get.translation(player)}的号召，成为起义军？`).forResult();
						if (result2.bool) {
							await lib.skill.xk_qiyijun.qiyi(target);
						} else {
							player.line(target, "green");
							await player.discardPlayerCard(target, "h", true);
						}
					}
				}
			}
		},
		group: "xkjuluan_damage",
		subSkill: {
			damage: {
				trigger: {
					source: "damageBegin1",
					player: "damageBegin3",
				},
				forced: true,
				filter(event, player, name) {
					const key = name === "damageBegin1" ? "sourceDamage" : "damage";
					return player.getHistory(key).length === 1;
				},
				async content(event, trigger, player) {
					trigger.num++;
				},
			},
		},
	},
	xkxianxing: {
		trigger: { player: "useCardToPlayered" },
		filter(event, player) {
			if (!event.targets || event.targets.length !== 1) {
				return false;
			}
			if (event.target === player) {
				return false;
			}
			if (!event.card || !get.is.damageCard(event.card)) {
				return false;
			}
			return player.isPhaseUsing();
		},
		logTarget: "target",
		async content(event, trigger, player) {
			player.addTempSkill(`${event.name}_used`);
			player.addMark(`${event.name}_used`, 1, false);
			const num = player.countMark(`${event.name}_used`);
			await player.draw(num);
			if (num > 1) {
				player
					.when("useCardAfter")
					.filter(evt => evt.card === trigger.card)
					.step(async () => {
						if (!game.hasPlayer2(current => current.hasHistory("damage", evt => evt.card === trigger.card))) {
							const { index } = await player
								.chooseControl(`失去${num - 1}点体力`, "此技能本回合失效")
								.set("prompt", "险行：选择一项")
								.set("ai", () => {
									if (get.event().num > 1) {
										return 1;
									}
									return [0, 1].randomGet();
								})
								.set("num", num)
								.forResult();
							if (index === 0) {
								await player.loseHp(num - 1);
							} else {
								player.tempBanSkill("xkxianxing");
							}
						}
					});
			}
		},
		subSkill: {
			used: {
				charlotte: true,
				onremove: true,
				intro: {
					content: "已发动过#次",
				},
			},
		},
	},
	xk_qiyijun: {
		charlotte: true,
		nopop: true,
		forced: true,
		trigger: {
			player: "phaseEnd",
		},
		filter(event, player) {
			if (player.hasHistory("sourceDamage", evt => evt.player && !evt.player.hasSkill("xk_qiyijun"))) {
				return false;
			}
			if (player.hasHistory("useCard", evt => evt.card.name === "sha" && evt.targets?.some(target => !target.hasSkill("xk_qiyijun")))) {
				return false;
			}
			return true;
		},
		async content(event, trigger, player) {
			const result = await player
				.chooseControl("失去“起义军”", "失去1点体力")
				.set("prompt", "起义军：请选择一项")
				.set("choiceList", ["失去“起义军”并弃置所有手牌", "失去1点体力"])
				.set("ai", () => {
					if (player.hp <= 1) {
						return "失去“起义军”";
					}
					return ["失去“起义军”", "失去1点体力"].randomGet();
				})
				.forResult();
			if (result.index === 0) {
				await lib.skill.xk_qiyijun.unQiyi(player);
				const hs = player.getDiscardableCards(player, "h");
				if (hs.length) {
					await player.discard(hs);
				}
			} else {
				await player.loseHp();
			}
		},
		mod: {
			cardUsable(card, player, num) {
				if (card.name === "sha") {
					return num + 1;
				}
			},
		},
		global: "xk_qiyijun_effect",
		qiyi(player) {
			player.addSkill("xk_qiyijun");
			player.markSkillCharacter("xk_qiyijun", "shibing1", "起义军", "已决定起义<br>未起义的角色对你使用【杀】次数+1");
			const next = game.createEvent("becomeQiyi");
			next.player = player;
			next.setContent("emptyEvent");
			return next;
		},
		unQiyi(player) {
			player.removeSkill("xk_qiyijun");
			const next = game.createEvent("removeQiyi");
			next.player = player;
			next.setContent("emptyEvent");
			return next;
		},
		subSkill: {
			effect: {
				trigger: {
					player: "useCard",
				},
				filter(event, player) {
					if (!player.isPhaseUsing() || event.card.name !== "sha") {
						return false;
					}
					player._countPrenum = true;
					const num = player.getCardUsable("sha");
					delete player._countPrenum;
					if (num >= 0) {
						return false;
					}
					return event.targets?.some(target => target.hasSkill("xk_qiyijun"));
				},
				charlotte: true,
				direct: true,
				async content(event, trigger, player) {
					if (!player.getStorage("xk_qiyijun").length) {
						player.when({ global: ["phaseBefore", "phaseAfter", "phaseUseBefore", "phaseUseAfter"] }).step(async () => {
							player.unmarkAuto("xk_qiyijun", player.getStorage("xk_qiyijun"));
						});
					}
					player.markAuto(
						"xk_qiyijun",
						trigger.targets.filter(target => target.hasSkill("xk_qiyijun"))
					);
				},
				mod: {
					cardUsable(card, player, num) {
						if (player._countPrenum || player.hasSkill("xk_qiyijun")) {
							return;
						}
						if (card.name === "sha") {
							return num + game.countPlayer(current => current.hasSkill("xk_qiyijun"));
						}
					},
					playerEnabled(card, player, target) {
						if (card.name !== "sha") {
							return;
						}
						player._countPrenum = true;
						const num = player.getCardUsable(card);
						delete player._countPrenum;
						if (num > 0) {
							return;
						}
						if (game.checkMod(card, player, target, false, "cardUsableTarget", player)) {
							return;
						}
						if (player.getStorage("xk_qiyijun").includes(target)) {
							return false;
						}
						if (!target.hasSkill("xk_qiyijun")) {
							return false;
						}
					},
				},
			},
		},
	},
};

export const translate = {
	xk_qiyijun: "起义军",
	xk_qiyijun_info: "锁定技，①你的出【杀】次数+1。②回合结束时，若你本回合未对没有“起义军”的角色使用过【杀】且未对这些角色造成过伤害，你选择一项：1.失去“起义军”并弃置所有手牌；2.失去1点体力。③没有“起义军”的角色对“起义军”使用【杀】的次数限制+1。",
	xk_luoli: "罗厉",
	xkjuluan: "聚乱",
	xkjuluan_info: "锁定技，①游戏开始时你获得“起义军”，然后你令至多两名不为1号位且没有“起义军”的其他角色依次选择一项：1.获得“起义军”；2.你弃置其一张手牌。②你每回合造成或受到第二次伤害时，此伤害+1。",
	xkxianxing: "险行",
	xkxianxing_info: "出牌阶段，你使用伤害牌指定其他角色为唯一目标后，可以摸X张牌，若如此做，此牌结算完成后，若此牌未造成伤害且X大于1，你选择一项：1.失去X-1点体力；2.本回合此技能失效（X为此技能本回合发动次数）。",
};

export const characterTitle = {
	xk_luoli: "庐江义寇",
};

export const characterIntro = {
	xk_luoli: "罗厉（？—235年），三国时期南海（今广东广州）人，因作乱而被吴国将领吕岱斩杀。",
};

export const rank = "a";

export const rarity = "legend";
