import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	re_ganning: {
		sex: "male",
		group: "wu",
		hp: 4,
		skills: ["qixi", "fenwei"],
	},
};

export const skill = {
	fenwei: {
		audio: 2,
		audioname2: { heqi: "fenwei_heqi" },
		limited: true,
		trigger: { global: "useCardToPlayered" },
		filter(event, player) {
			if (event.getParent().triggeredTargets3.length > 1) {
				return false;
			}
			if (get.type(event.card) != "trick") {
				return false;
			}
			if (get.info(event.card).multitarget) {
				return false;
			}
			if (event.targets.length < 2) {
				return false;
			}
			return true;
		},
		async cost(event, trigger, player) {
			event.result = await player
				.chooseTarget(get.prompt(event.skill), `令${get.translation(trigger.card)}对任意名角色无效`, [1, trigger.targets.length], (card, player, target) => {
					return get.event().targets.includes(target);
				})
				.set("ai", target => {
					const player = get.player();
					const trigger = get.event().getTrigger();
					return -get.effect(target, trigger.card, trigger.player, player);
				})
				.set("targets", trigger.targets)
				.forResult();
		},
		skillAnimation: true,
		animationColor: "wood",
		async content(event, trigger, player) {
			player.awakenSkill(event.name);
			trigger.getParent().excluded.addArray(event.targets);
			await game.delayx();
		},
	},
	chulao: {
		audio: 2,
		enable: "phaseUse",
		usable: 1,
		filterTarget(card, player, target) {
			if (player == target) {
				return false;
			}
			if (target.group == "unknown") {
				return false;
			}
			for (var i = 0; i < ui.selected.targets.length; i++) {
				if (ui.selected.targets[i].group == target.group) {
					return false;
				}
			}
			return target.countCards("he") > 0;
		},
		filter(event, player) {
			return player.countCards("he") > 0;
		},
		filterCard: true,
		position: "he",
		selectTarget: [1, Infinity],
		check(card) {
			if (get.suit(card) == "spade") {
				return 8 - get.value(card);
			}
			return 5 - get.value(card);
		},
		async content(event, trigger, player) {
			const { num, cards, targets } = event;
			let result;

			// step 0
			if (num == 0 && get.suit(cards[0]) == "spade") {
				await player.draw();
			}
			result = await player.choosePlayerCard(targets[num], "he", true).forResult();

			// step 1
			if (result.bool) {
				if (result.links && result.links.length) {
					await targets[num].discard(result.links[0]);
				}
				if (get.suit(result.links[0]) == "spade") {
					await targets[num].draw();
				}
			}
		},
		ai: {
			result: {
				target: -1,
			},
			threaten: 1.2,
			order: 3,
		},
	},
};

export const translate = {
	re_ganning: "界甘宁",
	re_ganning_prefix: "界",
	fenwei: "奋威",
	chulao: "除疠",
	fenwei_info: "限定技，当一名角色使用的锦囊牌指定了至少两名角色为目标时，你可以令此牌对其中任意名角色无效。",
	chulao_info: "出牌阶段限一次，若你有牌，你可以选择任意名势力各不相同的其他角色，你弃置你和这些角色的各一张牌。然后以此法弃置黑桃牌的角色各摸一张牌。",
	"#fenwei1": "哼！敢欺我东吴无人。",
	"#fenwei2": "奋勇当先，威名远扬！",
	"#re_ganning:die": "别管我，继续上！",
	"#qixi_re_ganning1": "弟兄们，准备动手！",
	"#qixi_re_ganning2": "你用不了这么多了！",
};

export const characterTitle = {
	re_ganning: "折冲将军",
};

export const rank = "c";

export const rarity = "junk";
