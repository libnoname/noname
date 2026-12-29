import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	lvfan: {
		sex: "male",
		group: "wu",
		hp: 3,
		skills: ["diaodu", "diancai"],
	},
};

export const skill = {
	//吕范
	diaodu: {
		audio: 2,
		trigger: { player: ["phaseUseBegin", "logSkill"] },
		filter(event, player) {
			if (event.name === "logSkill" && event.skill !== "diancai") {
				return false;
			}
			return game.hasPlayer(target => {
				return get.distance(player, target) <= 1 && target.countGainableCards(player, "e");
			});
		},
		direct: true,
		async content(event, trigger, player) {
			const { bool, targets } = await player
				.chooseTarget(get.prompt2("diaodu"), (card, player, target) => {
					return get.distance(player, target) <= 1 && target.countGainableCards(player, "e");
				})
				.set("ai", target => {
					const player = get.event().player;
					return get.effect(target, { name: "shunshou_copy", position: "e" }, player, player);
				})
				.forResult();
			if (bool) {
				const aim = targets[0];
				player.logSkill("diaodu", aim);
				const { bool, cards } = await player.gainPlayerCard(aim, "e", true).forResult();
				if (bool && game.hasPlayer(target => target !== aim)) {
					const card = cards[0];
					const { bool, targets } = await player
						.chooseTarget(
							`调度：将${get.translation(card)}交给另一名角色`,
							(card, player, target) => {
								return target !== get.event().aim;
							},
							true
						)
						.set("ai", target => {
							const player = get.event().player;
							return get.attitude(player, target);
						})
						.set("aim", aim)
						.forResult();
					if (bool && get.owner(card) === player) {
						const target = targets[0];
						player.line(target, "green");
						if (target !== player) {
							await player.give([card], target);
						}
						if (get.owner(card) === target) {
							const { bool } = await target.chooseUseTarget(card).forResult();
							if (bool) {
								await player.draw();
							} else {
								await target.draw();
							}
						}
					}
				}
			}
		},
	},
	diancai: {
		audio: 2,
		inherit: "mbdiancai",
		filter(event, player) {
			if (_status.currentPhase === player) {
				return false;
			}
			const num = player
				.getHistory("lose", evt => {
					return evt.cards2 && evt.cards2.length && evt.getParent("phaseUse") === event;
				})
				.reduce((sum, evt) => {
					return sum + evt.cards2.length;
				}, 0);
			return num >= Math.min(5, player.getHp());
		},
	},
};

export const translate = {
	lvfan: "吕范",
	diaodu: "调度",
	diaodu_info: `出牌阶段开始时，或当你发动${get.poptip("diancai")}后，你可以获得一名距离不大于1的一名角色A装备区里的一张牌，然后你将此牌交给另一名角色B，然后B选择是否使用此牌，若B使用/不使用，则你/B摸一张牌。`,
	diancai: "典财",
	diancai_info: "其他角色的出牌阶段结束时，若你于此阶段失去了至少X张牌，则你可以将手牌摸至体力上限（X为你的体力值且X至多为5）。",
	"#diaodu1": "诸军兵器战具，皆由我调配！",
	"#diaodu2": "甲胄兵器，按我所说之法分发！",
	"#diancai1": "军资之用，不可擅作主张！",
	"#diancai2": "善用资财，乃为政上法！",
	"#lvfan:die": "闻主公欲授大司马之职，容臣不能……谢恩了……",
};

export const characterTitle = {
	lvfan: "忠笃亮直",
};

export const rank = "bp";

export const rarity = "epic";
