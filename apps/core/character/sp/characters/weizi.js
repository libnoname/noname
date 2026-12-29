import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	weizi: {
		sex: "male",
		group: "qun",
		hp: 3,
		skills: ["yuanzi", "liejie"],
	},
};

export const skill = {
	//卫兹
	yuanzi: {
		audio: 2,
		trigger: { global: "phaseZhunbeiBegin" },
		logTarget: "player",
		round: 1,
		subfrequent: ["effect"],
		filter(event, player) {
			return player != event.player && event.player.isIn() && player.hasCards("h");
		},
		check(event, player) {
			if (event.player.hasJudge("lebu") || get.attitude(player, event.player) < 2) {
				return false;
			}
			return game.hasPlayer(function (current) {
				return current !== player && current !== event.player && event.player.inRange(current) && get.attitude(event.player, current) < 0;
			});
		},
		async content(event, trigger, player) {
			const cards = player.getCards("h"),
				target = event.targets[0];
			await player.give(cards, target);
			player.addTempSkill("yuanzi_effect");
		},
		subSkill: {
			effect: {
				charlotte: true,
				audio: "yuanzi",
				frequent: true,
				trigger: { global: "damageSource" },
				filter(event, player) {
					const source = event.source;
					return source && source == _status.currentPhase && player.countCards("h") <= source.countCards("h");
				},
				async content(event, trigger, player) {
					await player.draw(2);
				},
			},
		},
	},
	liejie: {
		audio: 2,
		trigger: { player: "damageEnd" },
		direct: true,
		filter(event, player) {
			return player.countCards("he") > 0;
		},
		async content(event, trigger, player) {
			const source = trigger.source;
			let prompt2 = "弃置至多三张牌并摸等量的牌";
			if (source) {
				prompt2 += "，若弃置的牌中有红色牌，则弃置" + get.translation(source) + "至多等量的牌";
			}
			const next = player.chooseToDiscard("he", [1, 3], get.prompt("liejie"), prompt2);
			next.set("ai", function (card) {
				return 6 - get.value(card);
			});
			if (source) {
				next.logSkill = ["liejie", source];
			} else {
				next.logSkill = "liejie";
			}
			const result = await next.forResult();
			if (result.bool) {
				const cards = result.cards;
				await player.draw(cards.length);
				if (trigger.source) {
					const num = cards.filter(function (i) {
						return get.color(i, player) == "red";
					}).length;
					if (num > 0) {
						await player.discardPlayerCard(trigger.source, "he", [1, num]).set("forceAuto", true);
					}
				}
			}
		},
	},
};

export const translate = {
	weizi: "卫兹",
	yuanzi: "援资",
	yuanzi_info: "每轮限一次。其他角色的准备阶段开始时，你可将所有手牌交给该角色。若如此做，当该角色于本回合内造成伤害后，若其手牌数不小于你，则你可以摸两张牌。",
	liejie: "烈节",
	liejie_info: "当你受到伤害后，你可以弃置至多三张牌，摸等量的牌，然后可弃置伤害来源的至多X张牌（X为你以此法弃置的红色牌的数量）。",
	"#yuanzi1": "不过是些身外之物罢了。",
	"#yuanzi2": "兹之家资，将军可尽取之。",
	"#liejie1": "头可断，然节不可夺。",
	"#liejie2": "血可流，而志不可改。",
	"#weizi:die": "敌军势众，速退！",
};

export const characterTitle = {
	weizi: "倾家资君",
};

export const characterIntro = {
	weizi: "卫兹（?-190年），字子许，（《三国演义》中其名为卫弘，当为误记），陈留襄邑（今河南睢县）人。曾举孝廉，先后被车骑将军何苗、司徒杨赐等召辟。中平六年（189年）十二月，曹操在陈留己吾募兵，而卫兹以家财资助曹操，使曹操顺利募得五千士兵。此后，卫兹与曹操共同讨伐董卓。初平元年（190年），卫兹在跟随曹操讨伐董卓途中，于荥阳汴水遭遇董卓军徐荣，力战终日，失利身亡。",
};

export const rank = "bp";

export const rarity = "rare";
