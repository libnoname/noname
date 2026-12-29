import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	yy_simayi: {
		sex: "male",
		group: "wei",
		hp: 4,
		skills: ["yyyanggu", "yyzuifu"],
		names: "司马|懿",
	},
};

export const skill = {
	//司马懿
	yyyanggu: {
		enable: "chooseToUse",
		filter(event, player) {
			return player.storage.yyyanggu && player.countCards("h");
		},
		filterCard: true,
		position: "h",
		viewAs: { name: "shengdong" },
		prompt: "将一张手牌当作【声东击西】使用",
		check(card) {
			return 7 - get.value(card);
		},
		onuse(result, player) {
			player.changeZhuanhuanji("yyyanggu");
		},
		mark: true,
		zhuanhuanji: true,
		marktext: "☯",
		intro: {
			content(storage) {
				if (storage) {
					return "你可以将一张手牌当作【声东击西】使用";
				}
				return "当你受到伤害后，你可以回复1点体力";
			},
		},
		group: "yyyanggu_effect",
		subSkill: {
			effect: {
				trigger: { player: "damageEnd" },
				filter(event, player) {
					return !player.storage.yyyanggu && player.isDamaged();
				},
				check(event, player) {
					return get.recoverEffect(player, player, player) > 0;
				},
				prompt: "回复1点体力",
				async content(event, trigger, player) {
					player.changeZhuanhuanji("yyyanggu");
					player.recover();
				},
			},
		},
	},
	yyzuifu: {
		trigger: { global: ["gainAfter", "loseAsyncAfter"] },
		filter(event, player, name, target) {
			if (!event.getg || _status.dying.length) {
				return false;
			}
			return target?.isIn();
		},
		getIndex(event, player) {
			if (!event.getg) {
				return false;
			}
			return game
				.filterPlayer(current => {
					const evt = event.getParent("phaseDraw");
					if (evt?.player == current) {
						return false;
					}
					return event.getg(current).length;
				})
				.sortBySeat();
		},
		usable: 1,
		logTarget: (event, player, name, target) => target,
		prompt2: (event, player, name, target) => "对" + get.translation(target) + "造成1点伤害",
		check: (event, player, name, target) => get.damageEffect(target, player, player) > 0,
		async content(event, trigger, player) {
			event.targets[0].damage();
		},
	},
};

export const translate = {
	yy_simayi: "燕幽司马懿",
	yy_simayi_prefix: "燕幽",
	yyyanggu: "佯固",
	yyyanggu_info: "转换技，阳：当你受到伤害后，你可以回复1点体力；阴：你可以将一张手牌当作【声东击西】使用。",
	yyzuifu: "罪缚",
	yyzuifu_info: "每回合限一次，一名角色于摸牌阶段外获得牌后，若场上没有角色处于濒死状态，则你可以对其造成1点伤害。",
};

export const dynamicTranslate = {
	yyyanggu(player) {
		const bool = player.storage.yyyanggu;
		let yang = "当你受到伤害后，你可以回复1点体力",
			yin = "你可以将一张手牌当作【声东击西】使用";
		if (bool) {
			yin = `<span class='bluetext'>${yin}</span>`;
		} else {
			yang = `<span class='firetext'>${yang}</span>`;
		}
		let start = "转换技，",
			end = "。";
		return `${start}阳：${yang}；阴：${yin}${end}`;
	},
};

export const characterTitle = {
	yy_simayi: "隐忍对阵",
};

export const rank = "bp";

export const rarity = "epic";
