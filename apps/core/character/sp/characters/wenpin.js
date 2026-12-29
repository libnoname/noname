import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	wenpin: {
		sex: "male",
		group: "wei",
		hp: 4,
		skills: ["zhenwei"],
	},
};

export const skill = {
	zhenwei: {
		audio: 2,
		audioname: ["re_wenpin"],
		trigger: {
			global: "useCardToTarget",
		},
		direct: true,
		filter(event, player) {
			if (player == event.target || player == event.player) {
				return false;
			}
			if (!player.countCards("he")) {
				return false;
			}
			if (event.targets.length > 1) {
				return false;
			}
			if (!event.target) {
				return false;
			}
			if (event.target.hp >= player.hp) {
				return false;
			}

			var card = event.card;
			if (card.name == "sha") {
				return true;
			}
			if (get.color(card) == "black" && get.type(card, "trick") == "trick") {
				return true;
			}
			return false;
		},
		async content(event, trigger, player) {
			let save = false;
			if (get.attitude(player, trigger.target) > 2) {
				if (trigger.card.name == "sha") {
					if (player.countCards("h", "shan") || player.getEquip(2) || trigger.target.hp == 1 || player.hp > trigger.target.hp + 1) {
						if (!trigger.target.countCards("h", "shan") || trigger.target.countCards("h") < player.countCards("h")) {
							save = true;
						}
					}
				} else if (trigger.card.name == "juedou" && trigger.target.hp == 1) {
					save = true;
				} else if (trigger.card.name == "shunshou" && get.attitude(player, trigger.player) < 0 && get.attitude(trigger.player, trigger.target) < 0) {
					save = true;
				}
			}
			const next = player.chooseToDiscard("he", get.prompt(event.name, trigger.target), "弃置一张牌，将" + get.translation(trigger.card) + "转移给自己，或令此牌对其无效");
			next.logSkill = [event.name, trigger.target];
			next.set("ai", function (card) {
				if (_status.event.aisave) {
					return 7 - get.value(card);
				}
				return 0;
			});
			next.set("aisave", save);
			const result = await next.forResult();
			if (result.bool) {
				const result2 = await player
					.chooseControl("转移", "失效", function () {
						var trigger = _status.event.getTrigger();
						var player = _status.event.player;
						if (trigger.card.name == "sha") {
							if (player.countCards("h", "shan")) {
								return "转移";
							}
						} else if (trigger.card.name == "juedou") {
							if (player.countCards("h", "sha")) {
								return "转移";
							}
						}
						return "失效";
					})
					.set("prompt", "将" + get.translation(trigger.card) + "转移给你，或令其失效")
					.forResult();
				if (result2.control == "转移") {
					const drawNext = player.draw();
					trigger.getParent().targets.remove(trigger.target);
					trigger.getParent().triggeredTargets2.remove(trigger.target);
					trigger.getParent().targets.push(player);
					trigger.untrigger();
					trigger.player.line(player);
					await drawNext;
					await game.delayx();
				} else {
					const cards = trigger.cards.filterInD();
					if (cards.length > 0) {
						trigger.player.addSkill("zhenwei2");
						const addNext = trigger.player.addToExpansion(cards, "gain2");
						addNext.gaintag.add("zhenwei2");
						await addNext;
					}
					trigger.targets.length = 0;
					trigger.getParent().triggeredTargets2.length = 0;
				}
			} else {
				event.finish();
				return;
			}
		},
		ai: {
			threaten: 1.1,
		},
	},
	zhenwei2: {
		audio: false,
		intro: {
			content: "expansion",
			markcount: "expansion",
		},
		trigger: { global: "phaseEnd" },
		forced: true,
		charlotte: true,
		sourceSkill: "zhenwei",
		onremove(player, skill) {
			var cards = player.getExpansions(skill);
			if (cards.length) {
				player.loseToDiscardpile(cards);
			}
		},
		async content(event, trigger, player) {
			const cards = player.getExpansions("zhenwei2");
			if (cards.length) {
				await player.gain(cards, "gain2");
			}
			player.removeSkill("zhenwei2");
		},
	},
};

export const translate = {
	wenpin: "文聘",
	zhenwei: "镇卫",
	zhenwei2: "镇卫",
	zhenwei_info: "当一名其他角色成为【杀】或黑色锦囊牌的目标时（使用者不是你），若该角色的体力值小于你且此牌的目标角色数为1，你可以弃置一张牌。若如此做，你选择一项：1、摸一张牌，然后将此【杀】或黑色锦囊牌转移给你；2、令此【杀】或黑色锦囊牌无效，然后将此【杀】或黑色锦囊牌置于使用者的武将牌旁，若如此做，当前回合结束后，使用者获得使用者武将牌旁的这些牌。",
	"#zhenwei1": "江夏防线，固若金汤！",
	"#zhenwei2": "再敢来犯，仍叫你无功而返！",
	"#wenpin:die": "终于，也守不住了……",
};

export const characterTitle = {
	wenpin: "坚城宿将",
};

export const characterIntro = {
	wenpin: "本为刘表大将，刘表死后，跟随刘琮投降曹操。后曹操令其镇守江夏，多次阻止了关羽和孙权的进攻，为曹操倚为屏障的大将之一。",
};

export const rank = "d";

export const rarity = "junk";
