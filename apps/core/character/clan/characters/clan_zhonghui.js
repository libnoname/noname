import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	clan_zhonghui: {
		sex: "male",
		group: "wei",
		hp: 3,
		maxHp: 4,
		skills: ["clanyuzhi", "clanxieshu", "clanbaozu"],
		clans: ["颍川钟氏"],
		dieAudios: ["3"],
	},
};

export const skill = {
	//族钟会
	clanyuzhi: {
		mod: {
			aiOrder(player, card, num) {
				if (card.name == "tao") {
					return num / 114514;
				}
			},
		},
		audio: 6,
		trigger: { global: ["roundStart", "roundEnd"] },
		filter(event, player, name) {
			if (name === "roundStart") {
				return player.countCards("h");
			}
			if (player.hasCard(card => card.hasGaintag("clanyuzhi") && lib.filter.cardDiscardable(card, player), "h")) {
				return true;
			}
			const num1 = player.getRoundHistory("gain", evt => evt.getParent().name == "draw" && evt.getParent(2).name == "clanyuzhi").reduce((sum, evt) => sum + evt.cards.length, 0);
			const num2 = player.getRoundHistory("gain", evt => evt.getParent().name == "draw" && evt.getParent(2).name == "clanyuzhi", 1).reduce((sum, evt) => sum + evt.cards.length, 0);
			const num3 = player.getRoundHistory("useCard").length;
			return (num1 > 0 && num2 > 0 && num1 > num2) || num1 > num3;
		},
		forced: true,
		async content(event, trigger, player) {
			const name = event.triggername;
			const num1 = player.getRoundHistory("gain", evt => evt.getParent().name == "draw" && evt.getParent(2).name == "clanyuzhi", name === "roundStart" ? 1 : 0).reduce((sum, evt) => sum + evt.cards.length, 0);
			switch (name) {
				case "roundStart": {
					const result = await player
						.chooseCard(
							"迂志：请展示一张手牌",
							"摸此牌牌名字数的牌。本轮结束时弃置此牌，若本轮你使用的牌数或上一轮你以此法摸的牌数小于此牌牌名字数，则你受到1点雷属性伤害或失去〖保族〗。",
							(card, player) => {
								const num = get.cardNameLength(card);
								return typeof num == "number" && num > 0;
							},
							true
						)
						.set("ai", card => {
							const { dying, num } = get.event();
							if (dying && num > 0 && get.cardNameLength(card) > num) {
								return 1 / get.cardNameLength(card); //怂
							}
							return get.cardNameLength(card); //勇
						})
						.set(
							"dying",
							player.hp +
								player.countCards("hs", {
									name: ["tao", "jiu"],
								}) <
								1
						)
						.set("num", num1)
						.forResult();
					if (result?.bool && result.cards?.length) {
						await player.showCards(result.cards, get.translation(player) + "发动了【迂志】");
						player.addGaintag(result.cards, "clanyuzhi");
						await player.draw(get.cardNameLength(result.cards[0]));
						player.storage.clanyuzhi_mark = get.cardNameLength(result.cards[0]);
						player.addTempSkill("clanyuzhi_mark", "roundStart");
					}
					break;
				}
				case "roundEnd": {
					const cards = player.getCards("h", card => card.hasGaintag("clanyuzhi") && lib.filter.cardDiscardable(card, player));
					if (cards.length) {
						await player.discard(cards);
					}
					const num2 = player.getRoundHistory("gain", evt => evt.getParent().name == "draw" && evt.getParent(2).name == "clanyuzhi", 1).reduce((sum, evt) => sum + evt.cards.length, 0);
					const num3 = player.getRoundHistory("useCard").length;
					if ((num1 > 0 && num2 > 0 && num1 > num2) || num1 > num3) {
						let result;
						if (num2 > 0 && num1 > num2) {
							game.log(player, "的野心已开始膨胀", "#y(" + num1 + "张>" + num2 + "张)");
						}
						if (num1 > num3) {
							game.log(player, "的行动未达到野心", "#y(" + num3 + "张<" + num1 + "张)");
						}
						if (player.hasSkill("clanbaozu", null, false, false)) {
							result = await player.chooseBool("迂志：是否失去〖保族〗？", "若选择“否”，则你受到1点雷属性伤害").set("choice", player.awakenedSkills.includes("clanbaozu")).forResult();
						} else {
							result = { bool: false };
						}
						if (result?.bool) {
							await player.removeSkills("clanbaozu");
						} else {
							await player.damage(1, "thunder");
						}
					}
				}
			}
		},
		ai: {
			threaten: 3,
			nokeep: true,
		},
		onremove(player, skill) {
			player.removeGaintag(skill);
			player.removeSkill(skill + "_mark");
		},
		subSkill: {
			mark: {
				charlotte: true,
				onremove: true,
				mark: true,
				intro: { content: "本轮野心：#张" },
			},
		},
	},
	clanxieshu: {
		audio: 6,
		trigger: { player: "damageEnd", source: "damageSource" },
		filter(event, player) {
			if (!event.card || player.isLinked()) {
				return false;
			}
			var num = get.cardNameLength(event.card);
			return typeof num == "number" && num > 0 && player.countCards("he") > 0;
		},
		async cost(event, trigger, player) {
			var num = get.cardNameLength(trigger.card),
				str = "";
			if (player.getDamagedHp() > 0) {
				str += "，然后摸" + get.cnNumber(player.getDamagedHp()) + "张牌";
			}
			event.result = await player
				.chooseToDiscard(get.prompt(event.skill), "横置武将牌并弃置" + get.cnNumber(num) + "张牌" + str, "he", num, "chooseonly")
				.set("ai", function (card) {
					var player = _status.event.player;
					var num = _status.event.num;
					var num2 = player.getDamagedHp();
					if (!num2) {
						return 0;
					}
					if (num < num2) {
						return 8 - get.value(card);
					}
					if (num == num2 || num2 >= 2 + num - num2) {
						return lib.skill.zhiheng.check(card);
					}
					return 0;
				})
				.set("num", num)
				.forResult();
		},
		async content(event, trigger, player) {
			const { cards } = event;
			await player.discard({ cards });
			await player.link(true);
			if (player.isDamaged()) {
				const { cards } = await player.draw(player.getDamagedHp()).forResult();
				if (
					cards?.length &&
					game.getGlobalHistory("everything", evt => {
						return evt.name == "dying";
					}).length
				) {
					player.tempBanSkill(event.name);
				}
			}
		},
		ai: { threaten: 3 },
	},
};

export const translate = {
	clan_zhonghui_prefix: "族",
	clan_zhonghui: "族钟会",
	clanyuzhi: "迂志",
	clanyuzhi_info: `锁定技。①每轮开始时，你展示一张手牌，然后摸X张牌（X为此牌牌名字数）。②每轮结束时，你弃置本轮因${get.poptip("clanyuzhi")}展示的手牌，然后若你本轮使用的牌数或你上一轮因${get.poptip("clanyuzhi")}摸的牌数小于你本轮因${get.poptip("clanyuzhi")}摸的牌数，你受到1点雷属性伤害或失去${get.poptip("clanbaozu")}。`,
	clanxieshu: "挟术",
	clanxieshu_info: "当你因牌造成或受到伤害后，你可以横置武将牌并弃置Y张牌，然后摸你已损失体力值张牌（Y为此牌牌名字数）。你以此法摸牌后，若本回合有角色进入过濒死状态，则〖挟术〗于本回合失效。",
	"#clanyuzhi1": "风水轮流转，轮到我钟某问鼎重几何了。",
	"#clanyuzhi2": "空将宝地赠他人，某怎会心甘情愿？",
	"#clanyuzhi3": "入宝山而空手回，其与匹夫何异？",
	"#clanyuzhi4": "天降大任于斯，不受必遭其殃。",
	"#clanyuzhi5": "汉鹿已失，魏牛犹在，吾欲执其耳。",
	"#clanyuzhi6": "我欲行夏禹旧事，为天下人。",
	"#clanxieshu1": "大丈夫胸怀四海，有提携玉龙之术。",
	"#clanxieshu2": "王霸之志在胸，我岂池中之物？",
	"#clanxieshu3": "历经风浪至此，会不可止步于龙门。",
	"#clanxieshu4": "我若束手无策，诸位又有何施为？",
	"#clanxieshu5": "今长缨在手，欲问鼎九州。",
	"#clanxieshu6": "我有佐国之术，可缚苍龙。",
	"#clanbaozu_clan_zhonghui1": "动我钟家的人，哼，你长了几个脑袋？",
	"#clanbaozu_clan_zhonghui2": "有我在一日，谁也动不得吾族分毫。",
	"#clanbaozu_clan_zhonghui3": "钟门欲屹万年，当先居万人之上。",
	"#clanbaozu_clan_zhonghui4": "诸位同门，随我钟会赌一遭如何？",
	"#clanbaozu_clan_zhonghui5": "不为刀下脍，且做俎上刀。",
	"#clanbaozu_clan_zhonghui6": "吾族恒大，谁敢欺之？",
	"#clan_zhonghui1:die": "兵来似欲作恶，当云何？",
	"#clan_zhonghui2:die": "伯约误我！",
	"#clan_zhonghui3:die": "谋事在人，成事在天……",
};

export const characterTitle = {
	clan_zhonghui: "百巧惎",
};

export const rank = "bp";

export const rarity = "epic";
