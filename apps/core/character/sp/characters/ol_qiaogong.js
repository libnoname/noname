import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	ol_qiaogong: {
		sex: "male",
		group: "wu",
		hp: 3,
		skills: ["olmeiyan", "olshuoyu", "olzuobao"],
		names: "桥|null",
	},
};

export const skill = {
	//OL桥公
	olmeiyan: {
		audio: 2,
		enable: "phaseUse",
		usable: 1,
		filter(event, player) {
			if (!player.countCards("h")) {
				return false;
			}
			return game.hasPlayer(target => lib.skill.olmeiyan.filterTarget(null, player, target));
		},
		manualConfirm: true,
		filterTarget(card, player, target) {
			return target.hp >= player.hp && target.countCards("h") && player != target;
		},
		selectTarget: -1,
		multitarget: true,
		multiline: true,
		async content(event, trigger, player) {
			const { targets } = event;
			await player.chooseToDebate([player].concat(targets.sortBySeat())).set("callback", async (event, trigger, player) => {
				const { debateResult: result } = event;
				const { bool, opinion, targets, opinions } = result;
				if (opinion == "red") {
					const cards = result.red.flatMap(i => i[1]).filter(card => get.itemtype(card) == "card");
					if (cards.length) {
						await player.gain(cards, "give");
					}
				} else if (opinion == "black") {
					const drawer = result.red
						.map(i => i[0])
						.unique()
						.sortBySeat();
					await game.asyncDraw([player].concat(drawer));
				}
			});
		},
		ai: {
			order: 6,
			result: { player: 1 },
		},
	},
	olshuoyu: {
		audio: 2,
		usable: 1,
		trigger: { global: "useCardToTarget" },
		filter(event, player) {
			return event.card.name == "sha" && (event.target == player || player.inRange(event.target)) && player.countCards("h") && lib.skill.olshuoyu.logTarget(event, player).length;
		},
		logTarget(event, player) {
			return game.filterPlayer(target => target.hp <= player.hp && target.countCards("h") && player != target).sortBySeat();
		},
		check(event, player) {
			return get.effect(event.target, event.card, event.player, player) < 0;
		},
		async content(event, trigger, player) {
			const { targets } = event;
			await player.chooseToDebate([player].concat(targets)).set("callback", async (event, trigger, player) => {
				const { debateResult: result } = event;
				const { bool, opinion, targets, opinions } = result;
				if (opinion == "red") {
					const lose_map = new Map();
					for (const color of opinions) {
						for (const [target, card] of result[color]) {
							if (get.itemtype(card) != "card") {
								continue;
							}
							if (!lose_map.has(target)) {
								lose_map.set(target, [card]);
							} else {
								lose_map.get(target).push(card);
							}
						}
					}
					if (lose_map.size) {
						await game
							.loseAsync({
								lose_list: Array.from(lose_map),
								discarder: player,
							})
							.setContent("discardMultiple");
					}
					const evt = event.getTrigger();
					const targetsx = game.filterPlayer(target => !evt.targets?.includes(target) && lib.filter.targetEnabled(evt.card, evt.player, target) && !targets.includes(target));
					if (targetsx.length) {
						const result = await player
							.chooseTarget(`妁语：将${get.translation(evt.card)}从${get.translation(evt.target)}转移给一名未参与议事的角色`, true, (card, player, target) => {
								return get.event().targetsx.includes(target);
							})
							.set("targetsx", targetsx)
							.set("cardx", evt.card)
							.set("sourcex", evt.player)
							.set("ai", target => get.effect(target, get.event().cardx, get.event().sourcex, get.player()))
							.forResult();
						if (result?.targets?.length) {
							const evtx = evt.getParent();
							const target = evt.target;
							player.line(result.targets);
							evtx.triggeredTargets2.remove(target);
							evtx.targets.remove(target);
							evtx.targets.push(result.targets[0]);
						}
					}
				}
			});
		},
	},
	olzuobao: {
		audio: 2,
		limited: true,
		skillAnimation: true,
		animationColor: "wood",
		trigger: {
			global: "debateShowOpinion",
		},
		filter(event, player) {
			return event.targets.includes(player) && event.opinions.some(i => event[i].flat().includes(player)) && event.black.some(i => get.suit(i[1], i[0]) == "spade");
		},
		/*logTarget(event,player){
			return event.black.filter(i=>get.suit(i[1],i[0]) == "spade").map(i=>i[0]).unique().sortBySeat();
		},*/
		async content(event, trigger, player) {
			player.awakenSkill(event.name);
			const targets = [];
			for (let i = 0; i < trigger.black.length; i++) {
				const entry = trigger.black[i];
				if (get.suit(entry[1], entry[0]) == "spade") {
					trigger.red.push(entry);
					trigger.black.splice(i--, 1);
					targets.add(entry[0]);
				}
			}
			player.line(targets);
		},
	},
};

export const translate = {
	ol_qiaogong: "OL桥公",
	ol_qiaogong_prefix: "OL",
	olmeiyan: "媒言",
	olmeiyan_info: "出牌阶段限一次，你可以与所有体力值大于等于你的角色议事，若议事结果为红色，你获得所有红色意见牌；若议事结果为黑色，你与意见为红色的角色各摸一张牌。",
	olshuoyu: "妁语",
	olshuoyu_info: "每回合限一次，当你或你攻击范围内的角色成为【杀】的目标时，你可以与所有体力值小于等于你的角色议事，若意见为红色，弃置所有意见牌，将此【杀】转移给一名未参与议事的角色。",
	olzuobao: "作保",
	olzuobao_info: "限定技，你参与的议事结果公布前，你可以令此次议事中，所有黑桃意见牌视为红桃。",
	"#olmeiyan1": "啊呀，玄德生得龙眉凤目，真乃帝王根本。",
	"#olmeiyan2": "玄德驾到，老朽真感蓬荜生辉。",
	"#olshuoyu1": "国太将贵女招赘刘备，真是一喜！",
	"#olshuoyu2": "佳偶配得，天上当生瑞彩。",
	"#olzuobao1": "此计欠通，那刘备乃汉室宗亲，可以配得郡主！",
	"#olzuobao2": "内穿铠甲，外罩袍服，防而不备，备而不防。",
	"#ol_qiaogong:die": "国太相你不上，老朽也无能为力啊……",
};

export const characterTitle = {
	ol_qiaogong: "高风硕望",
};

export const rank = "bp";

export const rarity = "rare";
