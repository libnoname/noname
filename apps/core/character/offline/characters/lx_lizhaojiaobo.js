import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	lx_lizhaojiaobo: {
		sex: "male",
		group: "wei",
		hp: 4,
		skills: ["lxzuoyou", "lxshishou"],
		names: "李|昭-焦|伯",
		dieAudios: ["lizhaojiaobo"],
	},
};

export const skill = {
	//李昭焦伯
	lxzuoyou: {
		audio: "mbzuoyou",
		enable: "phaseUse",
		usable: 1,
		zhuanhuanji: true,
		marktext: "☯",
		mark: true,
		intro: {
			content(storage, player) {
				if (!storage) {
					return `转换技，出牌阶段限一次，你可受到1点无来源伤害，令一名角色获得1点护甲。`;
				}
				return `转换技，出牌阶段限一次，你可失去1点护甲，对一名角色造成1点伤害。`;
			},
		},
		filter(event, player) {
			const storage = player.storage.lxzuoyou;
			return !storage || player.hujia > 0;
		},
		filterTarget(card, player, target) {
			const storage = player.storage.lxzuoyou;
			return storage || target.hujia < 5;
		},
		prompt(event, player) {
			const storage = player.storage.lxzuoyou;
			return get.info("lxzuoyou").intro.content(storage, player);
		},
		async content(event, trigger, player) {
			const target = event.target,
				storage = player.storage.lxzuoyou;
			player.changeZhuanhuanji(event.name);
			if (!storage) {
				await player.damage({ num: 1, nosource: true });
				await target.changeHujia(1, null, true);
			} else {
				await player.changeHujia(-1);
				await target.damage({ num: 1, source: player });
			}
		},
		ai: {
			order: 1,
			result: {
				player(player, target) {
					const storage = player.storage.lxzuoyou;
					if (!storage && player.hp <= 1) {
						return -1;
					}
					return 1;
				},
				target(player, target) {
					const storage = player.storage.lxzuoyou;
					if (!storage) {
						if (target == player && player.hujia < 1) {
							return 6;
						}
						if (target.hp === 1) {
							return 5;
						}
						return 2;
					} else {
						return get.sgnAttitude(player, target) * get.damageEffect(target, player, player);
					}
				},
			},
		},
	},
	lxshishou: {
		audio: "mbshishou",
		trigger: { global: "phaseJieshuBegin" },
		filter(event, player) {
			return player.hasHistory("damage") || player.hasHistory("sourceDamage");
		},
		async cost(event, trigger, player) {
			event.result = await player
				.chooseTarget({
					prompt: get.prompt2(event.skill),
					filterTarget(card, player, target) {
						return player.group == target.group && target.hujia < 5;
					},
					ai(target) {
						return get.attitude(get.player(), target);
					},
				})
				.forResult();
		},
		async content(event, trigger, player) {
			const target = event.targets[0];
			await target.changeHujia(1, null, true);
		},
	},
};

export const translate = {
	lx_lizhaojiaobo: "PE李昭焦伯",
	lx_lizhaojiaobo_prefix: "PE",
	lxzuoyou: "佐佑",
	lxzuoyou_info: "转换技，出牌阶段限一次，①你可受到1点无来源伤害，令一名角色获得1点护甲；②你可失去1点护甲，对一名角色造成1点伤害。",
	lxshishou: "侍守",
	lxshishou_info: "一名角色的结束阶段，若你于此回合造成或受到过伤害，你可以令一名与你势力相同的角色获得1点护甲。",
};

export const dynamicTranslate = {
	lxzuoyou(player, skill) {
		const storage = player.storage[skill];
		let yang = "你可受到1点无来源伤害，令一名角色获得1点护甲",
			yin = "你可失去1点护甲，对一名角色造成1点伤害";
		if (storage) {
			yin = `<span class="bluetext">${yin}</span>`;
		} else {
			yang = `<span class="firetext">${yang}</span>`;
		}
		const start = "转换技，出牌阶段限一次，";
		return `${start}阳：${yang}；阴：${yin}。`;
	},
};

export const characterTitle = {
	lx_lizhaojiaobo: "竭诚尽节",
};

export const rank = "bp";

export const rarity = "rare";
