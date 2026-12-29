import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	std_wangyuanji: {
		sex: "female",
		group: "wei",
		hp: 3,
		skills: ["stdqianchong", "stdshangjian"],
		groupBorder: "jin",
	},
};

export const skill = {
	//玩姬
	stdqianchong: {
		mod: {
			cardUsable(card, player) {
				if (player.countCards("e") % 2 != 0) {
					return Infinity;
				}
			},
			targetInRange(card, player) {
				if (player.countCards("e") % 2 == 0) {
					return true;
				}
			},
		},
	},
	stdshangjian: {
		trigger: {
			player: "phaseJieshuBegin",
		},
		audio: "xinfu_shangjian",
		filter(event, player) {
			let num = 0,
				cards = [];
			player.getHistory("lose", evt => {
				if (evt.cards2) {
					num += evt.cards2.length;
				}
				if (evt.cards2.some(i => get.position(i) == "d")) {
					cards.addArray(evt.cards2.filter(i => get.position(i) == "d"));
				}
			});
			return cards.length && num > 0 && num <= player.hp;
		},
		async cost(event, trigger, player) {
			let cards = [];
			player.getHistory("lose", evt => {
				if (evt.cards2 && evt.cards2.some(i => get.position(i) == "d")) {
					cards.addArray(evt.cards2.filter(i => get.position(i) == "d"));
				}
			});
			const result = await player
				.chooseButton(["尚俭：选择获得其中一张牌", cards])
				.set("ai", button => {
					return get.value(button.link, get.event().player);
				})
				.forResult();
			event.result = {
				bool: result.bool,
				cost_data: result.links,
			};
		},
		async content(event, trigger, player) {
			await player.gain(event.cost_data, "gain2");
		},
	},
};

export const translate = {
	std_wangyuanji: "标王元姬",
	std_wangyuanji_prefix: "标",
	stdqianchong: "谦冲",
	stdqianchong_info: "锁定技，若你的装备区内牌的数量为奇数/偶数，你使用牌无次数/距离限制。",
	stdshangjian: "尚俭",
	stdshangjian_info: "结束阶段，若你本回合失去的牌数不大于你的体力值，你可以从弃牌堆中获得一张你本回合失去的牌。",
};

export const characterTitle = {
	std_wangyuanji: "婆娑起舞",
};

export const rank = "bm";

export const rarity = "rare";
