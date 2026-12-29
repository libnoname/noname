import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	tw_jsrg_wangyun: {
		sex: "male",
		group: "qun",
		hp: 3,
		skills: ["twshelun", "twfayi"],
		img: "image/character/jsrg_wangyun.jpg",
		dieAudios: ["jsrg_wangyun"],
	},
};

export const skill = {
	//外服起王允
	twshelun: {
		audio: "jsrgshelun",
		enable: "phaseUse",
		usable: 1,
		filter(event, player) {
			return player.countCards("h") && game.hasPlayer(current => current != player && player.inRange(current));
		},
		filterTarget(card, player, target) {
			return player != target && player.inRange(target);
		},
		multitarget: true,
		multiline: true,
		selectTarget: [1, 2],
		async content(event, trigger, player) {
			const { targets: targetsx } = event;
			const num = player.countCards("h"),
				targets = game.filterPlayer(target => {
					return target.countCards("h") <= num && !targetsx.includes(target);
				});
			if (!targets?.length) {
				return;
			}
			await player
				.chooseToDebate(targets)
				.set("callback", async function (event, trigger, player) {
					const result = event.debateResult;
					if (result.bool && result.opinion) {
						const opinion = result.opinion;
						const targets = event.getParent().targetsx;
						if (opinion && ["red", "black"].includes(opinion)) {
							player.logSkill("twshelun", targets, null, null, [opinion == "red" ? 3 : 4]);
							if (opinion == "red") {
								await game.doAsyncInOrder(targets, async target => player.discardPlayerCard(target, "he", true, 2));
							} else {
								await game.doAsyncInOrder(targets, async target => target.damage());
							}
						}
					}
				})
				.set("ai", card => {
					const player = get.player();
					const targets = get.event().getParent(2).targetsx;
					const color = player == _status.event.source || targets.reduce((sum, target) => sum + get.damageEffect(target, player, player), 0) > 0 ? "black" : "red";
					let val = 5 - get.value(card);
					if (get.color(card) == color) {
						val += 10;
					}
					return val;
				})
				.set("aiCard", target => {
					const targets = get.event().getParent(2).targetsx;
					const color = target == _status.event.source || targets.reduce((sum, target) => sum + get.damageEffect(target, player, player), 0) > 0 ? "black" : "red";
					let hs = target.getCards("h", { color: color });
					if (!hs.length) {
						hs = target.getCards("h");
					}
					return { bool: true, cards: [hs.randomGet()] };
				})
				.set("targetsx", targetsx);
		},
		ai: {
			order: 8,
			expose: 0.2,
			result: { target: -1 },
		},
	},
	twfayi: {
		audio: "jsrgfayi",
		trigger: { global: "chooseToDebateAfter" },
		filter(event, player) {
			if (!event.targets.includes(player)) {
				return false;
			}
			if (event.red.map(i => i[0]).includes(player)) {
				return event.black.length;
			}
			if (event.black.map(i => i[0]).includes(player)) {
				return event.red.length;
			}
			return false;
		},
		async cost(event, trigger, player) {
			let targets = [];
			if (trigger.red.map(i => i[0]).includes(player)) {
				targets = trigger.black;
			}
			if (trigger.black.map(i => i[0]).includes(player)) {
				targets = trigger.red;
			}
			event.result = await player
				.chooseTarget(get.prompt2(event.skill), [1, 2], (card, player, target) => {
					return _status.event.targets.includes(target);
				})
				.set(
					"targets",
					targets.map(i => i[0])
				)
				.set("ai", target => {
					const player = _status.event.player;
					return get.damageEffect(target, player, player);
				})
				.forResult();
		},
		async content(event, trigger, player) {
			const func = async target => await target.damage();
			await game.doAsyncInOrder(event.targets, func);
		},
	},
};

export const translate = {
	tw_jsrg_wangyun: "TW起王允",
	tw_jsrg_wangyun_prefix: "TW|起",
	twshelun: "赦论",
	twshelun_info: "出牌阶段限一次，若你有手牌，你可以选择至多两名你攻击范围内的其他角色，然后令除其外所有手牌数不大于你的角色议事。若结果为：红色，你弃置其各两张牌；黑色，你对其各造成1点伤害。",
	twfayi: "伐异",
	twfayi_info: "当你参与议事结束后，你可以对两名意见与你不同的角色造成1点伤害。",
};

export const characterTitle = {
	tw_jsrg_wangyun: "居功自矜",
};

export const rank = "bp";

export const rarity = "rare";
