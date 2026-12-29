import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	xiahoudun: {
		sex: "male",
		group: "wei",
		hp: 4,
		skills: ["ganglie"],
		names: "夏侯|惇",
	},
};

export const skill = {
	ganglie: {
		audio: 2,
		trigger: { player: "damageEnd" },
		check(event, player) {
			if (!event.source?.isIn()) {
				return Math.random() < 0.5;
			}
			return get.attitude(player, event.source) <= 0;
		},
		prompt2(event, player) {
			let str = "你可以判定。";
			if (event.source?.isIn()) {
				str += `若结果不为红桃，则${get.translation(event.source)}须弃置两张手牌，否则其受到来自你的1点伤害。`;
			}
			return str;
		},
		async content(event, trigger, player) {
			const { source } = trigger;
			let result = await player
				.judge({
					judge(card) {
						if (get.suit(card) === "heart") {
							return -2;
						}
						return 2;
					},
					judge2(result) {
						return result.bool;
					},
				})
				.forResult();
			if (!result?.bool || !source?.isIn()) {
				return;
			}
			result =
				source.countDiscardableCards(source, "h") < 2
					? { bool: false }
					: await source
							.chooseToDiscard({
								prompt: `弃置两张手牌，否则${get.translation(player)}对你造成1点伤害`,
								selectCard: 2,
								ai(card) {
									if (card.name === "tao") {
										return -10;
									}
									if (card.name === "jiu" && get.player().hp === 1) {
										return -10;
									}
									return get.unuseful(card) + 2.5 * (5 - (get.owner(card)?.hp ?? 0));
								},
							})
							.forResult();
			if (!result?.bool) {
				await source.damage();
			}
		},
		ai: {
			maixie_defend: true,
			effect: {
				target(card, player, target) {
					if (player.hasSkillTag("jueqing", false, target)) {
						return [1, -1];
					}
					return 0.8;
					// if(get.tag(card,'damage')&&get.damageEffect(target,player,player)>0) return [1,0,0,-1.5];
				},
			},
		},
	},
	ganglie_three: {
		audio: "ganglie",
		trigger: { player: "damageEnd" },
		async cost(event, trigger, player) {
			event.result = await player
				.chooseTarget({
					prompt: get.prompt2(event.skill),
					filterTarget(card, player, target) {
						return target.isEnemyOf(player);
					},
					ai(target) {
						return -get.attitude(get.player(), target) / Math.sqrt(1 + target.countCards("h"));
					},
				})
				.forResult();
		},
		async content(event, trigger, player) {
			event.target = event.targets[0];
			const { judge } = await player
				.judge({
					judge(card) {
						if (get.suit(card) === "heart") {
							return -2;
						}
						return 2;
					},
					judge2(result) {
						return result.bool;
					},
				})
				.forResult();
			if (judge < 2) {
				return;
			}
			const { bool: chooseToDiscardResultBool } = await event.target
				.chooseToDiscard({
					selectCard: 2,
					ai(card) {
						if (card.name === "tao") {
							return -10;
						}
						if (card.name === "jiu" && _status.event.player.hp == 1) {
							return -10;
						}
						return get.unuseful(card) + 2.5 * (5 - (get.owner(card)?.hp ?? 0));
					},
				})
				.forResult();
			if (chooseToDiscardResultBool === false) {
				await event.target.damage();
			}
		},
		ai: {
			maixie_defend: true,
			effect: {
				target(card, player, target) {
					if (player.hasSkillTag("jueqing", false, target)) {
						return [1, -1];
					}
					return 0.8;
					// if(get.tag(card,'damage')&&get.damageEffect(target,player,player)>0) return [1,0,0,-1.5];
				},
			},
		},
	},
};

export const translate = {
	xiahoudun: "夏侯惇",
	ganglie: "刚烈",
	ganglie_info: "当你受到伤害后，你可以判定。若结果不为红桃，则伤害来源须弃置两张手牌，否则其受到来自你的1点伤害。",
	ganglie_three: "刚烈",
	ganglie_three_info: "当你受到伤害后，你可令一名敌方角色判定。若结果不为♥，其弃置两张牌或受到来自你的1点伤害。",
	"#ganglie1": "鼠辈，竟敢伤我！",
	"#ganglie2": "以彼之道，还施彼身！",
	"#xiahoudun:die": "两，两边都看不见了……",
};

export const characterTitle = {
	xiahoudun: "独眼的罗刹",
};

export const characterIntro = {
	xiahoudun: "字元让，沛国谯人。有拔矢啖睛之勇，性格勇猛刚烈。",
};

export const rank = "d";

export const rarity = "junk";
