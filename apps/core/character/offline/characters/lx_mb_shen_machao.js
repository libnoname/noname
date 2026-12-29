import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	lx_mb_shen_machao: {
		sex: "male",
		group: "shen",
		hp: 4,
		skills: ["lxyuli", "lxtingwei", "lxjimie"],
		dieAudios: ["mb_shen_machao"],
	},
};

export const skill = {
	//神马超 孩子们这次我不是区了
	lxyuli: {
		audio: "yuli",
		forced: true,
		trigger: {
			source: "damageBegin1",
			player: "damageBegin4",
			global: "damageEnd",
		},
		logAudio(event, player, name) {
			switch (name) {
				case "damageBegin1":
					return ["yuli1.mp3", "yuli2.mp3"];
					break;
				case "damageEnd":
					return ["yuli3.mp3", "yuli4.mp3"];
					break;
				case "damageBegin4":
					return ["yuli5.mp3", "yuli6.mp3"];
					break;
			}
		},
		filter(event, player, name) {
			if (name == "damageBegin1") {
				return !event.hasNature("thunder");
			}
			return event.hasNature("thunder");
		},
		async content(event, trigger, player) {
			switch (event.triggername) {
				case "damageBegin1":
					game.setNature(trigger, "thunder");
					break;
				case "damageBegin4":
					trigger.cancel();
					break;
				case "damageEnd":
					await player.draw({ num: trigger.num });
					break;
			}
		},
		ai: {
			nothunder: true,
			effect: {
				target(card, player, target, current) {
					if (get.tag(card, "thunderDamage")) {
						return "zeroplayertarget";
					}
				},
			},
		},
	},
	lxtingwei: {
		audio: "tingwei",
		logAudio: event => (typeof event == "number" ? `tingwei${event}.mp3` : 2),
		trigger: { player: "useCardToPlayer" },
		filter(event, player) {
			return event.card.name == "sha";
		},
		logTarget: "target",
		async content(event, trigger, player) {
			const target = event.targets[0];
			target.addTempSkill(event.name + "_baiban", { player: "damageAfter" });
			target
				.when({ player: "damageBegin2" })
				.filter(evt => evt.getParent(2) == event.getParent(4))
				.step(async (event, trigger, playerx) => {
					const cards = playerx.getCards("e");
					player.logSkill("lxtingwei", playerx, null, null, [get.rand(3, 4)]);
					if (cards.length) {
						await playerx.modedDiscard({ cards, discarder: player });
					}
					trigger.num++;
				});
		},
		subSkill: {
			baiban: {
				charlotte: true,
				inherit: "baiban",
			},
		},
	},
	lxjimie: {
		audio: "jimie",
		trigger: { player: "phaseJieshuBegin" },
		skillAnimation: true,
		animationColor: "wood",
		filter(event, player) {
			return game.hasPlayer(current => current.hasHistory("damage"));
		},
		async cost(event, trigger, player) {
			const next = player.chooseTarget({
				prompt: get.prompt2(event.skill),
				filterTarget(card, player, target) {
					return target.hasHistory("damage");
				},
				ai(target) {
					const player = get.player();
					const list = [];
					game.countPlayer(current => {
						const num = current.getHistory("damage").reduce((sum, evt) => sum + evt.num, 0);
						if (num > 0) {
							list.push([target, get.damageEffect(target, player, player) * num]);
						}
					});
					if (!list.length) {
						return false;
					}
					list.sort((a, b) => b[1] - a[1]);
					return target == list[0][0];
				},
			});
			next.set(
				"targetprompt2",
				next.targetprompt2.concat([
					target => {
						if (!target.isIn()) {
							return;
						}
						return `寂灭${target.getHistory("damage").reduce((sum, evt) => sum + evt.num, 0)}`;
					},
				])
			);
			event.result = await next.forResult();
		},
		async content(event, trigger, player) {
			const target = event.targets[0];
			const num = target.getHistory("damage").reduce((sum, evt) => sum + evt.num, 0);
			await target.damage({ num, source: player });
			player.addSkill(event.name + "_use");
			player.markAuto(event.name + "_use", [target]);
		},
		subSkill: {
			use: {
				charlotte: true,
				intro: { content: "对$使用牌无次数限制" },
				mod: {
					cardUsableTarget(card, player, target) {
						if (player.getStorage("lxjimie_use").includes(target)) {
							return Infinity;
						}
					},
				},
			},
		},
	},
};

export const translate = {
	lx_mb_shen_machao: "PE手杀神马超",
	lx_mb_shen_machao_prefix: "PE|手杀神",
	lxyuli: "驭雳",
	lxyuli_info: "锁定技，你造成的伤害改为雷电伤害且防止你受到的雷电伤害。有角色受到雷电伤害后，你摸此伤害数张牌。",
	lxtingwei: "霆威",
	lxtingwei_info: "你使用【杀】指定目标时，你可令目标角色所有技能失效直到其下次受到伤害结算后。若其因此受到伤害，则弃置其装备区所有牌且此伤害+1。",
	lxjimie: "寂灭",
	lxjimie_info: "结束阶段，你可对本回合受到过伤害的一名角色造成X点伤害（X为其本回合受到的伤害数且至少为1），然后你对其使用牌无次数限制直到游戏结束。",
};

export const characterTitle = {
	lx_mb_shen_machao: "势震九天",
};

export const rank = "bp";

export const rarity = "rare";
