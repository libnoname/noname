import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	drag_xusheng: {
		sex: "male",
		group: "wu",
		hp: 4,
		skills: ["dragpojun"],
	},
};

export const skill = {
	//龙大宝
	dragpojun: {
		audio: "repojun",
		trigger: {
			player: "useCardToPlayered",
		},
		filter(event, player) {
			return event.card.name === "sha" && event.target.hp > 0 && event.target.countCards("he") > 0;
		},
		preHidden: true,
		async cost(event, trigger, player) {
			const num = Math.min(trigger.target.hp, trigger.target.countCards("he"));
			event.result = await player
				.choosePlayerCard(trigger.target, "he", [1, num], get.prompt(event.skill, trigger.target), "allowChooseAll")
				.set("ai", button => {
					if (!_status.event.goon) {
						return 0;
					}
					const val = get.value(button.link);
					if (button.link === _status.event.target.getEquip(2)) {
						return 2 * (val + 3);
					}
					return val;
				})
				.set("goon", get.attitude(player, trigger.target) <= 0)
				.set("forceAuto", true)
				.setHiddenSkill(event.skill)
				.forResult();
			event.result.targets = [trigger.target];
		},
		async content(event, trigger, player) {
			const target = trigger.target;
			await player.viewCards(`${get.translation(target)}的“破军”牌`, event.cards);
			target.addSkill("repojun2");
			const next = target.addToExpansion("giveAuto", event.cards, target);
			next.gaintag.add("repojun2");
			await next;
			if (event.cards.some(card => get.type2(card) === "equip")) {
				const result = await player
					.chooseButton(["选择一张牌置入弃牌堆", event.cards.filter(card => get.type(card) === "equip")], true)
					.set("ai", button => get.value(button.link, _status.event.getTrigger().target))
					.forResult();
				if (result.bool) {
					await target.loseToDiscardpile(result.links);
				}
			}
			if (event.cards.some(card => get.type2(card) === "trick")) {
				await player.draw();
			}
		},
		ai: {
			unequip_ai: true,
			directHit_ai: true,
			skillTagFilter(player, tag, arg) {
				if (get.attitude(player, arg.target) > 0) {
					return false;
				}
				if (tag === "directHit_ai") {
					return arg.target.hp >= Math.max(1, arg.target.countCards("h") - 1);
				}
				if (arg && arg.name === "sha" && arg.target.getEquip(2)) {
					return true;
				}
				return false;
			},
		},
		group: "repojun3",
	},
};

export const translate = {
	drag_xusheng: "龙徐盛",
	drag_xusheng_prefix: "龙",
	dragpojun: "破军",
	dragpojun_info: "当你使用【杀】指定目标后，你可以观看其至多X张牌并将之移出游戏直到回合结束(X为其体力值）：若其中有装备牌，你弃置其中一张；若其中有锦囊牌，你摸一张牌。你使用的【杀】对手牌区与装备区内牌数皆不大于你的角色造成的伤害+1。",
};

export const characterTitle = {
	drag_xusheng: "破军杀敌",
};

export const rank = "s";

export const rarity = "legend";
