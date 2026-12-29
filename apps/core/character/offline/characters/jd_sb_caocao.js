import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	jd_sb_caocao: {
		sex: "male",
		group: "wei",
		hp: 4,
		skills: ["jdjianxiong", "sbqingzheng", "sbhujia"],
		isZhugong: true,
		dieAudios: ["sb_caocao"],
	},
};

export const skill = {
	//九鼎-曹操
	jdjianxiong: {
		audio: "sbjianxiong",
		inherit: "sbjianxiong",
		filter(event, player) {
			return (get.itemtype(event.cards) === "cards" && event.cards.some(i => get.position(i, true) === "o")) || 2 - player.countMark("sbjianxiong") > 0;
		},
		prompt2(event, player) {
			const gain = get.itemtype(event.cards) === "cards" && event.cards.some(i => get.position(i, true) === "o");
			const draw = 2 - player.countMark("sbjianxiong");
			let str = "";
			if (gain) {
				str += `获得${get.translation(event.cards)}`;
			}
			if (gain && draw > 0) {
				str += "并";
			}
			if (draw > 0) {
				str += `摸${get.cnNumber(draw)}张牌`;
			}
			if (player.hasMark("sbjianxiong")) {
				str += "，然后可以弃1枚“治世”";
			}
			return str;
		},
		async content(event, trigger, player) {
			const nextEvents = [];
			if (get.itemtype(trigger.cards) === "cards" && trigger.cards.some(i => get.position(i, true) === "o")) {
				nextEvents.push(player.gain(trigger.cards, "gain2"));
			}
			const num = player.countMark("sbjianxiong");
			if (2 - num > 0) {
				nextEvents.push(player.draw(2 - num, "nodelay"));
			}
			for (const next of nextEvents) {
				await next;
			}
			if (!num) {
				return;
			}
			const result = await player
				.chooseBool("是否弃1枚“治世”？")
				.set("ai", () => {
					const player = _status.event.player;
					const current = _status.currentPhase;
					return get.distance(current, player, "absolute") > 3 && player.hp <= 2;
				})
				.forResult();
			if (result.bool) {
				player.removeMark("sbjianxiong", 1);
			}
		},
		ai: {
			maixie: true,
			maixie_hp: true,
			effect: {
				target(card, player, target) {
					if (player.hasSkillTag("jueqing", false, target)) {
						return [1, -1];
					}
					if (!get.tag(card, "damage") || player === target) {
						return;
					}
					let cards = card.cards;
					const evt = _status.event;
					if (evt.player === target && card.name === "damage" && evt.getParent().type === "card") {
						cards = evt.getParent().cards.filterInD();
					}
					if (target.hp <= 1) {
						return;
					}
					if (get.itemtype(cards) !== "cards") {
						return;
					}
					for (const current of cards) {
						if (get.name(current, target) === "tao") {
							return [1, 4.5];
						}
					}
					if (get.value(cards, target) >= 7 + target.getDamagedHp()) {
						return [1, 2];
					}
					return [1, 0.55 + 0.05 * Math.max(0, 2 - target.countMark("sbjianxiong"))];
				},
			},
		},
		group: "jdjianxiong_mark",
	},
};

export const translate = {
	jd_sb_caocao: "九鼎曹操",
	jd_sb_caocao_prefix: "九鼎",
	jdjianxiong: "奸雄",
	jdjianxiong_info: "①游戏开始时，你可获得至多2枚“治世”标记。②当你受到伤害后，你可获得伤害牌，摸2-X张牌（X为“治世”数），然后你可以移去1枚“治世”。",
};

export const characterTitle = {
	jd_sb_caocao: "临渊观海",
};

export const rank = "bp";

export const rarity = "epic";
