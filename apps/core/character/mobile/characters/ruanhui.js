import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	ruanhui: {
		sex: "female",
		group: "wei",
		hp: 3,
		skills: ["mingcha", "jingzhong"],
	},
};

export const skill = {
	//阮慧
	mingcha: {
		audio: 2,
		trigger: { player: "phaseDrawBegin1" },
		forced: true,
		locked: false,
		filter: event => !event.numFixed,
		async content(event, trigger, player) {
			var cards = game.cardsGotoOrdering(get.cards(3)).cards,
				cards2 = cards.slice(0);
			var cardsx = cards.filter(function (i) {
				return get.number(i) < 9;
			});
			await player.showCards(cards, get.translation(player) + "发动了【明察】");
			if (!cardsx.length) {
				return;
			}
			const result = await player
				.chooseBool("是否放弃摸牌并获得" + get.translation(cards))
				.set("goon", trigger.num - cards.length <= 1)
				.forResult();
			if (!result.bool) {
				return;
			}
			trigger.changeToZero();
			await player.gain(cards, "gain2");
			const result2 = await player
				.chooseTarget("是否随机获得其他角色的一张牌？", function (card, player, target) {
					return target != player && target.countCards("he") > 0;
				})
				.set("ai", function (target) {
					return 3 - get.attitude(player, target);
				})
				.forResult();
			if (result2.bool) {
				var target = result2.targets[0],
					cards3 = target.getGainableCards(player, "he");
				player.line(target, "green");
				if (cards3.length) {
					await player.gain(cards3.randomGet(), target, "giveAuto", "bySelf");
				}
			}
		},
	},
	jingzhong: {
		audio: 2,
		trigger: { player: "phaseDiscardAfter" },
		filter(event, player) {
			var num = 0;
			player.getHistory("lose", function (evt) {
				if (evt.type == "discard" && evt.getParent("phaseDiscard") == event) {
					for (var i of evt.cards2) {
						if (get.color(i, player) == "black") {
							num++;
						}
					}
				}
			});
			return num > 1;
		},
		direct: true,
		async content(event, trigger, player) {
			const result = await player
				.chooseTarget(get.prompt("jingzhong"), "获得一名其他角色下回合出牌阶段内使用的牌", lib.filter.notMe)
				.set("ai", function (target) {
					return Math.sqrt(target.countCards("h")) * get.threaten(target);
				})
				.forResult();
			if (!result.bool) {
				return;
			}
			var target = result.targets[0];
			player.logSkill("jingzhong", target);
			player.addSkill("jingzhong_effect");
			player.markAuto("jingzhong_effect", [target]);
			await game.delayx();
		},
		subSkill: {
			effect: {
				audio: "jingzhong",
				trigger: { global: "useCardAfter" },
				forced: true,
				charlotte: true,
				filter(event, player) {
					if (!player.getStorage("jingzhong_effect").includes(event.player) || !event.cards.filterInD().length) {
						return false;
					}
					var evt = event.getParent("phaseUse");
					if (!evt || evt.player != event.player) {
						return false;
					}
					return (
						player.getHistory("useSkill", function (evtx) {
							return evtx.skill == "jingzhong_effect" && evtx.event.getParent("phaseUse") == evt;
						}).length < 3
					);
				},
				logTarget: "player",
				async content(event, trigger, player) {
					await player.gain(trigger.cards.filterInD(), "gain2");
				},
				mark: true,
				intro: { content: "已指定$为目标" },
				group: "jingzhong_remove",
			},
			remove: {
				trigger: { global: "phaseAfter" },
				forced: true,
				charlotte: true,
				popup: false,
				firstDo: true,
				filter(event, player) {
					return player.getStorage("jingzhong_effect").includes(event.player);
				},
				async content(event, trigger, player) {
					var storage = player.getStorage("jingzhong_effect");
					storage.remove(trigger.player);
					if (!storage.length) {
						player.removeSkill("jingzhong_effect");
					}
				},
			},
		},
	},
};

export const translate = {
	ruanhui: "阮慧",
	mingcha: "明察",
	mingcha_info: "摸牌阶段开始时，你亮出牌堆顶的三张牌。若这三张牌中有点数小于9的牌，则你可以放弃摸牌并获得这些牌，然后你可以获得一名其他角色的随机一张牌。",
	jingzhong: "敬重",
	jingzhong_info: "弃牌阶段结束时，若你于本阶段内弃置过至少两张黑色牌，则你可以选择一名其他角色并获得如下效果直到其回合结束：每阶段限三次，其于出牌阶段内使用的牌结算结束后，你获得此牌对应的实体牌。",
	"#mingcha1": "明主可以理夺，怎可以情求之？",
	"#mingcha2": "祸见于此，何免之有？",
	"#jingzhong1": "妾所乏为容，试问君有几德？",
	"#jingzhong2": "君好色轻德，何谓百德皆备？",
	"#ruanhui:die": "贱妾茕茕守空房，忧来思君不敢忘……",
};

export const characterTitle = {
	ruanhui: "明察祸福",
};

export const characterIntro = {
	ruanhui: "阮氏女，是指三国时期曹魏名士许允之妻阮氏，陈留尉氏人。阮氏女是中国古代四大丑女之一，貌丑而见识非凡。她出身士族之家，是卫尉阮共（字伯彦）之女、阮侃（字德如）之妹。嫁与许允后生有二子：许奇，官至司隶校尉；许猛，官至幽州刺史。",
};

export const rank = "b";

export const rarity = "rare";
