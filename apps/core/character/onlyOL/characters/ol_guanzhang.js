import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	ol_guanzhang: {
		sex: "male",
		group: "shu",
		hp: 4,
		skills: ["olfuhun"],
		names: "关|兴-张|苞",
	},
};

export const skill = {
	//OL界关兴张苞
	olfuhun: {
		inherit: "fuhun",
		position: "hes",
		global: ["olfuhun_block"],
		group: ["olfuhun_effect"],
		prompt: "将两张牌当杀使用或打出",
		viewAsFilter(player) {
			return player.countCards("hes") > 1;
		},
		subSkill: {
			effect: {
				audio: "olfuhun",
				trigger: {
					source: "damageSource",
				},
				forced: true,
				filter(event, player) {
					if (["new_rewusheng", "olpaoxiao"].every(skill => player.hasSkill(skill, null, false, false))) {
						return false;
					}
					return player.isPhaseUsing() && event.card?.name == "sha";
				},
				async content(event, trigger, player) {
					player.addTempSkills(["new_rewusheng", "olpaoxiao"]);
				},
			},
			//根据思召剑和谋韩当的弓骑修改
			block: {
				mod: {
					cardEnabled(card, player) {
						let evt = get.event();
						if (evt.name != "chooseToUse") {
							evt = evt.getParent("chooseToUse");
						}
						if (!evt?.respondTo || !evt.respondTo[0].hasSkill("olfuhun") || !get.is.convertedCard(evt.respondTo[1])) {
							return;
						}
						const color1 = get.color(card),
							color2 = get.color(evt.respondTo[1]),
							hs = player.getCards("h"),
							cards = [card];
						if (color1 === "unsure") {
							return;
						}
						if (Array.isArray(card.cards)) {
							cards.addArray(card.cards);
						} else {
							return false;
						}
						if (color1 != color2 || !cards.containsSome(...hs)) {
							return false;
						}
					},
				},
				charlotte: true,
			},
		},
	},
};

export const translate = {
	ol_guanzhang: "OL界关兴张苞",
	ol_guanzhang_prefix: "OL界",
	olfuhun: "父魂",
	olfuhun_info: `你可将两张牌当【杀】使用或打出。你使用的转化【杀】目标角色只能使用颜色相同的手牌响应；你于出牌阶段使用【杀】造成伤害后，你本回合获得${get.poptip("new_rewusheng")}和${get.poptip("olpaoxiao")}。`,
	"#olfuhun1": "东吴锦帆何处寻，且到我兄弟刀下问亡魂！",
	"#olfuhun2": "青龙啸西川，蛇矛震祁山，此刃当饮仇雠血！",
	"#ol_guanzhang:die": "兴/苞死无碍，唯汉志长存！",
	"#wusheng_ol_guanzhang1": "水淹七军犹在目，今化陇上断后锋！",
	"#paoxiao_ol_guanzhang1": "当阳桥头雷未绝，祁山阵前再显威！",
};

export const characterTitle = {
	ol_guanzhang: "父魂子魄",
};

export const rank = "bp";

export const rarity = "rare";
