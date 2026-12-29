import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	shen_caopi: {
		sex: "male",
		group: "shen",
		hp: 5,
		skills: ["chuyuan", "dengji"],
		groupInGuozhan: "wei",
	},
};

export const skill = {
	//神曹丕 神甄姬 OL神张辽
	caopi_xingdong: {
		audio: true,
		subSkill: {
			mark: {
				mark: true,
				marktext: "令",
				intro: {
					content: "跳过下个回合的判定阶段和摸牌阶段",
				},
			},
		},
		enable: "phaseUse",
		usable: 1,
		filter(event, player) {
			return player.countCards("h", lib.skill.caopi_xingdong.filterCard) > 0;
		},
		filterCard(card) {
			return card.name == "sha" || get.type(card) == "trick";
		},
		check(card) {
			return 1;
		},
		filterTarget: lib.filter.notMe,
		discard: false,
		lose: false,
		delay: 0,
		async content(event, trigger, player) {
			const { cards, target } = event;
			await player.give(cards, target);

			let result;
			if (!target.getCards("h").includes(cards[0])) {
				result = { bool: false };
			} else {
				result = await target
					.chooseUseTarget(
						cards[0],
						game.filterPlayer(current => current !== player),
						"请使用得到的牌，或者跳过下回合的判定阶段和摸牌阶段"
					)
					.forResult();
			}
			if (result.bool) {
				await game.asyncDraw([player, target]);
				await game.delay();
			} else {
				target.addTempSkill("caopi_xingdong_mark", "phaseJudgeSkipped");
				target.skip("phaseJudge");
				target.skip("phaseDraw");
			}
		},
		ai: {
			order: 12,
			result: {
				target(player, target) {
					var card = ui.selected.cards[0];
					if (target.hasSkill("pingkou")) {
						return 1;
					}
					if (!card) {
						return 0;
					}
					var info = get.info(card);
					if (info.selectTarget == -1) {
						var eff = 0;
						game.countPlayer(function (current) {
							if (current != player && target.canUse(card, current)) {
								eff += get.effect(current, card, target, target) > 0;
							}
						});
						if (eff > 0 || get.value(card) < 3) {
							return eff;
						}
						return 0;
					} else if (
						game.hasPlayer(function (current) {
							return current != player && target.canUse(card, current) && get.effect(current, card, target, target) > 0;
						})
					) {
						return 1.5;
					} else if (get.value(card) < 3) {
						return -1;
					}
					return 0;
				},
			},
		},
	},
	chuyuan: {
		audio: 2,
		trigger: { global: "damageEnd" },
		filter(event, player) {
			return event.player.isIn() && player.getExpansions("chuyuan").length < player.maxHp;
		},
		logTarget: "player",
		locked: false,
		async content(event, trigger, player) {
			await trigger.player.draw();
			if (!trigger.player.countCards("h")) {
				return;
			}

			const result = await trigger.player.chooseCard("h", true, "选择一张牌置于" + get.translation(player) + "的武将牌上作为「储」").forResult();
			player.addToExpansion(result.cards, trigger.player, "give").gaintag.add("chuyuan");
		},
		intro: {
			content: "expansion",
			markcount: "expansion",
		},
		onremove(player, skill) {
			var cards = player.getExpansions(skill);
			if (cards.length) {
				player.loseToDiscardpile(cards);
			}
		},
		ai: {
			notemp: true,
		},
	},
	dengji: {
		audio: 2,
		derivation: ["tianxing", "new_rejianxiong", "rerende", "rezhiheng", "olluanji", "caopi_xingdong"],
		trigger: { player: "phaseZhunbeiBegin" },
		forced: true,
		juexingji: true,
		skillAnimation: true,
		animationColor: "water",
		filter(event, player) {
			return player.getExpansions("chuyuan").length >= 3;
		},
		async content(event, trigger, player) {
			player.awakenSkill(event.name);
			await player.addSkills(["tianxing", "new_rejianxiong"]);
			await player.loseMaxHp();
			await player.gain(player.getExpansions("chuyuan"), "gain2", "fromStorage");
		},
		ai: {
			combo: "chuyuan",
		},
	},
	tianxing: {
		audio: 2,
		trigger: { player: "phaseZhunbeiBegin" },
		forced: true,
		juexingji: true,
		skillAnimation: true,
		animationColor: "thunder",
		filter(event, player) {
			return player.getExpansions("chuyuan").length >= 3;
		},
		async content(event, trigger, player) {
			player.awakenSkill(event.name);
			await player.loseMaxHp();
			await player.gain(player.getExpansions("chuyuan"), "gain2", "fromStorage");
			await player.removeSkills("chuyuan");
			const result = await player.chooseControl("rerende", "rezhiheng", "olluanji", "caopi_xingdong").set("prompt", "选择获得一个技能").set("ai", processAI).forResult();
			await player.addSkills(result.control);

			return;

			function processAI() {
				const player = get.player();

				if (!player.hasSkill("luanji") && !player.hasSkill("olluanji") && player.getUseValue({ name: "wanjian" }) > 4) {
					return "olluanji";
				}
				if (!player.hasSkill("rezhiheng")) {
					return "rezhiheng";
				}
				if (!player.hasSkill("caopi_xingdong")) {
					return "caopi_xingdong";
				}
				return "rerende";
			}
		},
		ai: {
			combo: "chuyuan",
		},
	},
	rerende_shen_caopi: { audio: 1 },
	rezhiheng_shen_caopi: { audio: 1 },
	olluanji_shen_caopi: { audio: 1 },
};

export const translate = {
	shen_caopi: "神曹丕",
	shen_caopi_prefix: "神",
	chuyuan: "储元",
	chuyuan_info: "一名角色受到伤害后，若你武将牌上「储」的数量小于体力上限，你可以令其摸一张牌。然后其将一张手牌置于你的武将牌上，称为「储」。",
	dengji: "登极",
	dengji_info: `觉醒技，准备阶段，若你武将牌上的「储」数不小于3，则你减1点体力上限并获得所有「储」，然后获得技能${get.poptip("tianxing")}和${get.poptip("new_rejianxiong")}。`,
	tianxing: "天行",
	tianxing_info: `觉醒技，准备阶段，若你武将牌上的「储」数不小于3，则你减1点体力上限并获得所有「储」，然后失去技能${get.poptip("chuyuan")}，选择获得以下技能中的一个：${get.poptip("rerende")}/${get.poptip("rezhiheng")}/${get.poptip("olluanji")}/${get.poptip("caopi_xingdong")}。`,
	caopi_xingdong: "行动",
	caopi_xingdong_info: "出牌阶段限一次，你可以将一张【杀】或普通锦囊牌交给一名其他角色，然后该角色选择一项：对除你以外的角色使用此牌并在此牌结算完成后和你各摸一张牌；或跳过下回合的判定阶段和摸牌阶段。",
	"#chuyuan1": "储君之位，囊中之物。",
	"#chuyuan2": "此役，我之胜。",
	"#dengji1": "登高位，享极乐。",
	"#dengji2": "今日，便是我称帝之时。",
	"#tianxing1": "孤之行，天之意。",
	"#tianxing2": "我做的决定，便是天的旨意。",
	"#rerende_shen_caopi1": "这些都是孤赏赐给你的。",
	"#rezhiheng_shen_caopi1": "有些事情，还需多加思索。",
	"#olluanji_shen_caopi1": "违逆我的，都该处罚。",
	"#caopi_xingdong": "此等小事，你们处理即可。",
	"#shen_caopi:die": "曹魏锦绣，孤还未看尽……",
	"#rejianxiong_shen_caopi1": "孤之所长，继父之所长。",
	"#rejianxiong_shen_caopi2": "乱世枭雄，哼，孤亦是。",
};

export const characterTitle = {
	shen_caopi: "诰天仰颂",
};

export const rank = "ap";

export const rarity = "legend";
