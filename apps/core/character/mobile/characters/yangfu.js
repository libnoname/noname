import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	yangfu: {
		sex: "male",
		group: "wei",
		hp: 3,
		skills: ["jiebing", "hannan"],
	},
};

export const skill = {
	// 杨阜
	jiebing: {
		audio: 2,
		trigger: {
			player: "damageEnd",
		},
		direct: true,
		forced: true,
		filter(event, player) {
			return game.hasPlayer(current => {
				return current != event.source && current != player && current.countGainableCards(player, "he");
			});
		},
		async content(event, trigger, player) {
			const result = await player
				.chooseTarget("借兵：选择一名其他角色", get.skillInfoTranslation("jiebing", null, false), true, (card, player, target) => {
					return player != target && target != _status.event.getTrigger().source && target.countGainableCards(player, "he");
				})
				.set("ai", target => get.effect(target, { name: "shunshou_copy2" }, player, player) /** (target.countCards('he')>1?1.5:1)*/)
				.forResult();
			if (!result.bool) {
				return;
			}
			var target = result.targets[0];
			player.logSkill("jiebing", target);
			if (target.ai.shown > 0) {
				player.addExpose(0.15);
			}
			var cards = target.getGainableCards(player, "he").randomGets(1);
			await player.gain(target, cards, "give", "bySelf");
			await player.showCards(cards, "借兵");
			for (var card of cards) {
				if (get.type(card) == "equip" && player.hasUseTarget(card) && get.owner(card) == player) {
					await player.chooseUseTarget(card, true);
				}
			}
		},
		ai: {
			maixie: true,
			maixie_hp: true,
			effect: {
				target(card, player, target) {
					if (get.tag(card, "damage")) {
						if (player.hasSkillTag("jueqing", false, target)) {
							return [1, -2];
						}
						if (player != target && !player.getFriends().length) {
							return;
						}
						if (
							game.hasPlayer(current => {
								return current != player && get.attitude(player, current) > 0 && current.countGainableCards(target, "he") > 0;
							})
						) {
							return [1, 1];
						}
					}
				},
			},
		},
	},
	hannan: {
		audio: 2,
		enable: "phaseUse",
		usable: 1,
		filter(event, player) {
			return !player.hasSkillTag("noCompareSource");
		},
		filterTarget(card, player, target) {
			return player.canCompare(target);
		},
		async content(event, trigger, player) {
			const target = event.target;
			const result = await player.chooseToCompare(target).forResult();
			if (!result.tie) {
				var players = [player, target];
				if (result.bool) {
					players.reverse();
				}
				players[1].line(players[0], "thunder");
				await players[0].damage(players[1], 1);
			}
		},
		ai: {
			order: 7,
			result: {
				target(player, target) {
					var hs = player.getCards("h").sort(function (a, b) {
						return get.number(b) - get.number(a);
					});
					var ts = target.getCards("h").sort(function (a, b) {
						return get.number(b) - get.number(a);
					});
					if (!hs.length || !ts.length) {
						return 0;
					}
					if (get.number(hs[0]) > get.number(ts[0]) || get.number(hs[0]) - ts.length >= 9 + Math.min(2, player.hp / 2)) {
						return get.sgnAttitude(player, target) * get.damageEffect(target, player, player);
					}
					return 0;
				},
			},
		},
	},
};

export const translate = {
	yangfu: "杨阜",
	jiebing: "借兵",
	jiebing_info: "锁定技，当你受到伤害后，你选择来源外的一名其他角色，随机获得其一张牌并展示。若此牌为装备牌，你使用之。",
	hannan: "扞难",
	hannan_info: "出牌阶段限一次。你可以与一名角色拼点，赢的角色对没赢的角色造成1点伤害。",
	"#jiebing1": "敌寇势大，情况危急，只能多谢阁下。",
	"#jiebing2": "将军借兵之恩，阜退敌后自当报还。",
	"#hannan1": "贼寇虽勇，阜亦戮力以捍！",
	"#hannan2": "纵使信布之勇，亦非无策可当！",
	"#yangfu:die": "汝背父叛君，吾誓，杀……",
};

export const characterTitle = {
	yangfu: "鹤德璋声",
};

export const characterIntro = {
	yangfu: "杨阜（172年—244年），字义山，汉天水冀县（今甘谷县东南）人。三国时期曹魏名臣。汉献帝建安初年，任凉州从事，旋拜安定长史；韦康任刺史后辟为别驾，改任州参军；后因讨马超有功，赐爵关内侯。曹操征汉中时，杨阜担任益州刺史，回来后又担任武都太守。魏明帝时，由将作大匠改少府。杨阜不但卓识远见，而且刚正不阿，敢于直言，对朝廷弊政多有诤谏，六次进言谏魏明帝应勤政爱民，魏明帝对他颇有敬畏之心。杨阜勤政廉洁，在宫内担任少府时，专管宝器、珍膳、衣物等，而他死后则家无馀财。皇帝让杨阜的孙子杨豹继任了少府之职。原甘谷县文昌宫西侧有杨氏家祠，内悬“两代尚书”匾额。",
};

export const rank = "bp";

export const rarity = "legend";
