import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	chengui: {
		sex: "male",
		group: "qun",
		hp: 3,
		skills: ["dcyingtu", "dccongshi"],
	},
};

export const skill = {
	//陈珪
	dcyingtu: {
		audio: 2,
		trigger: {
			global: ["gainAfter", "loseAsyncAfter"],
		},
		usable: 1,
		getIndex(event, player) {
			var targets = [];
			if (lib.skill.dcyingtu.filterx(event, player, player.getNext())) {
				targets.add(player.getNext());
			}
			if (lib.skill.dcyingtu.filterx(event, player, player.getPrevious())) {
				targets.add(player.getPrevious());
			}
			return targets.sortBySeat(_status.currentPhase);
		},
		filterx(event, player, target) {
			var evt = event.getParent("phaseDraw");
			if (evt && target == evt.player) {
				return false;
			}
			return (
				event.getg(target).length > 0 &&
				target.hasCard(function (card) {
					return lib.filter.canBeGained(card, target, player);
				}, "he")
			);
		},
		logTarget(event, player, triggername, target) {
			return target;
		},
		check(event, player, triggername, source) {
			var target = source == player.getNext() ? player.getPrevious() : player.getNext();
			return Math.min(0, get.attitude(player, target)) >= get.attitude(player, source);
		},
		prompt2: "获得该角色的一张牌，然后将一张牌交给该角色的对位角色。若你给出的是装备牌，则其使用其得到的牌。",
		async content(event, trigger, player) {
			let result;
			const target0 = event.targets[0];
			event.target = target0;
			const side = target0 == player.getPrevious() ? "getNext" : "getPrevious";
			event.side = side;
			await player.gainPlayerCard(target0, true, "he");

			const he = player.getCards("he");
			if (!he.length) {
				return;
			}

			const target = player[side]();
			event.target = target;
			if (he.length == 1) {
				result = { bool: true, cards: he };
			} else {
				result = await player.chooseCard("he", true, "交给" + get.translation(target) + "一张牌").forResult();
			}
			if (!result.bool) {
				return;
			}

			const card = result.cards[0];
			event.card = card;
			player.line(target);
			await player.give(card, target);

			if (target.getCards("h").includes(card) && get.type(card, null, target) == "equip" && target.canUse(card, target)) {
				await target.chooseUseTarget(card, true, "nopopup");
			}
		},
	},
	dccongshi: {
		audio: 2,
		trigger: { global: "useCardAfter" },
		forced: true,
		filter(event, player) {
			return get.type(event.card, null, false) == "equip" && event.player.isMaxEquip();
		},
		async content(event, trigger, player) {
			player.draw();
		},
	},
};

export const translate = {
	chengui: "陈珪",
	dcyingtu: "营图",
	dcyingtu_info: "每回合限一次。当你的上家/下家于摸牌阶段外得到牌后，你可以获得其一张牌，然后将一张牌交给你的下家/上家。若你给出的牌为装备牌，则其使用之。",
	dccongshi: "从势",
	dccongshi_info: "锁定技，一名角色使用的装备牌结算结束后，若其装备区内的牌数为全场最多，则你摸一张牌。",
	"#dcyingtu1": "不过略施小计，聊戏莽夫耳。",
	"#dcyingtu2": "栖虎狼之侧，安能不图存身？",
	"#dccongshi1": "阁下奉天子以令诸侯，珪自当相从。",
	"#dccongshi2": "将军率六师以伐不臣，珪何敢相抗？",
	"#chengui:die": "终日戏虎，竟为虎所噬……",
};

export const characterTitle = {
	chengui: "弄虎如婴",
};

export const characterIntro = {
	chengui: "陈珪（生卒年不详），一作圭，字汉瑜。徐州下邳（治今江苏睢宁西北）人，广汉太守陈亹之孙，太尉陈球之侄，吴郡太守陈瑀（一作陈璃）、汝阴太守陈琮的从兄，陈登、陈应之父。官至沛相。",
};

export const rank = "a";

export const rarity = "legend";
