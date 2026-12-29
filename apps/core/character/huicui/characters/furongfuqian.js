import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	furongfuqian: {
		sex: "male",
		group: "shu",
		hp: 4,
		maxHp: 6,
		skills: ["dcxuewei", "dcyuguan"],
		names: "傅|肜-傅|佥",
	},
};

export const skill = {
	//二傅
	dcxuewei: {
		audio: 2,
		trigger: { player: "phaseJieshuBegin" },
		direct: true,
		async content(event, trigger, player) {
			const result = await player
				.chooseTarget(get.prompt2("dcxuewei"), (card, player, target) => {
					return target.hp <= player.hp;
				})
				.set("ai", target => {
					var player = _status.event.player;
					return get.effect(target, { name: "tao" }, player, player) + 0.1;
				})
				.forResult();
			if (result.bool) {
				var target = result.targets[0];
				player.logSkill("dcxuewei", target);
				player.addTempSkill("dcxuewei_shelter", { player: "phaseBegin" });
				player.markAuto("dcxuewei_shelter", [target]);
			}
		},
		ai: { threaten: 1.1 },
		subSkill: {
			shelter: {
				audio: "dcxuewei",
				trigger: { global: "damageBegin4" },
				filter(event, player) {
					return player.getStorage("dcxuewei_shelter").includes(event.player);
				},
				charlotte: true,
				forced: true,
				onremove: true,
				logTarget: "player",
				marktext: "卫",
				intro: { content: "保护对象：$" },
				async content(event, trigger, player) {
					trigger.cancel();
					await player.loseHp();
					if (trigger.player != player) {
						await game.asyncDraw([player, trigger.player]);
					} else {
						await player.draw("nodelay");
					}
					await game.delayx();
				},
				ai: {
					filterDamage: true,
					skillTagFilter(player, tag, arg) {
						if (arg && arg.player && arg.player.hasSkillTag("jueqing", false, player)) {
							return false;
						}
						return true;
					},
				},
			},
		},
	},
	dcyuguan: {
		audio: 2,
		trigger: { global: "phaseEnd" },
		filter(event, player) {
			var num = player.getDamagedHp();
			if (num == 0) {
				return false;
			}
			return !game.hasPlayer(current => {
				return current.getDamagedHp() > num;
			});
		},
		check(event, player) {
			var num = player.getDamagedHp() - 1;
			if (num <= 0) {
				return false;
			}
			return (
				game.countPlayer(target => {
					if (player === target) {
						return player.maxHp - player.countCards("h") - 1;
					}
					if (get.attitude(player, target) > 0) {
						return target.maxHp - target.countCards("h");
					}
					return 0;
				}) > 1
			);
		},
		async content(event, trigger, player) {
			await player.loseMaxHp();
			const num = player.getDamagedHp();
			if (!player.isIn() || !num) {
				return;
			}
			const result = await player
				.chooseTarget("御关：令至多" + get.cnNumber(num) + "名角色将手牌摸至体力上限", [1, Math.min(game.countPlayer(), num)], true)
				.set("ai", target => {
					return get.attitude(_status.event.player, target) * Math.max(0.1, target.maxHp - target.countCards("h"));
				})
				.forResult();
			if (result.bool) {
				const targets = result.targets.sortBySeat(_status.currentPhase);
				player.line(targets);
				for (const target of targets) {
					target.drawTo(target.maxHp);
				}
			}
		},
	},
};

export const translate = {
	furongfuqian: "傅肜傅佥",
	dcxuewei: "血卫",
	dcxuewei_info: "结束阶段，你可以选择一名体力值不大于你的角色，然后你获得如下效果直到你的下回合开始时：当其受到伤害时，防止此伤害，然后你失去1点体力，你与其各摸一张牌（若该角色为你，则改为你摸一张牌）。",
	dcyuguan: "御关",
	dcyuguan_info: "一名角色的回合结束时，若你已损失的体力值为全场最多，你可以减1点体力上限，然后令至多X名角色将手牌摸至体力上限（X为你已损失的体力值）。",
	"#dcxuewei1": "慷慨赴国难，青山侠骨香。",
	"#dcxuewei2": "舍身卫主之志，死犹未悔！",
	"#dcyuguan1": "城后即为汉土，吾等无路可退！",
	"#dcyuguan2": "舍身卫关，身虽死而志犹在。",
	"#furongfuqian:die": "此间，何有汉将军降者！",
};

export const characterTitle = {
	furongfuqian: "奕世忠义",
};

export const characterIntro = {
	furongfuqian: "傅肜（？－222年），义阳（今湖北枣阳）人，三国时蜀汉将领。刘备攻伐吴国时，傅肜为别督。后刘备被陆逊击败，傅肜率部断后，奋战至死。死前怒斥道：“吴狗！何有汉将军降者！”<br>傅佥[qiān] ( ? ~263年），义阳（治今湖北省枣阳市)人，蜀汉将领傅彤之子，三国时期蜀汉名将。金长于谋略，并颇有胆勇，姜维甚爱之。傅佥官至关中都督。魏国攻伐蜀汉时，傅佥和蒋舒防守阳安关，兵败战死。",
};

export const rank = "bp";

export const rarity = "rare";
