import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	ty_wuban: {
		sex: "male",
		group: "shu",
		hp: 4,
		skills: ["tyyoujun", "tyjicheng"],
		clans: ["陈留吴氏"],
		img: "image/character/wuban.jpg",
	},
};

export const skill = {
	//吴班
	tyyoujun: {
		audio: "dcyouzhan",
		enable: "phaseUse",
		usable: 1,
		filterTarget(card, player, target) {
			return target.countGainableCards(player, "he") && target !== player;
		},
		async content(event, trigger, player) {
			const target = event.target;
			await player.gainPlayerCard(target, "he", true);
			const result = await target
				.chooseBool(`是否令你所有手牌视为杀，然后视为对${get.translation(player)}使用决斗？`)
				.set("choice", get.effect(player, { name: "juedou" }, target, target) > 0)
				.forResult();
			if (result.bool) {
				target.addTempSkill("tyyoujun_sha");
				const card = { name: "juedou", isCard: true };
				if (target.canUse(card, player)) {
					await target.useCard(card, player);
				}
			}
		},
		subSkill: {
			sha: {
				charlotte: true,
				mod: {
					cardname(card) {
						return "sha";
					},
				},
			},
		},
		ai: {
			order: 5,
			result: {
				target(player, target) {
					if (player.hp === 1) {
						return 0;
					}
					return get.effect(target, { name: "shunshou_copy2" }, player, target);
				},
			},
		},
	},
	tyjicheng: {
		skillAnimation: true,
		animationColor: "fire",
		limited: true,
		trigger: {
			player: "damageEnd",
		},
		filter(event, player) {
			if (player.hp > 2) {
				return false;
			}
			return event.card && get.type(event.card) === "trick";
		},
		async content(event, trigger, player) {
			player.awakenSkill(event.name);
			await player.chooseDrawRecover(2, true);
		},
	},
};

export const translate = {
	ty_wuban: "桃吴班",
	ty_wuban_prefix: "桃",
	tyyoujun: "诱军",
	tyyoujun_info: "出牌阶段限一次，你可以获得一名其他角色的一张牌。若如此做，其可以令其本回合所有手牌视为【杀】并视为对你使用一张【决斗】。",
	tyjicheng: "计成",
	tyjicheng_info: "限定技，当你受到普通锦囊牌的伤害后，若你的体力值不大于2，你可以选择回复1点体力或摸两张牌。",
};

export const characterTitle = {
	ty_wuban: "奉命诱贼",
};

export const rank = "bm";

export const rarity = "rare";
