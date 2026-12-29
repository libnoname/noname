import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	kanze: {
		sex: "male",
		group: "wu",
		hp: 3,
		skills: ["xiashu", "kuanshi"],
	},
};

export const skill = {
	kuanshi: {
		audio: 2,
		trigger: { player: "phaseJieshuBegin" },
		async cost(event, trigger, player) {
			event.result = await player
				.chooseTarget(get.prompt2(event.skill))
				.set("ai", target => {
					if (get.attitude(get.player(), target) > 0) {
						return 1 / Math.sqrt(target.hp + 1);
					}
					return 0;
				})
				.set("animate", false)
				.forResult();
		},
		logLine: false,
		async content(event, trigger, player) {
			const [target] = event.targets;
			player.addTempSkill(event.name + "_effect", { player: "phaseBegin" });
			player.markAuto(event.name + "_effect", [target]);
		},
		subSkill: {
			effect: {
				charlotte: true,
				onremove: true,
				audio: "kuanshi",
				trigger: { global: "damageBegin4" },
				forced: true,
				filter(event, player) {
					return event.num > 1 && player.getStorage("kuanshi_effect").includes(event.player);
				},
				logtarget: "player",
				async content(event, trigger, player) {
					const target = trigger.player;
					if (player.getStorage(event.name).includes(target)) {
						player.getStorage(event.name).remove(target);
					}
					if (!player.getStorage(event.name).length) {
						player.removeSkill(event.name);
					}
					trigger.cancel();
					player.skip("phaseDraw");
				},
			},
		},
	},
	xiashu: {
		audio: 2,
		trigger: { player: "phaseUseBegin" },
		direct: true,
		filter(event, player) {
			return player.countCards("h") > 0;
		},
		async content(event, trigger, player) {
			const hs = player.getCards("h");
			let maxval = 0;
			for (let i = 0; i < hs.length; i++) {
				maxval = Math.max(maxval, get.value(hs[i]));
			}
			const result = await player
				.chooseTarget(get.prompt2("xiashu"), lib.filter.notMe)
				.set("ai", function (target) {
					var player = _status.event.player;
					var maxval = _status.event.maxval;
					var dh = target.countCards("h") - player.countCards("h");
					var att = get.attitude(player, target);
					if (target.hasSkill("qingjian")) {
						return false;
					}
					if (dh <= 0) {
						return 0;
					}
					if (att > 0) {
						return 0.1;
					}
					if (maxval >= 8) {
						return 0;
					}
					if (att == 0) {
						return 0.2;
					}
					if (dh >= 3) {
						return dh;
					}
					if (dh == 2) {
						if (maxval <= 7) {
							return dh;
						}
					}
					if (maxval <= 6) {
						return dh;
					}
					return 0;
				})
				.set("maxval", maxval)
				.forResult();
			if (result.bool) {
				player.logSkill("xiashu", result.targets);
				event.target = result.targets[0];
				await player.give(hs, event.target);
			} else {
				event.finish();
				return;
			}
			const hs2 = event.target.getCards("h");
			if (!hs2.length) {
				event.finish();
				return;
			}
			hs2.sort(function (a, b) {
				return get.value(b, player, "raw") - get.value(a, player, "raw");
			});
			const result2 = await event.target
				.chooseCard([1, hs2.length], "展示至少一张手牌", true, "allowChooseAll")
				.set("ai", function (card) {
					var rand = _status.event.rand;
					var list = _status.event.list;
					if (_status.event.att) {
						if (ui.selected.cards.length >= Math.ceil(list.length / 2)) {
							return 0;
						}
						var value = get.value(card);
						if (_status.event.getParent().player.isHealthy()) {
							value += (get.tag(card, "damage") ? 1.5 : 0) + (get.tag(card, "draw") ? 2 : 0);
						}
						return value;
					}
					if (ui.selected.cards.length >= Math.floor(list.length / 2)) {
						return 0;
					}
					return list.indexOf(card) % 2 == rand ? 1 : 0;
				})
				.set("rand", Math.random() < 0.6 ? 1 : 0)
				.set("list", hs2)
				.set("att", get.attitude(event.target, player) > 0)
				.forResult();
			const showNext = event.target.showCards(result2.cards);
			event.cards1 = result2.cards;
			event.cards2 = event.target.getCards("h", function (card) {
				return !event.cards1.includes(card);
			});
			await showNext;
			let choice;
			const num1 = event.cards1.length;
			const num2 = event.cards2.length;
			if (get.attitude(event.target, player) > 0 && num1 >= num2) {
				choice = 0;
			} else if (num1 == num2) {
				choice = Math.random() < 0.45 ? 0 : 1;
			} else if (num1 > num2) {
				if (num1 - num2 == 1) {
					choice = Math.random() < 0.6 ? 0 : 1;
				} else {
					choice = 0;
				}
			} else {
				if (num2 - num1 == 1) {
					choice = Math.random() < 0.6 ? 1 : 0;
				} else {
					choice = 1;
				}
			}
			const result3 = await player
				.chooseControl(function (event, player) {
					return _status.event.choice;
				})
				.set("choiceList", ["获得" + get.translation(event.target) + "展示的牌", "获得" + get.translation(event.target) + "未展示的牌"])
				.set("choice", choice)
				.forResult();
			if (result3.index == 0) {
				await player.gain(event.cards1, event.target, "give", "bySelf");
			} else {
				await player.gain(event.cards2, event.target, "giveAuto", "bySelf");
			}
		},
		ai: {
			expose: 0.1,
		},
	},
};

export const translate = {
	kanze: "OL阚泽",
	kanze_prefix: "OL",
	xiashu: "下书",
	xiashu_info: "出牌阶段开始时，你可以将所有手牌交给一名其他角色，然后该角色亮出任意数量的手牌（至少一张）。你选择一项：1.获得其亮出的手牌；2.获得其未亮出的手牌。",
	kuanshi: "宽释",
	kuanshi_info: "结束阶段，你可以选择一名角色（其他角色不可见）。直到你的下回合开始，该角色第一次受到大于1的伤害时，防止此伤害，然后你跳过下个回合的摸牌阶段。",
	"#xiashu1": "吾有密信，特来献于将军。",
	"#xiashu2": "将军若不信，可亲自验看！",
	"#kuanshi1": "不知者，无罪。",
	"#kuanshi2": "罚酒三杯，下不为例。",
	"#kanze:die": "我早已做好了牺牲的准备……",
};

export const characterTitle = {
	kanze: "慧眼的博士",
};

export const characterIntro = {
	kanze: "孙权谋士，在孙权广纳贤才之时与严畯等来到江东，甚为孙权礼遇。第一个识破周瑜打黄盖是苦肉计，后欣然向曹操献诈降书，被曹操识破后面不改色，哈哈大笑，一番妙言让曹操相信了诈降书，是苦肉计中的关键人物。后劝孙权不要设局请关羽。在刘备御驾亲征东吴时，向孙权举荐陆逊为都督，间接上挽救了东吴的命运。",
};

export const rank = "bm";

export const rarity = "rare";
