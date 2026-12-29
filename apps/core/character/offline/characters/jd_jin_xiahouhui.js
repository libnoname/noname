import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	jd_jin_xiahouhui: {
		sex: "female",
		group: "jin",
		hp: 3,
		skills: ["jdbaoqie", "jyishi", "shiduo"],
		hasHiddenSkill: true,
		dieAudios: ["jin_xiahouhui"],
		names: "夏侯|徽",
	},
};

export const skill = {
	//九鼎-夏侯徽
	jdbaoqie: {
		audio: "baoqie",
		trigger: { player: "showCharacterAfter" },
		forced: true,
		hiddenSkill: true,
		filter(event, player) {
			return event.toShow?.some(i => get.character(i).skills?.includes("jdbaoqie"));
		},
		async content(event, trigger, player) {
			const card = get.cardPile(card => get.subtype(card, false) === "equip2" && !get.cardtag(card, "gifts"));
			if (!card) {
				return;
			}
			await player.gain({
				cards: [card],
				animate: "gain2",
			});
			if (get.subtype(card) === "equip2" && player.hasCards("h", cardx => card === cardx)) {
				const next = player.chooseUseTarget({ card });
				next.nopopup = true;
				await next;
			}
		},
	},
};

export const translate = {
	jd_jin_xiahouhui: "九鼎夏侯徽",
	jd_jin_xiahouhui_prefix: "九鼎",
	jdbaoqie: "宝箧",
	jdbaoqie_info: "隐匿技，锁定技。你登场后，从牌堆或弃牌堆中获得一张不为赠物的防具牌，然后你可以使用此牌。",
};

export const characterTitle = {
	jd_jin_xiahouhui: "熠熠珠玉",
};

export const rank = "bm";

export const rarity = "rare";
