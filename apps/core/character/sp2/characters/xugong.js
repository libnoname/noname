import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	xugong: {
		sex: "male",
		group: "wu",
		hp: 3,
		skills: ["biaozhao", "yechou"],
	},
};

export const skill = {
	biaozhao: {
		audio: 2,
		intro: {
			content: "expansion",
			markcount: "expansion",
		},
		onremove(player, skill) {
			const cards = player.getExpansions(skill);
			if (cards.length) {
				player.loseToDiscardpile({ cards });
			}
		},
		trigger: {
			player: "phaseJieshuBegin",
		},
		direct: true,
		filter(event, player) {
			return player.countCards("he") > 0 && !player.getExpansions("biaozhao").length;
		},
		async content(event, trigger, player) {
			const result = await player
				.chooseCard({
					position: "he",
					prompt: get.prompt("biaozhao"),
					prompt2: "将一张牌置于武将牌上作为“表”",
					ai: card => 6 - get.value(card),
				})
				.forResult();
			if (!result.bool) {
				return;
			}
			player.logSkill("biaozhao");
			await player.addToExpansion({
				cards: result.cards,
				source: player,
				animate: "give",
				gaintag: ["biaozhao"],
			});
		},
		ai: {
			notemp: true,
		},
		group: ["biaozhao2", "biaozhao3"],
	},
	biaozhao2: {
		trigger: {
			global: ["loseAsyncAfter", "loseAfter", "cardsDiscardAfter"],
		},
		forced: true,
		audio: "biaozhao",
		sourceSkill: "biaozhao",
		filter(event, player) {
			if (event.name === "loseAsyncAfter" && event.type !== "discard") {
				return false;
			}
			if (event.name === "lose" && (event.getlx === false || event.position !== ui.discardPile)) {
				return false;
			}
			const expansionCards = player.getExpansions("biaozhao");
			if (!expansionCards.length) {
				return false;
			}
			const suit = get.suit(expansionCards[0]);
			const num = get.number(expansionCards[0]);
			const discardedCards = event.getd();
			for (const card of discardedCards) {
				if (get.suit(card) === suit && get.number(card) === num) {
					return true;
				}
			}
			return false;
		},
		async content(event, trigger, player) {
			const card = player.getExpansions("biaozhao")[0];
			if (trigger.getParent().name === "discard") {
				await trigger.player.gain({
					cards: [card],
					source: player,
					animate: "give",
					bySelf: true,
				});
			} else {
				await player.loseToDiscardpile({ cards: [card] });
			}
			await player.loseHp();
		},
	},
	biaozhao3: {
		trigger: {
			player: "phaseZhunbeiBegin",
		},
		forced: true,
		charlotte: true,
		audio: "biaozhao",
		sourceSkill: "biaozhao",
		filter(event, player) {
			return player.getExpansions("biaozhao").length > 0;
		},
		async content(event, trigger, player) {
			const card = player.getExpansions("biaozhao")[0];
			await player.loseToDiscardpile({ cards: [card] });
			let num = 0;
			game.countPlayer(current => {
				if (current.countCards("h") > num) {
					num = current.countCards("h");
				}
			});
			const result = await player
				.chooseTarget({
					prompt: `是否令一名角色将手牌摸至${num}张并回复1点体力？`,
					ai: target => {
						let value = Math.min(_status.event.num - target.countCards("h"), 5);
						if (target.isDamaged()) {
							value++;
						}
						return value * get.attitude(_status.event.player, target);
					},
				})
				.set("num", num)
				.forResult();
			if (!result.bool) {
				return;
			}
			const target = result.targets[0];
			player.line(target, "green");
			const draw = Math.min(num - target.countCards("h"), 5);
			if (draw > 0) {
				await target.draw(draw);
			}
			await target.recover();
		},
	},
	yechou: {
		audio: 2,
		trigger: {
			player: "die",
		},
		forceDie: true,
		skillAnimation: true,
		animationColor: "wood",
		async cost(event, trigger, player) {
			event.result = await player
				.chooseTarget({
					prompt: get.prompt2(event.skill),
					filterTarget: (card, player, target) => player !== target && target.getDamagedHp() > 1,
					ai: target => {
						const attitude = get.attitude(_status.event.player, target);
						if (attitude > 0) {
							return 0;
						}
						const adjustedAttitude = Math.sqrt(0.01 - attitude);
						return adjustedAttitude * (get.distance(_status.currentPhase, target, "absolute") || game.players.length);
					},
				})
				.set("forceDie", true)
				.forResult();
		},
		async content(event, trigger, player) {
			const target = event.targets[0];
			player.line(target, "green");
			target.addTempSkill("yechou2", { player: "phaseZhunbeiBegin" });
		},
		ai: {
			expose: 0.5,
			maixie_defend: true,
		},
	},
	yechou2: {
		mark: true,
		marktext: "仇",
		intro: {
			content: "每个回合结束时失去1点体力直到回合开始",
		},
		trigger: {
			global: "phaseAfter",
		},
		forced: true,
		sourceSkill: "yechou",
		async content(event, trigger, player) {
			await player.loseHp();
		},
	},
};

export const translate = {
	xugong: "许贡",
	biaozhao: "表召",
	biaozhao_info: "结束阶段，你可以将一张牌置于武将牌上，称为“表”。当有一张与“表”花色点数均相同的牌进入弃牌堆后，你将“表”置入弃牌堆并失去1点体力，若此牌是其他角色因弃置而进入弃牌堆的，则改为该角色获得“表”。准备阶段，若你的武将牌上有“表”，则你将“表”置入弃牌堆。然后你选择一名角色，该角色回复1点体力且将手牌摸至与全场手牌数最多的人相同（最多摸五张）。",
	biaozhao2: "表召",
	biaozhao2_info: "",
	biaozhao3: "表召",
	biaozhao3_info: "",
	yechou: "业仇",
	yechou_info: "当你死亡时，你可以选择一名已损失体力值大于1的角色。直到其下个回合开始前，每个回合结束时，该角色失去1点体力。",
	yechou2: "业仇",
	yechou2_info: "",
	"#biaozhao1": "孙策宜加贵宠，须召还京邑！",
	"#biaozhao2": "此人有祸患之像，望丞相慎之。",
	"#yechou1": "会有人替我报仇的！",
	"#yechou2": "我的门客，是不会放过你的！",
	"#xugong:die": "终究……还是被其所害……",
};

export const characterTitle = {
	xugong: "独计击流",
};

export const characterIntro = {
	xugong: "许贡是东汉末官吏。先后任吴郡都尉、太守，欲送密信给曹操，要曹操注意孙策，却被孙策发现而被杀。许贡生前招揽了一些门客，当中有三人不忘故主，千方百计想要手刃仇人。建安五年（公元200年），广陵太守陈登派人秘密联系孙策治下的山贼余党，企图颠覆孙策在江东的统治。孙策决定讨伐陈登，行军到丹徒时，许贡门客终于找到了机会。因为孙策有单骑出猎，在野外思考的习惯，三门客趁孙策轻装外出打猎时，放冷箭射中孙策面颊。这些门客后来在与孙策的搏斗中，被赶到的侍卫杀死。孙策此后因为伤口感染，并且俊美的容貌被毁，终于不治身亡，去世时年仅26岁。",
};

export const rank = "b";

export const rarity = "rare";
