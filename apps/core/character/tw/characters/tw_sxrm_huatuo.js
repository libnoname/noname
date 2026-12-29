import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	tw_sxrm_huatuo: {
		sex: "male",
		group: "qun",
		hp: 4,
		skills: ["twmiehai"],
		img: "image/character/sxrm_huatuo.jpg",
		dieAudios: ["sxrm_huatuo"],
	},
};

export const skill = {
	//tw疑华佗 疑？☁
	twmiehai: {
		audio: "sxrmmiehai",
		enable: "chooseToUse",
		filterCard: true,
		selectCard: 2,
		position: "hes",
		usable: 3,
		viewAs: {
			name: "sha",
			nature: "stab",
			storage: {
				twmiehai: true,
			},
		},
		complexCard: true,
		filter(event, player) {
			return player.countCards("hes") >= 2;
		},
		prompt: "将两张牌当刺【杀】使用",
		async precontent(event, trigger, player) {
			event.getParent().addCount = false;
			player
				.when("useCardAfter")
				.filter(evt => evt.getParent() === event.getParent())
				.step(async (event2, trigger2, player2) => {
					const targets = game.filterPlayer(current => {
						return current.getHistory("lose", evt => {
							const cards2 = evt.cards2;
							if (!evt.getParent(evt2 => evt2 === trigger2, true, true) || !cards2.some(card => get.suit(card) === "spade")) {
								return false;
							}
							return evt.visible;
						}).length;
					});
					if (!targets?.length) return;
					for (const target of targets) {
						await target.recover();
					}
					const drawTargets = await player2
						.chooseTarget({
							selectTarget: [1, targets.length],
							prompt: "【灭害】选择令任意名角色摸两张牌",
							filterTarget(card, player, target) {
								return get.event().targets.includes(target);
							},
							multitarget: true,
						})
						.set("targets", targets)
						.forResult();
					if (drawTargets?.bool && drawTargets.targets?.length) {
						await game.asyncDraw(drawTargets.targets, 2);
					}
				});
		},
		check(card) {
			const player = get.player();
			const val = get.value(card);
			if (get.suit(card) === "spade") {
				return 5 - val;
			}
			return Math.max(5, 8 - 0.7 * player.getHp()) - val;
		},
		ai: {
			order(item, player) {
				return get.order({ name: "sha" }) + 0.1;
			},
		},
		locked: false,
		mod: {
			targetInRange(card) {
				if (card?.storage?.twmiehai) return true;
			},
			cardUsable(card, player, num) {
				if (card?.storage?.twmiehai) return Infinity;
			},
		},
	},
};

export const translate = {
	tw_sxrm_huatuo: "TW疑华佗",
	tw_sxrm_huatuo_prefix: "TW|疑",
	twmiehai: "灭害",
	twmiehai_info: "每回合限三次，你可以将两张牌当作无距离次数限制且不计入次数的刺【杀】使用。此【杀】结算完成后，此过程中正面失去♠牌的角色各回复1点体力，你可以令其中任意名角色摸两张牌。",
};

export const characterTitle = {
	tw_sxrm_huatuo: "上医医国",
};
