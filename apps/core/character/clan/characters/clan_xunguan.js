import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	clan_xunguan: {
		sex: "female",
		group: "qun",
		hp: 4,
		skills: ["clandunji", "clanyunying", "clandaojie"],
		groupBorder: "jin",
		clans: ["颍川荀氏"],
	},
};

export const skill = {
	//族荀灌
	clandunji: {
		audio: 2,
		trigger: { player: "useCardAfter" },
		filter(event, player) {
			if (!event.cards?.someInD("od") || !game.hasPlayer(target => target.countCards("h"))) return false;
			return player.getHistory("useCard", evt => get.color(evt.card) === "black").indexOf(event) === 0;
		},
		forced: true,
		async content(event, trigger, player) {
			const cards = trigger.cards.filterInD("od");
			const result = await player
				.chooseTarget(`追迹：令一名角色用一张手牌交换${get.translation(cards)}`, true, (card, player, target) => {
					return target.countCards("h") > 0;
				})
				.set("ai", target => {
					const { player, cards } = get.event();
					return get.attitude(player, target) * cards.reduce((sum, card) => sum + get.value(card, target), 0);
				})
				.set("cards", cards)
				.forResult();
			if (!result?.bool || !result.targets?.length) return;
			const target = result.targets[0];
			player.storage[event.name] = target;
			player.addTip(event.name, [event.name, target].map(get.translation).join(" "));
			player.markSkill(event.name);
			player.line(target, "green");
			const result2 = await target
				.chooseCard("h", true, `追迹：用一张手牌交换${get.translation(cards)}`)
				.set("ai", card => 6 - get.value(card))
				.forResult();
			if (result2?.bool && result2.cards?.length) {
				await target.loseToDiscardpile(result2.cards);
				await target.gain(cards, "gain2");
			}
		},
		onremove(player, skill) {
			player.removeTip(skill);
			delete player.storage[skill];
		},
		intro: { content: "players" },
	},
	clanyunying: {
		audio: 2,
		trigger: { global: "phaseJieshuBegin" },
		filter(event, player) {
			const target = player.storage.clandunji;
			return get.itemtype(target) === "player" && (game.hasGlobalHistory("changeHp", evt => evt.player === target && evt.changedHp < 0) || target.hasHistory("lose", evt => evt.hs?.length > 0));
		},
		forced: true,
		async content(event, trigger, player) {
			const target = player.storage.clandunji;
			if (game.hasGlobalHistory("changeHp", evt => evt.player === target && evt.changedHp < 0)) {
				const cards = player.getCards("h", card => get.color(card, player) === "black");
				if (cards.length > 0 && cards.every(card => game.checkMod(card, player, "unchanged", "cardEnabled2", player))) {
					const sha = get.autoViewAs({ name: "sha", isCard: true, storage: { clanyunying: true } }, cards);
					if (player.hasUseTarget(sha, false)) await player.chooseUseTarget("云影：将所有黑色手牌当无距离限制的【杀】使用", sha, cards, true, false, "nodistance").set("cards", cards);
				}
			}
			if (target.hasHistory("lose", evt => evt.hs?.length > 0)) {
				const cards = [];
				game.getGlobalHistory("cardMove", evt => {
					if (evt.name === "cardsDiscard" || (evt.name === "lose" && evt.position === ui.discardPile)) {
						cards.addArray((evt.cards || []).filter(card => get.position(card, true) === "d"));
					}
				});
				await player.drawTo(Math.min(5, cards.filter(card => get.color(card, false) === "black").length));
			}
		},
	},
};

export const translate = {
	clan_xunguan_prefix: "族",
	clan_xunguan: "族荀灌",
	clandunji: "遁迹",
	clandunji_info: "锁定技，当你每回合首次使用黑色牌后，你令一名角色用一张手牌交换此牌。",
	clanyunying: "云影",
	clanyunying_info: `锁定技，每个结束阶段，上次${get.poptip("clandunji")}目标角色每满足一项，你便执行一项：1.本回合扣减过体力，你将所有黑色手牌当无距离限制的【杀】使用；2.本回合失去过手牌，你将手牌摸至X张（X为本回合进入弃牌堆的黑色牌数且至多为5）。`,
	"#clandunji1": "收敛身形，隐迹鲁阳。",
	"#clandunji2": "家严手迹，望君台鉴。",
	"#clanyunying1": "晓角吟风，一叶坠露。",
	"#clanyunying2": "鬓动云影，搅乱天星。",
	"#clan_xunguan:die": "襄城在前五十里，望诸君勉力……",
	"#clandaojie_clan_xunguan1": "有高蹈之志，方能步高蹈之途。",
	"#clandaojie_clan_xunguan2": "身虽稚幼，亦能称节方手。",
};

export const characterTitle = {
	//clan_lutan: "",
	clan_xunguan: "如鹘翩然",
};

export const rank = "c";

export const rarity = "rare";
