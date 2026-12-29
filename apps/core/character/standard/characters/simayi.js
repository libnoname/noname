import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	simayi: {
		sex: "male",
		group: "wei",
		hp: 3,
		skills: ["fankui", "guicai"],
		names: "司马|懿",
	},
};

export const skill = {
	fankui: {
		audio: 2,
		trigger: { player: "damageEnd" },
		logTarget: "source",
		preHidden: true,
		filter(event, player) {
			return event.num > 0 && event.source?.hasGainableCards(player, event.source !== player ? "he" : "e");
		},
		async content(event, trigger, player) {
			player.gainPlayerCard({
				target: trigger.source,
				position: trigger.source !== player ? "he" : "e",
				forced: true,
			});
		},
		ai: {
			maixie_defend: true,
			effect: {
				target(card, player, target) {
					if (player.countCards("he") > 1 && get.tag(card, "damage")) {
						if (player.hasSkillTag("jueqing", false, target)) {
							return [1, -1.5];
						}
						if (get.attitude(target, player) < 0) {
							return [1, 1];
						}
					}
				},
			},
		},
	},
	guicai: {
		audio: 2,
		audioname2: { new_simayi: "reguicai_new_simayi" },
		trigger: { global: "judge" },
		preHidden: true,
		filter(event, player) {
			return player.hasCards(get.mode() === "guozhan" ? "hes" : "hs");
		},
		async cost(event, trigger, player) {
			event.result = await player
				.chooseCard({
					prompt: `${get.translation(trigger.player)}的${trigger.judgestr || ""}判定为${get.translation(trigger.player.judging[0])}，${get.prompt(event.skill)}`,
					filterCard(card) {
						const player = get.player();
						const mod2 = game.checkMod(card, player, "unchanged", "cardEnabled2", player);
						if (mod2 !== "unchanged") {
							return !!mod2;
						}
						const mod = game.checkMod(card, player, "unchanged", "cardRespondable", player);
						if (mod !== "unchanged") {
							return !!mod;
						}
						return true;
					},
					position: get.mode() === "guozhan" ? "hes" : "hs",
					ai(card) {
						const trigger = get.event().getTrigger();
						const { player, judging } = get.event();
						const result = trigger.judge(card) - trigger.judge(judging);
						const attitude = get.attitude(player, trigger.player);
						let val = get.value(card);
						if (get.subtype(card) == "equip2") {
							val /= 2;
						} else {
							val /= 4;
						}
						if (attitude == 0 || result == 0) {
							return 0;
						}
						if (attitude > 0) {
							return result - val;
						}
						return -result - val;
					},
				})
				.set("judging", trigger.player.judging[0])
				.setHiddenSkill(event.skill)
				.forResult();
		},
		//技能的logSkill跟着打出牌走 不进行logSkill
		popup: false,
		async content(event, trigger, player) {
			const next = player.respond({
				cards: event.cards,
				skill: event.name,
				highlight: true,
				noOrdering: true,
			});
			await next;
			const { cards } = next;
			if (cards?.length) {
				if (trigger.player.judging[0].clone) {
					trigger.player.judging[0].clone.classList.remove("thrownhighlight");
					game.broadcast(card => {
						if (card.clone) {
							card.clone.classList.remove("thrownhighlight");
						}
					}, trigger.player.judging[0]);
					game.addVideo("deletenode", player, get.cardsInfo([trigger.player.judging[0].clone]));
				}
				await game.cardsDiscard(trigger.player.judging[0]);
				trigger.player.judging[0] = cards[0];
				trigger.orderingCards.addArray(cards);
				game.log(trigger.player, "的判定牌改为", cards);
				await game.delay(2);
			}
		},
		ai: {
			rejudge: true,
			tag: { rejudge: 1 },
		},
	},
};

export const translate = {
	simayi: "司马懿",
	fankui: "反馈",
	fankui_info: "当你受到伤害后，你可以获得伤害来源的一张牌。",
	guicai: "鬼才",
	guicai_info: "一名角色的判定牌生效前，你可以打出一张手牌代替之。",
	guicai_info_guozhan: "一名角色的判定牌生效前，你可以打出一张牌代替之。",
	"#fankui1": "出来混，早晚要还的。",
	"#fankui2": "下次注意点。",
	"#guicai1": "天命？哈哈哈哈……",
	"#guicai2": "吾乃天命之子！",
	"#simayi:die": "难道真是天意难违？",
};

export const characterTitle = {
	simayi: "狼顾之鬼",
};

export const characterIntro = {
	simayi: "晋宣帝，字仲达，河内温人。曾任职过曹魏的大都督，太尉，太傅。少有奇节，聪明多大略，博学洽闻，伏膺儒教，世之鬼才也。",
};

export const rank = "d";

export const rarity = "junk";
