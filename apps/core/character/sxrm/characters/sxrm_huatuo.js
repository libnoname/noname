import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	sxrm_huatuo: {
		sex: "male",
		group: "qun",
		hp: 4,
		skills: ["sxrmmiehai"],
	},
};

export const skill = {
	//华佗
	sxrmmiehai: {
		audio: 2,
		enable: "chooseToUse",
		filterCard: true,
		selectCard: 2,
		position: "hes",
		viewAs: {
			name: "sha",
			nature: "stab",
			storage: {
				miehai: true,
			},
		},
		complexCard: true,
		filter(event, player) {
			return player.countCards("hes") >= 2;
		},
		prompt: "将两张牌当刺【杀】使用或打出",
		async precontent(event, trigger, player) {
			event.getParent().addCount = false;
			player
				.when("useCardAfter")
				.filter(evt => evt.getParent() == event.getParent())
				.step(async (event, trigger, player) => {
					const targets = game.filterPlayer(current => {
						return current.getHistory("lose", evt => {
							const cards = evt.cards2;
							if (!evt.getParent(evt => evt == trigger, true, true) || !cards.some(card => get.suit(card) == "spade")) {
								return false;
							}
							return evt.visible;
						}).length;
					});
					if (!targets?.length) {
						return;
					}
					for (let target of targets) {
						if (target.isDamaged()) {
							await target.draw(2);
							await target.recover();
						}
					}
				});
		},
		check(card) {
			let player = _status.event.player;
			let val = get.value(card);
			if (get.suit(card) == "spade" && player.isDamaged()) {
				val *= 0.6;
			}
			return Math.max(5, 8 - 0.7 * player.hp) - val;
		},
		ai: {
			order(item, player) {
				return get.order({ name: "sha" }) + 0.1;
			},
		},
		locked: false,
		mod: {
			targetInRange(card) {
				if (card?.storage?.miehai) {
					return true;
				}
			},
			cardUsable(card, player, num) {
				if (card?.storage?.miehai) {
					return Infinity;
				}
			},
		},
	},
};

export const translate = {
	sxrm_huatuo: "疑华佗",
	sxrm_huatuo_prefix: "疑",
	sxrmmiehai: "灭害",
	sxrmmiehai_info: "你可以将两张牌当作无距离次数限制且不计入次数的刺【杀】使用。此【杀】结算完成后，此过程中正面失去♠牌且已受伤的角色摸两张牌并回复1点体力。",
	"#sxrmmiehai1": "吾欲知天下之疾，当从权臣始。",
	"#sxrmmiehai2": "吾有一法，可绝丞相百般疾痛。",
	"#sxrm_huatuo:die": "疑患不除，汝无药可医。",
};

export const characterTitle = {
	sxrm_huatuo: "上医医国",
};

export const rank = "a";

export const rarity = "rare";
