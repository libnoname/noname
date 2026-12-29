import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	hanmeng: {
		sex: "male",
		group: "qun",
		hp: 4,
		skills: ["jieliang", "quanjiu"],
	},
};

export const skill = {
	//韩猛
	jieliang: {
		audio: 2,
		trigger: { global: "phaseDrawBegin2" },
		filter(event, player) {
			return event.player !== player && !event.numFixed && event.num > 1 && player.countCards("he") > 0;
		},
		async cost(event, trigger, player) {
			const target = trigger.player;
			event.result = await player
				.chooseToDiscard({
					prompt: get.prompt2(event.skill, target),
					position: "he",
					chooseonly: true,
					ai: card => {
						if (!_status.event.goon) {
							return 0;
						}
						return 7 - get.value(card);
					},
				})
				.set("goon", get.attitude(player, target) < -2)
				.forResult();
			event.result.targets = [target];
		},
		async content(event, trigger, player) {
			const target = event.targets[0];
			await player.discard(event.cards);
			trigger.num--;
			if (get.mode() !== "identity" || player.identity !== "nei") {
				player.addExpose(0.15);
			}
			target.addMark("jieliang_less", 1, false);
			target.addTempSkill("jieliang_less");
			player.addTempSkill("jieliang_gain");
		},
		subSkill: {
			less: {
				charlotte: true,
				mod: {
					maxHandcard(player, num) {
						return num - player.countMark("jieliang_less");
					},
				},
				onremove: true,
				intro: { content: "手牌上限-#" },
			},
			gain: {
				trigger: { global: "loseAfter" },
				charlotte: true,
				direct: true,
				filter(event, player) {
					return event.type === "discard" && event.player === _status.currentPhase && event.getParent(3).name === "phaseDiscard" && event.cards2.filterInD("d").length > 0;
				},
				async content(event, trigger, player) {
					const result = await player
						.chooseButton({
							createDialog: ["截粮：是否获得一张牌?", trigger.cards2.filterInD("d")],
							ai: button => get.value(button.link, _status.event.player),
						})
						.forResult();
					if (!result.bool) {
						return;
					}
					player.logSkill("jieliang", trigger.player);
					await player.gain({ cards: result.links, animate: "gain2" });
				},
			},
		},
	},
	quanjiu: {
		audio: 2,
		mod: {
			aiOrder(player, card, num) {
				if ((card.name === "jiu" || card.name === "xujiu") && get.name(card) === "sha") {
					return num + 0.5;
				}
			},
			cardname(card, player, name) {
				if (card.name === "jiu" || card.name === "xujiu") {
					return "sha";
				}
			},
		},
		trigger: { player: "useCard1" },
		forced: true,
		filter(event, player) {
			return event.addCount !== false && event.card.isCard && event.card.name === "sha" && event.cards.length === 1 && (event.cards[0].name === "jiu" || event.cards[0].name === "xujiu");
		},
		async content(event, trigger, player) {
			trigger.addCount = false;
			const stat = player.getStat().card;
			const name = trigger.card.name;
			if (typeof stat[name] === "number") {
				stat[name]--;
			}
		},
	},
};

export const translate = {
	hanmeng: "韩猛",
	jieliang: "截粮",
	jieliang_info: "其他角色的摸牌阶段开始时，你可弃置一张牌，令其本阶段的摸牌数和本回合的手牌上限-1。然后当其于本回合的弃牌阶段内因弃置而失去牌后，你可获得其中的一张。",
	quanjiu: "劝酒",
	quanjiu_info: "锁定技。①你手牌区中的【酒】的牌名视为【杀】。②你使用对应的实体牌为一张【酒】的非转化【杀】不计入次数限制。",
	"#jieliang1": "伏兵起，粮道绝！",
	"#jieliang2": "粮草根本，截之破敌！",
	"#quanjiu1": "大敌当前，怎可松懈畅饮？",
	"#quanjiu2": "乌巢重地，不宜饮酒。",
	"#hanmeng:die": "曹操狡诈，防不胜防……",
};

export const characterTitle = {
	hanmeng: "锥锋不虞",
};

export const characterIntro = {
	hanmeng: "韩猛，又名韩若、韩荀、韩泣（上荀下大） ，东汉末年袁绍帐下名将，或与《曹瞒传》所言韩莒子为同一人。公元200年，官渡之战爆发。袁绍派遣韩猛劫掠曹操军的西道，被曹军部将曹仁击破于鸡洛山。袁绍又派韩猛前去运送粮车，因为轻敌被曹军部将徐晃、史涣击退。",
};

export const rank = "bm";

export const rarity = "rare";
