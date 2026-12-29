import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	key_tsumugi: {
		sex: "female",
		group: "key",
		hp: 3,
		skills: ["tsumugi_mugyu", "tsumugi_huilang"],
		names: "文德斯|紬",
	},
};

export const skill = {
	//紬文德斯
	tsumugi_mugyu: {
		audio: 5,
		trigger: { target: "useCardToTargeted" },
		frequent: true,
		filter(event, player) {
			return player.countCards("h") < player.maxHp;
		},
		async content(event, trigger, player) {
			await player.draw();
		},
	},
	tsumugi_huilang: {
		trigger: { player: "phaseEnd" },
		charlotte: true,
		line: { color: [253, 198, 116] },
		filter(event, player) {
			return player.countCards("he") > 0;
		},
		async cost(event, trigger, player) {
			event.result = await player
				.chooseCard("he", [1, player.countCards("he")], get.prompt2(event.skill), "allowChooseAll")
				.set("ai", card => {
					if (get.position(card) != "h") {
						return -1;
					}
					if (!["shan", "wuxie", "caochuan"].includes(get.name(card))) {
						return 9;
					}
					return 5 - get.value(card);
				})
				.forResult();
		},
		async content(event, trigger, player) {
			const cards = event.cards;
			player.addSkill("tsumugi_huilang2");
			player.addToExpansion("giveAuto", cards, player).gaintag.add("tsumugi_huilang2");
		},
	},
	tsumugi_huilang2: {
		charlotte: true,
		marktext: "隐",
		intro: { content: "隐藏于回廊之牌", markcount: "expansion" },
		onremove(player, skill) {
			let cards = player.getExpansions(skill);
			if (cards.length) {
				player.loseToDiscardpile(cards);
			}
		},
		trigger: { player: "phaseBegin" },
		forced: true,
		filter(event, player) {
			return player.getExpansions("tsumugi_huilang2").length > 0;
		},
		async content(event, trigger, player) {
			const cards = player.getExpansions("tsumugi_huilang2");
			const num = cards.length;
			await player.gain(cards, "draw");
			const result = await player
				.chooseTarget([1, num], "是否令至多" + get.cnNumber(num) + "名角色各摸一张牌？")
				.set("ai", target => get.attitude(_status.event.player, target))
				.forResult();
			if (result.bool) {
				const targets = result.targets;
				player.line(targets, lib.skill.tsumugi_huilang.line);
				targets.sortBySeat();
				game.asyncDraw(targets);
			}
			await game.delayx();
		},
	},
};

export const translate = {
	key_tsumugi: "紬文德斯",
	tsumugi_mugyu: "姆啾",
	tsumugi_mugyu_info: "当你成为牌的目标后，若你的手牌数小于体力上限，则你可以摸一张牌。",
	tsumugi_huilang: "回廊",
	tsumugi_huilang2: "回廊",
	tsumugi_huilang_info: "异能技，回合结束时，你可以将任意张牌扣置于武将牌下（均称为「隐」）。回合开始时，你获得所有「隐」，然后可令等量的角色各摸一张牌。",
	tsumugi_huilang_append: `<span style="font-family:yuanli">异能技：带有Charlotte标签，带有该标签的技能不受【技能失效】效果以及【技能失去】效果的影响</span>`,
};

export const rank = "a";

export const rarity = "epic";
