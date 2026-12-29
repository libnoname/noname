import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	liwan: {
		sex: "female",
		group: "wei",
		hp: 3,
		skills: ["liandui", "biejun"],
	},
};

export const skill = {
	//李婉
	liandui: {
		audio: 2,
		trigger: { global: "useCard" },
		filter(event, player) {
			const history = game.getAllGlobalHistory("useCard");
			const index = history.indexOf(event);
			if (index <= 0) {
				return false;
			}
			const previous = history[index - 1].player;
			if (event.player == player && previous != player && previous.isIn()) {
				return true;
			}
			if (event.player != player && previous == player) {
				return true;
			}
			return false;
		},
		async cost(event, trigger, player) {
			if (!trigger.player) {
				return;
			}
			const history = game.getAllGlobalHistory("useCard");
			const index = history.indexOf(trigger);
			const previous = history[index - 1].player;
			const result = await trigger.player
				.chooseBool("是否对" + get.translation(previous) + "发动【联对】？", "令" + get.translation(previous) + "摸两张牌")
				.set("ai", () => _status.event.bool)
				.set("bool", get.effect(previous, { name: "draw" }, trigger.player, trigger.player) > 0)
				.forResult();
			if (result.bool) {
				event.result = { bool: true, cost_data: previous };
			}
		},
		async content(event, trigger, player) {
			const { cost_data: previous } = event;
			previous.draw(2);
		},
	},
	biejun: {
		audio: 2,
		global: "biejun_give",
		trigger: { player: "damageBegin4" },
		filter(event, player) {
			return (
				!player.hasSkill("biejun_used") &&
				player.countCards("h", card => {
					return card.hasGaintag("biejun");
				}) == 0
			);
		},
		prompt2: "翻面并防止此伤害",
		check(event, player) {
			return player.isTurnedOver() || event.num >= player.hp || get.distance(_status.currentPhase, player, "absolute") >= 3;
		},
		async content(event, trigger, player) {
			player.addTempSkill("biejun_used");
			player.turnOver();
			trigger.cancel();
		},
		ai: {
			effect: {
				target(card, player, target) {
					if (player.hasSkillTag("jueqing", false, target)) {
						return [1, -2];
					}
					if (get.tag(card, "damage")) {
						if (lib.skill.biejun.filter(null, target) && target.isTurnedOver()) {
							return [0, 1];
						}
					}
				},
			},
		},
		subSkill: {
			used: { charlotte: true },
			give: {
				audio: 2,
				enable: "phaseUse",
				usable: 1,
				filter(event, player) {
					if (!player.countCards("h")) {
						return false;
					}
					var targets = game.filterPlayer(function (current) {
						return current != player && current.hasSkill("biejun");
					});
					if (!targets.length) {
						return false;
					}
					return true;
				},
				selectCard: 1,
				filterCard: true,
				chessForceAll: true,
				filterTarget(card, player, target) {
					return target.hasSkill("biejun");
				},
				selectTarget() {
					var player = _status.event.player;
					var targets = game.filterPlayer(function (current) {
						return current != player && current.hasSkill("biejun");
					});
					return targets.length > 1 ? 1 : -1;
				},
				complexSelect: true,
				prompt() {
					var player = _status.event.player;
					var targets = game.filterPlayer(function (current) {
						return current != player && current.hasSkill("biejun");
					});
					return "将一张手牌交给" + get.translation(targets) + (targets.length > 1 ? "中的一人" : "");
				},
				position: "h",
				discard: false,
				lose: false,
				delay: false,
				check(card) {
					const player = _status.event.player;
					if (game.hasPlayer(current => lib.skill.biejun_give.filterTarget(null, player, current) && get.attitude(player, current) > 0)) {
						return 5 - get.value(card);
					}
					return -get.value(card);
				},
				async content(event, trigger, player) {
					game.trySkillAudio("biejun", event.target);
					player.give(event.cards, event.target).gaintag.add("biejun");
					event.target.addTempSkill("biejun_tag");
				},
				ai: {
					order: 2,
					result: { target: 1 },
				},
			},
			tag: {
				charlotte: true,
				forced: true,
				onremove(player) {
					player.removeGaintag("biejun");
				},
			},
		},
	},
};

export const translate = {
	liwan: "李婉",
	liandui: "联对",
	liandui_info: "①当你使用牌时，若本局游戏内上一张被使用的牌的使用者不为你，你可以令其摸两张牌。②其他角色使用牌时，若本局游戏内上一张被使用的牌的使用者为你，其可以令你摸两张牌。",
	biejun: "别君",
	biejun_info: "①其他角色的出牌阶段限一次。其可以将一张手牌交给你。②每回合限一次。当你受到伤害时，若你手牌中没有本回合因〖别君①〗得到的牌，你可以翻面并防止此伤害。",
	"#liandui1": "以句相联，抒离散之苦。",
	"#liandui2": "以诗相对，颂哀怨之情。",
	"#biejun1": "彼岸荼蘼远，落寞北风凉。",
	"#biejun2": "此去经年，不知何时能归？",
	"#liwan:die": "生不能同寝，死亦难同穴……",
};

export const characterTitle = {
	liwan: "遐雁归迩",
};

export const characterIntro = {
	liwan: "李婉（生卒年不详），字淑文，里居不详，贾充之妻，魏晋时期才女，约景元年间（260年前后）在世。著有《典戒》。《隋书·经籍志》载李婉有文集一卷，今失传。",
};

export const rank = "bp";

export const rarity = "rare";
