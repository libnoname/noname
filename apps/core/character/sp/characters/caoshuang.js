import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	caoshuang: {
		sex: "male",
		group: "wei",
		hp: 4,
		skills: ["retuogu", "shanzhuan"],
	},
};

export const skill = {
	tuogu: {
		audio: 2,
		trigger: { global: "die" },
		filter(event, player) {
			return (
				event.player.getStockSkills("仲村由理", "天下第一").filter(function (skill) {
					var info = get.info(skill);
					return info && !info.juexingji && !info.hiddenSkill && !info.zhuSkill && !info.charlotte && !info.limited && !info.dutySkill;
				}).length > 0
			);
		},
		logTarget: "player",
		skillAnimation: true,
		limited: true,
		animationColor: "thunder",
		async content(event, trigger, player) {
			player.awakenSkill(event.name);
			const list = trigger.player.getStockSkills("仲村由理", "天下第一").filter(function (skill) {
				var info = get.info(skill);
				return info && !info.juexingji && !info.hiddenSkill && !info.zhuSkill && !info.charlotte && !info.limited && !info.dutySkill;
			});
			if (list.length == 1) {
				event._result = { control: list[0] };
			} else {
				event._result = await trigger.player
					.chooseControl(list)
					.set("prompt", "选择令" + get.translation(player) + "获得一个技能")
					.set("forceDie", true)
					.set("ai", function () {
						return list.randomGet();
					})
					.forResult();
			}
			player.addSkills(event._result.control);
			game.broadcastAll(function (skill) {
				var list = [skill];
				game.expandSkills(list);
				for (var i of list) {
					var info = lib.skill[i];
					if (!info) {
						continue;
					}
					if (!info.audioname2) {
						info.audioname2 = {};
					}
					info.audioname2.caoshuang = "tuogu";
				}
			}, event._result.control);
		},
	},
	retuogu: {
		audio: "tuogu",
		trigger: { global: "die" },
		filter(event, player) {
			return (
				event.player.getStockSkills("仲村由理", "天下第一").filter(function (skill) {
					var info = get.info(skill);
					return info && !info.juexingji && !info.hiddenSkill && !info.zhuSkill && !info.charlotte && !info.limited && !info.dutySkill;
				}).length > 0
			);
		},
		logTarget: "player",
		check(event, player) {
			var list = event.player.getStockSkills("仲村由理", "天下第一").filter(function (skill) {
				var info = get.info(skill);
				return info && !info.juexingji && !info.hiddenSkill && !info.zhuSkill && !info.charlotte && !info.limited && !info.dutySkill;
			});
			var negSkill = list.some(function (skill) {
				return get.skillRank(skill, "inout") <= 0;
			});
			var att = get.sgnAttitude(event.player, player);
			if (!player.storage.retuogu) {
				if (negSkill && att < 0) {
					return false;
				}
				return true;
			}
			list.sort(function (a, b) {
				return att * (get.skillRank(b, "inout") - get.skillRank(a, "inout"));
			})[0];
			return get.skillRank(list[0], "inout") >= get.skillRank(player.storage.retuogu, "inout");
		},
		async content(event, trigger, player) {
			const list = trigger.player.getStockSkills("仲村由理", "天下第一").filter(function (skill) {
				var info = get.info(skill);
				return info && !info.juexingji && !info.hiddenSkill && !info.zhuSkill && !info.charlotte && !info.limited && !info.dutySkill;
			});
			if (list.length == 1) {
				event._result = { control: list[0] };
			} else {
				event._result = await trigger.player
					.chooseControl(list)
					.set("prompt", "选择令" + get.translation(player) + "获得一个技能")
					.set("forceDie", true)
					.set("ai", function () {
						var att = get.sgnAttitude(_status.event.getTrigger().player, player);
						if (att == 0) {
							return list.randomGet();
						}
						var listx = list
							.map(function (skill) {
								return [skill, get.skillRank(skill, "inout")];
							})
							.sort(function (a, b) {
								return att * (b[1] - a[1]);
							})
							.slice(0, 2);
						var listx2 = [0];
						if (Math.abs(listx[0][1] - listx[1][1]) <= 0.5 && Math.sign(listx[0][1]) == Math.sign(listx[1][1])) {
							listx2.push(1);
						}
						return listx[listx2.randomGet()][0];
					})
					.forResult();
			}
			if (player.storage.retuogu) {
				player.removeSkill(player.storage.retuogu);
			}
			player.storage.retuogu = event._result.control;
			player.markSkill("retuogu");
			player.addSkills(event._result.control);
			game.broadcastAll(function (skill) {
				var list = [skill];
				game.expandSkills(list);
				for (var i of list) {
					var info = lib.skill[i];
					if (!info) {
						continue;
					}
					if (!info.audioname2) {
						info.audioname2 = {};
					}
					info.audioname2.caoshuang = "tuogu";
				}
			}, event._result.control);
		},
		mark: true,
		intro: { content: "当前托孤技能：$" },
	},
	shanzhuan: {
		trigger: { source: "damageSource" },
		audio: 2,
		direct: true,
		filter(event, player) {
			return player != event.player && !event.player.isDisabledJudge() && event.player.countCards("he") && !event.player.countCards("j", card => get.type(card.viewAs || card.name) == "delay");
		},
		async content(event, trigger, player) {
			const result = await player
				.choosePlayerCard(trigger.player, "he", get.prompt("shanzhuan", trigger.player))
				.set("ai", function (card) {
					if (get.attitude(_status.event.player, _status.event.target) >= 0) {
						return 0;
					}
					return get.buttonValue(card);
				})
				.forResult();
			if (result.bool) {
				player.logSkill("shanzhuan", trigger.player);
				const card = result.cards[0];
				trigger.player.$throw(card);
				await game.delayx();
				if (get.type(card, null, false) == "delay") {
					await trigger.player.addJudge(card);
				} else {
					await trigger.player.addJudge({ name: get.color(card, false) == "red" ? "lebu" : "bingliang" }, result.cards);
				}
			}
		},
		group: "shanzhuan_draw",
		subfrequent: ["draw"],
		subSkill: {
			draw: {
				audio: "shanzhuan",
				trigger: { player: "phaseJieshuBegin" },
				frequent: true,
				prompt: "是否发动【擅专】摸一张牌？",
				filter(event, player) {
					return !player.getHistory("sourceDamage").length;
				},
				async content(event, trigger, player) {
					player.draw();
				},
			},
		},
	},
};

export const translate = {
	caoshuang: "曹爽",
	tuogu: "托孤",
	tuogu_info: "限定技，一名角色死亡时，你可以令其选择其武将牌上的一个技能（主公技，限定技，觉醒技，隐匿技、使命技等特殊技能除外），然后你获得其选择的技能。",
	retuogu: "托孤",
	retuogu_info: `一名角色死亡时，你可以令其选择其武将牌上的一个技能（主公技，限定技，觉醒技，隐匿技、使命技等特殊技能除外），然后你获得其选择的技能并失去上次因此技能获得的技能。`,
	shanzhuan: "擅专",
	shanzhuan_info: "①当你对其他角色造成伤害后，若其判定区没有延时类锦囊牌，则你可以将其的一张牌置于其的判定区。若此牌不为延时锦囊牌且此牌为：红色，此牌视为【乐不思蜀】；黑色，此牌视为【兵粮寸断】。②结束阶段时，若你本回合内未造成伤害，你可摸一张牌。",
	"#tuogu1": "君托以六尺之孤，爽，当寄百里之命。",
	"#tuogu2": "先帝以大事托我，任重而道远。",
	"#shanzhuan1": "打入冷宫，禁足绝食。",
	"#shanzhuan2": "我言既出，谁敢不从？",
	"#caoshuang:die": "悔不该降了司马懿……",
};

export const characterTitle = {
	caoshuang: "托孤辅政",
};

export const characterIntro = {
	caoshuang: "曹爽（？－249年2月9日），字昭伯，沛国谯县（今安徽亳州市）人。三国时期魏国权臣，大司马曹真长子。曹爽体态肥胖，凭借宗室身份，出入宫廷，交好太子曹叡。魏明帝即位，起家员外散骑侍郎，累迁城门校尉、散骑常侍，转武卫将军。太和五年（231年），袭封邵陵侯。景初三年（239年），魏明帝曹叡病危，拜大将军、假黄钺，与司马懿并为托孤大臣。少帝曹芳即位，加侍中，改封武安侯。势倾四海，声震天下。任用私人，专权乱政，侵吞公产。伐蜀失败，虚耗国力。起居逾制，软禁郭太后。正始十年，太傅司马懿发动高平陵政变，掌握魏国大权。曹爽失去大将军职务，以谋反之罪处死，夷灭三族。",
};

export const rank = "b";

export const rarity = "legend";
