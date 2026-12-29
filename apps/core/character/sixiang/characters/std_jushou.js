import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	std_jushou: {
		sex: "male",
		group: "qun",
		hp: 3,
		skills: ["stdjianying", "stdshibei"],
	},
};

export const skill = {
	//沮授
	stdjianying: {
		audio: "jianying",
		trigger: { player: "phaseUseBegin" },
		filter(event, player) {
			return player.canMoveCard();
		},
		check(event, player) {
			return player.canMoveCard(true);
		},
		async content(event, trigger, player) {
			const result = await player.moveCard(true).forResult();
			if (result?.card) {
				const { card } = result;
				player.addTempSkill(`${event.name}_draw`, "phaseChange");
				player.markAuto(`${event.name}_draw`, card);
			}
		},
		subSkill: {
			draw: {
				charlotte: true,
				audio: "jianying",
				forced: true,
				trigger: {
					player: "useCard",
				},
				onremove: true,
				filter(event, player) {
					const storage = player.getStorage("stdjianying_draw");
					const check = card => get.suit(card) == get.suit(event.card) || get.number(card) == get.number(event.card);
					return storage.some(i => check(i)) && player.getHistory("useCard", evt => check(evt.card) && evt.getParent("phaseUse") == event.getParent("phaseUse")).indexOf(event) == 0;
				},
				async content(event, trigger, player) {
					await player.draw();
				},
				intro: {
					content: "cards",
				},
			},
		},
	},
	stdshibei: {
		audio: "shibei",
		forced: true,
		locked: false,
		limited: true,
		skillAnimation: true,
		animationColor: "metal",
		trigger: { player: "damageEnd" },
		async content(event, trigger, player) {
			player.awakenSkill(event.name);
			await player.recover();
		},
	},
};

export const translate = {
	std_jushou: "标沮授",
	std_jushou_prefix: "标",
	stdjianying: "渐营",
	stdshibei: "矢北",
	stdjianying_info: "出牌阶段开始时，你可以移动场上一张牌，然后你于此阶段首次使用与此牌花色或点数相同的牌时，你摸一张牌。",
	stdshibei_info: "限定技，当你受到伤害后，你回复1点体力。",
};

export const characterTitle = {
	std_jushou: "徐图渐营",
};

export const rank = "bm";

export const rarity = "rare";
