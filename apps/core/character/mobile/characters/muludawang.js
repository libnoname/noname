import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	muludawang: {
		sex: "male",
		group: "qun",
		hp: 3,
		maxHp: 3,
		hujia: 1,
		skills: ["shoufa", "zhoulin", "yuxiang"],
		names: "null|null",
	},
};

export const skill = {
	//木鹿大王
	shoufa: {
		filterTargetx(name, player, target) {
			const num = get.mode() == "doudizhu" ? 1 : 2;
			if (name == "damageEnd" && get.distance(target, player) < num) {
				return false;
			}
			if (name == "damageSource" && get.distance(player, target) > num) {
				return false;
			}
			const zhoufa = player.storage.zhoulin_zhoufa;
			if (!zhoufa) {
				return true;
			}
			if (zhoufa == "豹" || zhoufa == "兔") {
				return true;
			}
			if (zhoufa == "鹰") {
				return target.hasCards("he");
			}
			return target.hasDiscardableCards(player, "e");
		},
		getPrompt2(event, player) {
			const zhoufa = player.storage.zhoulin_zhoufa;
			const bool = (get.mode() == "versus" && _status.mode == "two") || get.mode() == "doudizhu";
			let str;
			if (zhoufa) {
				str = ["令其受到1点无来源伤害", "你随机获得其一张牌", "你随机弃置其装备区的一张牌", "令其摸一张牌"][["豹", "鹰", "熊", "兔"].indexOf(zhoufa)];
			} else if (bool) {
				str = "令其随机执行一个效果（若该角色为你或你的队友，则其必定摸牌）";
			} else {
				str = "令其随机执行一个效果";
			}
			const nodoudizhu = (event.triggername === "damageEnd" ? "与你距离不小于" : "距离不大于") + (1 + (get.mode() !== "doudizhu")) + "的";
			return `选择一名${nodoudizhu}角色，${str}`;
		},
		// 是的孩子们，斗地主和22我就是开了
		zhishiRabbit(player, target) {
			if ((get.mode() == "versus" && _status.mode == "two") || get.mode() == "doudizhu") {
				return player == target || player.getFriends().includes(target);
			}
			return false;
		},
		filterList(player, target) {
			return ["豹", "鹰", "熊", "兔"].filter(animal => {
				if (animal == "豹" || animal == "兔") {
					return true;
				}
				if (animal == "鹰") {
					return target.hasCards("he");
				}
				return target.hasDiscardableCards(player, "e");
			});
		},
		audio: 2,
		trigger: {
			player: "damageEnd",
			source: "damageSource",
		},
		filter(event, player, name) {
			if (name == "damageSource" && player.getHistory("sourceDamage").indexOf(event) != 0) {
				return false;
			}
			if (name == "damageEnd" && player.countMark("shoufa_used") > 4) {
				return false;
			}
			return game.hasPlayer(target => get.info("shoufa").filterTargetx(name, player, target));
		},
		async cost(event, trigger, player) {
			const prompt2 = get.info(event.skill).getPrompt2(event, player);
			const targets = game.filterPlayer(current => get.info(event.skill).filterTargetx(event.triggername, player, current));
			event.result = await player
				.chooseTarget(get.prompt(event.skill), prompt2, (cards, player, target) => {
					return get.event().targets.includes(target);
				})
				.set("targets", targets)
				.set("ai", target => {
					const player = get.player();
					const zhoufa = player.storage.zhoulin_zhoufa;
					if (!zhoufa) {
						const att = get.attitude(player, target);
						if (get.info("shoufa").zhishiRabbit(player, target) || get.isLuckyStar(player)) {
							return att * 10;
						}
						return -att;
					}
					switch (zhoufa) {
						case "豹": {
							return get.damageEffect(target, player, player);
						}
						case "鹰": {
							return get.effect(target, { name: "guohe_copy2" }, player, player);
						}
						case "熊": {
							let att = get.attitude(player, target),
								eff = 0;
							target.getCards("e", card => {
								var val = get.value(card, target);
								eff = Math.max(eff, -val * att);
							});
							return eff;
						}
						case "兔": {
							return get.effect(target, { name: "draw" }, player, player);
						}
					}
				})
				.forResult();
		},
		async content(event, trigger, player) {
			const target = event.targets[0];
			if (event.triggername == "damageEnd") {
				player.addTempSkill(event.name + "_used");
				player.addMark(event.name + "_used", 1, false);
			}
			let shoufa;
			const zhoufa = player.storage.zhoulin_zhoufa;
			if (zhoufa) {
				shoufa = zhoufa;
			} else if (get.info(event.name).zhishiRabbit(player, target) || get.isLuckyStar(player)) {
				player.chat("是的孩子们，我开了");
				shoufa = "兔";
			} else {
				shoufa = get.info(event.name).filterList(player, target).randomGet();
			}
			player.popup(shoufa);
			game.log(target, "执行", "#g" + shoufa, "效果");
			switch (shoufa) {
				case "豹": {
					await target.damage("nosource");
					break;
				}
				case "鹰": {
					const cards = target.getGainableCards(player, "he");
					if (cards.length) {
						await player.gain(cards.randomGet(), target, "giveAuto");
					}
					break;
				}
				case "熊": {
					await target.randomDiscard("e", player);
					break;
				}
				case "兔": {
					await target.draw();
					break;
				}
			}
		},
		subSkill: {
			used: {
				charlotte: true,
				onremove: true,
				intro: { content: "本回合因受伤触发【兽法】#次" },
			},
		},
	},
	yuxiang: {
		mod: {
			globalFrom(from, to, distance) {
				if (from.hujia > 0) {
					return distance - 1;
				}
			},
			globalTo(from, to, distance) {
				if (to.hujia > 0) {
					return distance + 1;
				}
			},
		},
		audio: true,
		trigger: { player: "damageBegin2" },
		filter(event, player) {
			return player.hujia > 0 && event.hasNature("fire");
		},
		forced: true,
		async content(event, trigger, player) {
			trigger.num++;
		},
		ai: {
			combo: "zhoulin",
		},
	},
	zhoulin: {
		audio: 2,
		limited: true,
		enable: "phaseUse",
		skillAnimation: true,
		animationColor: "fire",
		async content(event, trigger, player) {
			player.awakenSkill(event.name);
			player.changeHujia(2, null, true);
			const { control } = await player
				.chooseControl("豹", "鹰", "熊", "兔")
				.set("ai", () => "豹")
				.set("prompt", "选择一个固定效果")
				.forResult();
			if (control) {
				player.popup(control);
				game.log(player, "选择了", "#g" + control, "效果");
				player.addTempSkill("zhoulin_zhoufa", { player: "phaseBegin" });
				player.storage.zhoulin_zhoufa = control;
				player.markSkill("zhoulin_zhoufa");
				game.broadcastAll(
					function (player, zhoufa) {
						if (player.marks.zhoulin_zhoufa) {
							player.marks.zhoulin_zhoufa.firstChild.innerHTML = zhoufa;
						}
					},
					player,
					control
				);
			}
		},
		ai: {
			order: 12,
			result: { player: 1 },
		},
		derivation: "shoufa",
		subSkill: {
			zhoufa: {
				charlotte: true,
				onremove: true,
				intro: { content: "已选择$效果" },
			},
		},
	},
};

export const translate = {
	muludawang: "木鹿大王",
	shoufa: "兽法",
	shoufa_info: "①当你于一回合首次造成伤害后，你可以选择一名距离2以内的角色。②每回合限五次，当你受到伤害后，你可以选择一名与你距离不小于2的角色。其随机执行以下一项：豹，其受到1点无来源伤害；鹰，你随机获得其一张牌；熊，你随机弃置其装备区的一张牌；兔，其摸一张牌。",
	shoufa_info_doudizhu: "①当你于一回合首次造成伤害后，你可以选择一名距离1以内的角色。②每回合限五次，当你受到伤害后，你可以选择一名与你距离不小于1的角色。其随机执行以下一项：豹，其受到1点无来源伤害；鹰，你随机获得其一张牌；熊，你随机弃置其装备区的一张牌；兔，其摸一张牌。",
	yuxiang: "御象",
	yuxiang_info: "锁定技，若你有护甲值，则：①你计算与其他角色的距离-1，其他角色计算与你的距离+1；②当你受到火焰伤害时，此伤害+1。",
	zhoulin: "咒鳞",
	zhoulin_info: `限定技，出牌阶段，你可以获得2点护甲值，然后选择一个“兽法”效果，你发动${get.poptip("shoufa")}的执行效果改为你选择的效果直到你的下个回合开始。`,
	"#shoufa1": "虎豹豺狼，皆听我令！",
	"#shoufa2": "毒蛇恶蝎，奉旨而行！",
	"#zhoulin1": "本大王承天大法，岂与诸葛亮小计等同！",
	"#zhoulin2": "料一山野书生，安识我南中御兽之术！",
	"#yuxiang": "呃啊啊，好大的火光啊！",
	"#muludawang:die": "啊啊，诸葛亮神人降世，吾等难挡天威……",
};

export const dynamicTranslate = {
	shoufa(player) {
		const zhoufa = player.storage.zhoulin_zhoufa;
		const num = get.mode() == "doudizhu" ? 1 : 2;
		return `①当你于一回合首次造成伤害后，你可以选择一名距离${num}以内的角色。②每回合限五次，当你受到伤害后，你可以选择一名与你距离不小于${num}的角色。${!zhoufa ? "其随机执行以下一项：豹，其受到1点无来源伤害；鹰，你随机获得其一张牌；熊，你随机弃置其装备区的一张牌；兔，其摸一张牌" : ["其受到1点无来源伤害", "你随机获得其一张牌", "你随机弃置其装备区的一张牌", "其摸一张牌"][["豹", "鹰", "熊", "兔"].indexOf(zhoufa)]}。`;
	},
};

export const characterTitle = {
	muludawang: "八纳洞主",
};

export const characterIntro = {
	muludawang: "古典小说《三国演义》中的虚构人物，八纳洞主，孟获盟友。擅驱兽法，能行风雨，控制猛兽并指挥它们作战。在法术帮助下最初对蜀军取得一些胜利，但在诸葛亮的喷火木兽将他的动物吓跑后战败，最后死于乱军之中。",
};

export const rank = "bp";

export const rarity = "epic";
