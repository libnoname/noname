import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	pe_jun_caocao: {
		sex: "male",
		group: "wei",
		hp: 4,
		isZhugong: true,
		skills: ["jun_xiongtu", "hujia"],
		dieAudios: ["sb_caocao"],
	},
};

export const skill = {
	//君曹操
	jun_xiongtu: {
		audio: "sbjianxiong",
		trigger: { player: "changeHpAfter" },
		filter(event, player) {
			return event.changedHp !== 0;
		},
		frequent: true,
		async content(event, trigger, player) {
			const list = [];
			for (const position of ["c", "d", "ej"]) {
				const card = get.cardPile(card => get.is.damageCard(card) && position.includes(get.position(card, true)), "field", "random");
				if (card) {
					if (position === "ej") {
						const owner = get.owner(card);
						if (owner) {
							player.line(owner, "green");
							owner.$give(card, player, false);
							await game.delayx();
						}
					}
					list.push(card);
				}
			}
			const cards = Array.from(ui.ordering.childNodes)
				.slice(0)
				.filter(card => card && get.tag(card, "damage") && get.position(card, true) === "o");
			if (cards.length) {
				list.push(cards.randomGet());
			}
			if (list.length) {
				await player.gain(list, "gain2");
			}
		},
	},
};

export const translate = {
	pe_jun_caocao: "君曹操",
	pe_jun_caocao_prefix: "君",
	jun_xiongtu: "雄图",
	jun_xiongtu_info: "你的体力值变化后，你可以从场上、牌堆、弃牌堆、处理区各获得一张伤害牌。",
};

export const characterTitle = {
	pe_jun_caocao: "逐鹿天下",
};

export const rank = "a";

export const rarity = "epic";
