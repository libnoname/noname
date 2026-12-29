import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	sp_zhangfei: {
		sex: "male",
		group: "shu",
		hp: 4,
		skills: ["jie", "dahe"],
	},
};

export const skill = {
	jie: {
		audio: 1,
		trigger: { source: "damageBegin1" },
		filter(event) {
			return event.card?.name === "sha" && get.color(event.card) === "red";
		},
		forced: true,
		async content(event, trigger, player) {
			trigger.num++;
		},
	},
	dahe: {
		audio: true,
		enable: "phaseUse",
		usable: 1,
		filterTarget(card, player, target) {
			return player.canCompare(target);
		},
		filter(event, player) {
			return game.hasPlayer(current => get.info("dahe").filterTarget(null, player, current));
		},
		async content(event, trigger, player) {
			const { target } = event;
			const result = await player.chooseToCompare(target).set("preserve", "win").forResult();
			if (result?.bool) {
				target.addTempSkill(`${event.name}_effect`);
				const card = result?.target;
				if (get.itemtype(card) === "card") {
					const result = await player
						.chooseTarget(`将${get.translation(card)}交给一名角色`, (card, player, target) => target.hp <= player.hp)
						.set("ai", target => {
							const { player, du } = get.event();
							const att = get.attitude(player, target);
							if (du) {
								return -att;
							}
							return att;
						})
						.set("du", card.name === "du")
						.forResult();
					if (result?.bool && result?.targets?.length) {
						player.line(result.targets, "green");
						await result.targets[0].gain(card, "gain2");
					}
				}
			} else if (player.countCards("h")) {
				await player.showHandcards();
				if (player.countDiscardableCards(player, "h")) {
					await player.chooseToDiscard("h", true);
				}
			}
		},
		ai: {
			result: {
				target(player, target) {
					const hs = player.getCards("h");
					if (hs.length < 3) {
						return 0;
					}
					const hasGoodCompareCard = hs.some(card => card.number >= 9 && get.value(card) < 7);
					if (!hasGoodCompareCard) {
						return 0;
					}
					if (player.canUse("sha", target) && player.countCards("h", "sha")) {
						return -2;
					}
					return -0.5;
				},
			},
			order: 9,
		},
		subSkill: {
			effect: {
				charlotte: true,
				mark: true,
				intro: { content: "非红桃闪无效" },
				mod: {
					cardRespondable(card, player) {
						if (card.name === "shan") {
							const suit = get.suit(card);
							if (suit !== "heart" && suit !== "unsure") {
								return false;
							}
						}
					},
					cardEnabled(card, player) {
						if (card.name === "shan") {
							const suit = get.suit(card);
							if (suit !== "heart" && suit !== "unsure") {
								return false;
							}
						}
					},
				},
			},
		},
	},
};

export const translate = {
	sp_zhangfei: "☆SP张飞",
	sp_zhangfei_prefix: "☆SP",
	jie: "嫉恶",
	jie_info: "锁定技，当你使用红色【杀】造成伤害时，此伤害+1。",
	dahe: "大喝",
	dahe_info: "出牌阶段限一次，你可以与一名其他角色拼点。若你赢，该角色不能使用或打出不为♥花色的【闪】直到回合结束，且你可将该角色拼点的牌交给场上一名体力不多于你的角色。若你没赢，你须展示手牌并弃置其中的一张。",
	"#dahe": "燕人张飞在此！",
};

export const characterTitle = {
	sp_zhangfei: "横矛立马",
};

export const rank = "bm";

export const rarity = "rare";
