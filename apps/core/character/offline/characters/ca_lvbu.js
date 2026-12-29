import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	ca_lvbu: {
		sex: "male",
		group: "qun",
		hp: 5,
		skills: ["wushuang", "caliyu"],
	},
};

export const skill = {
	//长安吕布
	caliyu: {
		audio: "liyu",
		enable: "phaseUse",
		usable: 2,
		filter(event, player) {
			return game.hasPlayer(current => current !== player && current.countGainableCards(player, "he"));
		},
		filterTarget(card, player, target) {
			return target !== player && target.countGainableCards(player, "he");
		},
		async content(event, trigger, player) {
			const target = event.target;
			await player.gainPlayerCard(target);
			player.addTempSkill("caliyu_damage");
			player.addMark("caliyu_damage", 1, false);
			const card = new lib.element.VCard({ name: "juedou", isCard: true });
			if (target.canUse(card, player)) {
				await target.useCard(card, player, "noai");
			}
		},
		ai: {
			order: 8,
			result: {
				target(player, target) {
					return get.effect(target, { name: "shunshou_copy2" }, player, target);
				},
				player(player, target) {
					return get.effect(player, { name: "juedou" }, target, player) / 2;
				},
			},
		},
		subSkill: {
			damage: {
				trigger: {
					source: "damageBegin1",
				},
				filter(event, player) {
					return player.countMark("caliyu_damage") && event.card && ["sha", "juedou"].includes(event.card.name);
				},
				intro: {
					content: "使用【杀】和【决斗】造成的伤害+$",
				},
				audio: "caliyu",
				onremove: true,
				forced: true,
				async content(event, trigger, player) {
					trigger.num += player.countMark(event.name);
				},
			},
		},
	},
};

export const translate = {
	ca_lvbu: "长安吕布",
	ca_lvbu_prefix: "长安",
	caliyu: "利驭",
	caliyu_info: "出牌阶段限两次，你可以获得一名其他角色的一张牌，令你本回合使用【杀】或【决斗】造成的伤害+1，且其视为对你使用一张【决斗】。",
};

export const characterTitle = {
	ca_lvbu: "傲睨万物",
};

export const rank = "am";

export const rarity = "rare";
