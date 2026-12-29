import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	hansong: {
		sex: "male",
		group: "qun",
		hp: 3,
		skills: ["dcyinbi", "dcshuaiyan"],
	},
};

export const skill = {
	//韩嵩
	dcyinbi: {
		audio: 2,
		mod: {
			targetInRange(card, player) {
				if (!game.hasPlayer(current => current != player && current.countCards("h") == player.countCards("h"))) {
					return true;
				}
			},
			cardUsable(card, player) {
				if (!game.hasPlayer(current => current != player && current.countCards("h") == player.countCards("h"))) {
					return Infinity;
				}
			},
			maxHandcardBase(player) {
				if (_status.dcyinbi) {
					return;
				}
				_status.dcyinbi = true;
				const num = Math.max(...game.filterPlayer().map(target => target.getHandcardLimit()));
				delete _status.dcyinbi;
				return num;
			},
		},
	},
	dcshuaiyan: {
		audio: 2,
		trigger: {
			global: ["phaseDrawEnd", "phaseDiscardEnd"],
		},
		filter(event, player) {
			const num = player.countCards("h");
			if (event.player == player) {
				return game.hasPlayer(current => {
					return current.countCards("h") == num;
				});
			}
			return event.player.countCards("h") == num;
		},
		async cost(event, trigger, player) {
			const num = player.countCards("h");
			if (trigger.player == player) {
				const count = game.countPlayer(current => {
					return current.countCards("h") == num;
				});
				event.result = await player.chooseBool(get.prompt(event.skill), `摸${get.cnNumber(count)}张牌`).forResult();
			} else {
				event.result = await player.chooseBool(get.prompt(event.skill, trigger.player), "弃置其一张牌或摸一张牌").forResult();
				event.result.targets = [trigger.player];
			}
		},
		async content(event, trigger, player) {
			if (trigger.player == player) {
				const num = player.countCards("h");
				const count = game.countPlayer(current => {
					return current.countCards("h") == num;
				});
				await player.draw(count);
				return;
			}
			const target = event.targets[0],
				goon = target.countDiscardableCards(player, "he");
			let result;
			if (goon) {
				result = await player
					.discardPlayerCard(target, "he", "弃置其一张牌，否则摸一张牌")
					.set("ai", button => {
						const { player, target } = get.event();
						if (get.effect(target, { name: "guohe_copy2" }, player, player) > 0) {
							return get.buttonValue(button);
						}
						return 0;
					})
					.set("target", target)
					.forResult();
			} else {
				result = { bool: false };
			}
			if (!result?.bool) {
				await player.draw();
			}
		},
	},
};

export const translate = {
	hansong: "韩嵩",
	dcyinbi: "隐避",
	dcyinbi_info: "锁定技。①你的手牌上限与场上手牌上限最多的角色相同。②若没有其他角色的手牌数与你相等，则你使用牌无距离和次数限制。",
	dcshuaiyan: "率言",
	dcshuaiyan_info: "①其他角色的摸牌阶段或弃牌阶段结束时，若手牌数与你相等，你可以弃置其一张牌或摸一张牌。②你的摸牌阶段或弃牌阶段结束时，可以摸X张牌（X为手牌数与你相同的角色数）。",
	"#dcyinbi1": "凤不栖枯木，君子不居危墙。",
	"#dcyinbi2": "君不见，多少江鲫作了俎上脍。",
	"#dcshuaiyan1": "将军拥众十万，安能坐观豪杰并争？",
	"#dcshuaiyan2": "我为将军计，不若举州以附曹公。",
	"#hansong:die": "刘景升外宽内忌，非明主。",
};

export const characterTitle = {
	hansong: "楚国之望",
};

export const characterIntro = {
	hansong: "韩嵩（生卒年不详），字德高，南阳人。少好学，贫不改操。不应三公辟命，与同好数人隐居郦西山中。后担任刘表手下的别驾，转为从事中郎。出使许都，被拜为侍中，迁零陵太守。建安十三年（208年），韩嵩与蒯越、傅巽劝刘琮降曹。曹操平定荆州后，拜韩嵩为大鸿胪。",
};

export const rank = "bp";

export const rarity = "epic";
