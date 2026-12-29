import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	zhangbu: {
		sex: "male",
		group: "wu",
		hp: 4,
		skills: ["mbchengxiong", "mbwangzhuang"],
	},
};

export const skill = {
	//张布
	mbchengxiong: {
		audio: 2,
		trigger: { player: "useCardToTargeted" },
		filter(event, player) {
			if (get.type2(event.card) !== "trick" || !event.isFirstTarget || event.targets.includes(player)) {
				return false;
			}
			const num = lib.skill.mbchengxiong.phaseUsed(event, player);
			return game.hasPlayer(current => current !== player && current.countCards("he") >= num);
		},
		phaseUsed(event, player) {
			let phase = null;
			for (let i of lib.phaseName) {
				if (event.getParent(i, true)) {
					phase = i;
					break;
				}
			}
			if (!phase) {
				return 0;
			}
			return player.getHistory("useCard", evt => evt.getParent(phase) == event.getParent(phase)).length;
		},
		async cost(event, trigger, player) {
			const num = lib.skill.mbchengxiong.phaseUsed(trigger, player);
			event.result = await player
				.chooseTarget(get.prompt2(event.skill), function (card, player, target) {
					const num = get.event().num;
					return target !== player && target.countCards("he") >= num;
				})
				.set("num", num)
				.set("color", get.color(trigger.card))
				.set("ai", function (target) {
					let player = get.player(),
						eff = get.effect(target, { name: "guohe_copy2" }, player, player);
					const color = get.event().color;
					if (target.getCards("e").some(card => get.color(card) == color)) {
						eff += get.damageEffect(target, player, player) / 2;
					}
					return eff;
				})
				.forResult();
		},
		async content(event, trigger, player) {
			const target = event.targets[0];
			const result = await player
				.discardPlayerCard("he", target, true)
				.set("ai", function (button) {
					let val = get.buttonValue(button);
					if (get.attitude(_status.event.player, get.owner(button.link)) > 0) {
						val *= -1;
					}
					if (get.position(button.link) == "e" && get.color(button.link) == get.event().color) {
						return (val *= 2);
					}
					return val;
				})
				.set("color", get.color(trigger.card))
				.forResult();
			if (result?.bool && get.color(result.links[0]) == get.color(trigger.card)) {
				await target.damage();
			}
		},
		locked: false,
		mod: {
			aiOrder(player, card, num) {
				if (get.type2(card) == "trick") {
					return num + 10;
				}
			},
		},
	},
	mbwangzhuang: {
		audio: 2,
		trigger: { global: "damageEnd" },
		filter(event, player) {
			if (event.card) {
				return false;
			}
			return [event.source, event.player].includes(player);
		},
		logTarget(event, player) {
			return _status.currentPhase || player;
		},
		async content(event, trigger, player) {
			await player.draw();
			if (_status.currentPhase) {
				_status.currentPhase.addTempSkill("fengyin");
			}
		},
	},
};

export const translate = {
	zhangbu: "张布",
	mbchengxiong: "惩凶",
	mbchengxiong_info: "你使用锦囊牌仅指定其他角色为目标后，可选择一名牌数不小于X的其他角色，弃置其一张牌（X为你此阶段使用的牌数）。若此牌颜色与你使用的锦囊牌相同，你对其造成1点伤害。",
	mbwangzhuang: "妄专",
	mbwangzhuang_info: "一名角色受到非牌造成的伤害后，若你是伤害来源或受伤角色，你可以摸一张牌，令当前回合角色本回合非锁定技失效。",
	"#mbchengxiong1": "天子殿前，岂容不洁之臣。",
	"#mbchengxiong2": "陛下有令，还不将其斩之。",
	"#mbwangzhuang1": "此事若入君耳，后果汝当自知。",
	"#mbwangzhuang2": "孙綝既诛，便是我一言之堂。",
	"#zhangbu:die": "悔不遵先帝遗命啊……",
};

export const characterTitle = {
	zhangbu: "主胜辅义",
};

export const characterIntro = {
	zhangbu: "张布（？-264年），三国时吴国将领。张布在孙休受封为琅琊王时，为左右将督。太平三年（258年），孙休即位后，张布由长水校尉迁辅义将军，封永康侯。不久，孙休听说孙綝阴谋反叛，于是暗中和张布商量计策，孙綝被杀后，左将军张布因功加封中军督。由于孙休对张布厚加恩宠，因此张布专擅朝廷大权，多行无礼之事。永安七年（264年），孙休去世，丞相濮阳兴、左将军张布推荐孙皓为帝。同年八月初三，孙皓即皇帝位，封张布为骠骑将军，加侍中。孙皓粗暴骄盈、暴虐治国，又好酒色，濮阳兴和张布暗地里感到后悔，有人将此事报告孙皓，濮阳兴和张布二人被诛。",
};

export const rank = "ap";

export const rarity = "epic";
