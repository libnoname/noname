import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	ol_luyusheng: {
		sex: "female",
		group: "wu",
		hp: 3,
		skills: ["olcangxin", "olrunwei"],
		clans: ["吴郡陆氏"],
	},
};

export const skill = {
	//OL陆郁生
	olcangxin: {
		audio: 2,
		trigger: { player: "damageBegin4" },
		filter(event, player) {
			return (
				game
					.getGlobalHistory(
						"everything",
						evt => {
							return evt.name == "damage" && evt.player == player;
						},
						event
					)
					.indexOf(event) == 0
			);
		},
		checkx(event, player) {
			var target = event.source;
			return get.damageEffect(player, target, player) <= 0;
		},
		forced: true,
		async content(event, trigger, player) {
			const cards = get.bottomCards(3, true);
			const result = await player
				.chooseButton(["###藏心：请选择要弃置的牌###若以此法弃置了红桃牌，则减少弃置红桃牌数的伤害", cards], [0, cards.length], true, "allowChooseAll")
				.set("ai", function (button) {
					if (!_status.event.bool && get.suit(button.link, false) == "heart") {
						return 0;
					}
					if (get.suit(button.link, false) != "heart") {
						return 1;
					}
					const num = get.event().getTrigger().num;
					if (num > ui.selected.buttons.filter(but => get.suit(but.link, false) == "heart").length) {
						return 1;
					}
					return 0;
				})
				.set("bool", lib.skill.olcangxin.checkx(trigger, player))
				.forResult();
			if (result.bool) {
				player.$throw(result.links, 1000);
				await game.cardsDiscard(result.links);
				const num = result.links.filter(card => get.suit(card, false) == "heart").length;
				if (num) {
					trigger.num -= Math.min(trigger.num, num);
				}
			} else {
				event.finish();
				return;
			}
			await game.delayx();
		},
		group: "olcangxin_yingzi",
		subSkill: {
			yingzi: {
				audio: "olcangxin",
				trigger: { player: "phaseDrawBegin" },
				forced: true,
				async content(event, trigger, player) {
					const cards = get.bottomCards(3, true);
					player.showCards(cards, get.translation(player) + "发动了【藏心】");
					const num = cards.filter(card => get.suit(card, false) == "heart").length;
					if (num) {
						await player.draw(num);
					}
				},
			},
		},
	},
	olrunwei: {
		audio: 2,
		trigger: { global: "phaseDiscardBegin" },
		filter(event, player) {
			return event.player.isDamaged();
		},
		async cost(event, trigger, player) {
			let str = get.translation(trigger.player);
			const result = await player
				.chooseControl("弃牌，+1", "摸牌，-1", "cancel2")
				.set("choiceList", ["令" + str + "弃置一张牌，且其本回合手牌上限+1", "令" + str + "摸一张牌，且其本回合手牌上限-1"])
				.set("ai", function () {
					let player = _status.event.player,
						target = _status.event.getTrigger().player,
						att = get.sgn(get.attitude(player, target));
					if (!att) {
						return 2;
					}
					let dis = target.needsToDiscard(0, null, true),
						res = [
							-att *
								(1 +
									Math.max(
										0,
										dis -
											(target.hasCard(i => {
												return get.value(i, target) <= 6;
											}, "e")
												? 1
												: 2)
									)),
							att * (1 - Math.max(0, dis + 2)),
							-att * dis,
						];
					return res.indexOf(Math.max(...res));
				})
				.set("prompt", get.prompt(event.skill, trigger.player))
				.forResult();
			event.result = {
				bool: result.control !== "cancel2",
				cost_data: result.index,
			};
		},
		logTarget: "player",
		async content(event, trigger, player) {
			if (event.cost_data === 0) {
				await trigger.player
					.chooseToDiscard("he", true)
					.set("ai", card => {
						if (get.position(card) == "e") {
							return get.event().e - get.value(card);
						}
						return 1 / (get.value(card) || 0.5);
					})
					.set(
						"e",
						(function () {
							if (
								!trigger.player.hasCard(i => {
									return get.value(i, trigger.player) <= 6;
								}, "e")
							) {
								return 0;
							}
							if (!trigger.player.needsToDiscard(-2)) {
								return 0;
							}
							return 6.2;
						})()
					);
				trigger.player.addTempSkill("olrunwei_+");
				trigger.player.addMark("olrunwei_+", 1, false);
			}
			if (event.cost_data === 1) {
				await trigger.player.draw();
				trigger.player.addTempSkill("olrunwei_-");
				trigger.player.addMark("olrunwei_-", 1, false);
			}
		},
		subSkill: {
			"+": {
				charlotte: true,
				onremove: true,
				marktext: "+",
				intro: { content: "手牌上限+#" },
				mod: {
					maxHandcard(player, num) {
						return num + player.countMark("olrunwei_+");
					},
				},
			},
			"-": {
				charlotte: true,
				onremove: true,
				marktext: "-",
				intro: { content: "手牌上限-#" },
				mod: {
					maxHandcard(player, num) {
						return num - player.countMark("olrunwei_-");
					},
				},
			},
		},
	},
};

export const translate = {
	ol_luyusheng: "OL陆郁生",
	ol_luyusheng_prefix: "OL",
	olcangxin: "藏心",
	olcangxin_info: "锁定技。①当你每回合第一次受到伤害时，你观看牌堆底的三张牌并弃置其中任意张牌，然后此伤害-X。②摸牌阶段开始时，你展示牌堆底的三张牌，然后摸X张牌（X为其中红桃牌的数量）。",
	olrunwei: "润微",
	olrunwei_info: "一名角色的弃牌阶段开始时，若其已受伤，则你可以选择一项：①令其弃置一张牌，其本回合手牌上限+1；②令其摸一张牌，其本回合手牌上限-1。",
	"#olrunwei1": "流水不言，泽德万物。",
	"#olrunwei2": "生如春雨，润物无声。",
	"#olcangxin1": "世间百味，品在唇而味在心。",
	"#olcangxin2": "我藏风雨于心，故而衣不沾雨。",
	"#ol_luyusheng:die": "郁生既为张妇，誓不再许！",
};

export const characterTitle = {
	ol_luyusheng: "义姑",
};

export const rank = "am";

export const rarity = "epic";
