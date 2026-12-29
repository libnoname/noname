import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	re_xuzhu: {
		sex: "male",
		group: "wei",
		hp: 4,
		skills: ["new_reluoyi"],
	},
};

export const skill = {
	new_reluoyi: {
		audio: "reluoyi",
		trigger: {
			player: "phaseDrawBegin1",
		},
		forced: true,
		locked: false,
		filter(event, player) {
			return !event.numFixed;
		},
		async content(event, trigger, player) {
			const cards = get.cards(3, true);
			await player.showCards(cards, "裸衣", true);

			const cardsx = [];
			for (const c of cards) {
				const type = get.type(c);
				if (type == "basic" || c.name == "juedou" || (type == "equip" && get.subtype(c) == "equip1")) {
					cardsx.push(c);
				}
			}

			event.cards = cardsx;
			const prompt = "是否放弃摸牌" + (cardsx.length ? "，改为获得" + get.translation(cardsx) : "") + "？";
			const result = await player
				.chooseBool(prompt)
				.set("choice", cardsx.length >= trigger.num)
				.forResult();

			if (result.bool) {
				if (cardsx.length) {
					await player.gain(cardsx, "gain2");
				}
				player.addTempSkill("new_reluoyi_buff", { player: "phaseBeforeStart" });
				trigger.changeToZero();
			}
		},
		subSkill: { buff: { inherit: "reluoyi2", sourceSkill: "new_reluoyi" } },
	},
	reluoyi: {
		audio: 2,
		trigger: { player: "phaseDrawBegin1" },
		filter(event, player) {
			return !event.numFixed;
		},
		check(event, player) {
			if (player.countCards("h", "sha")) {
				return true;
			}
			return Math.random() < 0.5;
		},
		async content(event, trigger, player) {
			// step 0
			player.addTempSkill("reluoyi2", { player: "phaseBefore" });
			trigger.changeToZero();

			// step 1
			event.cards = get.cards(3);
			await player.showCards(event.cards, "裸衣");

			// step 2
			const cards = event.cards;
			for (let i = 0; i < cards.length; i++) {
				if (get.type(cards[i]) != "basic" && cards[i].name != "juedou" && (get.type(cards[i]) != "equip" || get.subtype(cards[i]) != "equip1")) {
					cards[i].discard();
					cards.splice(i--, 1);
				}
			}
			await player.gain(cards, "gain2");
		},
	},
	reluoyi2: {
		trigger: { source: "damageBegin1" },
		sourceSkill: "reluoyi",
		filter(event) {
			return event.card && (event.card.name == "sha" || event.card.name == "juedou") && event.notLink();
		},
		forced: true,
		charlotte: true,
		async content(event, trigger, player) {
			trigger.num++;
		},
		ai: {
			damageBonus: true,
			skillTagFilter(player, tag, arg) {
				if (tag === "damageBonus") {
					return arg && arg.card && (arg.card.name === "sha" || arg.card.name === "juedou");
				}
			},
		},
	},
};

export const translate = {
	re_xuzhu: "界许褚",
	re_xuzhu_prefix: "界",
	new_reluoyi: "裸衣",
	new_reluoyi_info: "摸牌阶段开始时，你亮出牌堆顶的三张牌。然后，你可以放弃摸牌。若如此做，你获得其中的基本牌、武器牌和【决斗】，且直到你的下回合开始，你使用的【杀】或【决斗】造成伤害时，此伤害+1。否则，你将这些牌置入弃牌堆。",
	reluoyi: "裸衣",
	reluoyi2: "裸衣",
	reluoyi_info: "你可以跳过摸牌阶段，然后亮出牌堆顶的三张牌，获得其中的基本牌、武器牌和【决斗】，若如此做，直到你的下回合开始，你为伤害来源的【杀】或【决斗】造成的伤害+1。",
	"#reluoyi1": "过来打一架，对，就是你！",
	"#reluoyi2": "废话少说，放马过来吧！",
	"#re_xuzhu:die": "丞相，末将尽力了……",
};

export const characterTitle = {
	re_xuzhu: "牟乡侯",
};

export const rank = "bm";

export const rarity = "junk";
