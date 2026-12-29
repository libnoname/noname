import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	re_guohuai: {
		sex: "male",
		group: "wei",
		hp: 4,
		skills: ["decadejingce"],
	},
};

export const skill = {
	//新郭淮
	decadejingce: {
		audio: 2,
		trigger: { player: "phaseJieshuBegin" },
		frequent: true,
		filter(event, player) {
			return player.getHistory("useCard").length >= player.hp;
		},
		async content(event, trigger, player) {
			const list = [],
				history = player.getHistory("useCard");
			for (const i of history) {
				let suit = get.suit(i.card);
				if (lib.suit.includes(suit)) {
					list.add(suit);
				}
				if (list.length >= player.hp) {
					break;
				}
			}
			let result;
			let goon = false;
			if (list.length >= player.hp) {
				goon = true;
			} else {
				result = await player.chooseControl("摸牌阶段", "出牌阶段").set("prompt", "精策：选择要执行的额外阶段").forResult();
			}
			//插入阶段，后来的先插
			const evt = trigger.getParent("phase", true, true);
			if (goon || (result && result.index == 1)) {
				if (evt?.phaseList) {
					evt.phaseList.splice(evt.num + 1, 0, `phaseUse|${event.name}`);
				}
			}
			if (goon || (result && result.index == 0)) {
				if (evt?.phaseList) {
					evt.phaseList.splice(evt.num + 1, 0, `phaseDraw|${event.name}`);
				}
			}
		},
	},
};

export const translate = {
	re_guohuai: "界郭淮",
	re_guohuai_prefix: "界",
	decadejingce: "精策",
	decadejingce_info: "结束阶段，若你本回合使用过的牌数不小于你的体力值，则你可执行一个摸牌阶段或出牌阶段；若这些牌包含的花色数也不小于你的体力值，则你将“或”改为“和”。",
	"#decadejingce1": "精细入微，策敌制胜。",
	"#decadejingce2": "妙策如神，精兵强将，安有不胜之理？",
	"#re_guohuai:die": "岂料姜维……空手接箭！",
};

export const characterTitle = {
	re_guohuai: "见盔心伤",
};

export const rank = "bm";

export const rarity = "rare";
