import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	yj_xuyou: {
		sex: "male",
		group: "qun",
		hp: 3,
		skills: ["yjshicai", "yjchenggong", "yjzezhu"],
	},
};

export const skill = {
	//用间篇豪华版盒子许攸
	yjshicai: {
		audio: "spshicai",
		enable: "phaseUse",
		usable: 1,
		filterCard: true,
		position: "he",
		prompt() {
			const card = _status.pileTop;
			if (get.itemtype(card) === "card") {
				return `弃置一张牌，然后获得${get.translation(card)}`;
			}
			return "弃置一张牌，然后获得牌堆顶的一张牌";
		},
		check(card) {
			const player = _status.event.player;
			const cardx = _status.pileTop;
			if (get.itemtype(cardx) !== "card") {
				return 0;
			}
			const val = player.getUseValue(cardx, null, true);
			if (!val) {
				return 0;
			}
			const val2 = player.getUseValue(card, null, true);
			return (val - val2) / Math.max(0.1, get.value(card));
		},
		group: ["yjshicai_mark"],
		async content(event, trigger, player) {
			const card = get.cards()[0];
			const gainEvent = player.gain({
				cards: [card],
				animate: "gain2",
				gaintag: ["yjshicai_clear"],
			});
			player.addTempSkill("yjshicai_clear", "phaseUseAfter");
			await gainEvent;
		},
		ai: {
			order: 3,
			result: { player: 1 },
		},
		subSkill: {
			mark: {
				trigger: { player: "phaseBegin" },
				silent: true,
				firstDo: true,
				async content(event, trigger, player) {
					player.addTempSkill("spshicai2");
				},
			},
			clear: {
				trigger: {
					player: "loseAfter",
					global: ["equipAfter", "addJudgeAfter", "gainAfter", "loseAsyncAfter", "addToExpansionAfter"],
				},
				onremove(player, skill) {
					player.removeGaintag(skill);
				},
				forced: true,
				charlotte: true,
				popup: false,
				filter(event, player) {
					if (event.name === "lose") {
						return Object.values(event.gaintag_map).some(gaintags => gaintags.includes("yjshicai_clear"));
					}
					return player.hasHistory("lose", evt => {
						if (evt.getParent() !== event) {
							return false;
						}
						return Object.values(evt.gaintag_map).some(gaintags => gaintags.includes("yjshicai_clear"));
					});
				},
				async content(event, trigger, player) {
					delete player.getStat("skill").yjshicai;
				},
			},
		},
	},
	yjchenggong: {
		audio: "chenggong",
		trigger: {
			global: "useCardToPlayered",
		},
		filter(event, player) {
			return event.isFirstTarget && event.targets.length > 1 && event.player.isIn();
		},
		check(event, player) {
			return get.attitude(player, event.player) > 0;
		},
		logTarget: "player",
		async content(event, trigger, player) {
			await trigger.player.draw();
		},
		ai: { expose: 0.2 },
	},
	yjzezhu: {
		audio: "zezhu",
		enable: "phaseUse",
		usable: 1,
		filter(event, player) {
			const zhu = get.zhu(player);
			if (!zhu) {
				return false;
			}
			return zhu.hasGainableCards(player, zhu === player ? "ej" : "hej");
		},
		filterTarget(card, player, target) {
			const zhu = get.zhu(player);
			return target === zhu;
		},
		selectTarget: 1,
		async content(event, trigger, player) {
			const target = event.target;
			await player.gainPlayerCard({
				target,
				position: player === target ? "ej" : "hej",
				forced: true,
			});
			if (!player.hasCards("he") || player === target) {
				return;
			}
			const result = await player
				.chooseCard({
					prompt: `择主：交给${get.translation(target)}一张牌`,
					position: "he",
					forced: true,
				})
				.forResult();
			await player.give(result.cards, target);
		},
		ai: {
			order: 2.9,
			result: { player: 1 },
		},
	},
};

export const translate = {
	yj_xuyou: "用间许攸",
	yj_xuyou_prefix: "用间",
	yjshicai: "恃才",
	yjshicai_info: "①回合内，牌堆顶的一张牌对你可见。②出牌阶段限一次。你可以弃置一张牌，展示并获得牌堆顶的一张牌。当此牌离开你的手牌区后，重置〖恃才②〗。",
	yjchenggong: "逞功",
	yjchenggong_info: "当一名角色使用牌指定第一个目标后，若此牌目标数大于1，你可以令其摸一张牌。",
	yjzezhu: "择主",
	yjzezhu_info: "出牌阶段限一次。你可以获得主公区域内的一张牌，然后交给其一张牌。",
	"#chenggong1": "吾与主公患难之交也！",
	"#chenggong2": "我豫州人才济济，元皓之辈，不堪大用。",
};

export const characterTitle = {
	yj_xuyou: "恃功矜能",
};

export const rank = "bp";

export const rarity = "epic";
