import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	lingcao: {
		sex: "male",
		group: "wu",
		hp: 4,
		skills: ["dujin"],
	},
};

export const skill = {
	dujin: {
		audio: 2,
		trigger: { player: "phaseDrawBegin2" },
		frequent: true,
		preHidden: true,
		filter(event, player) {
			return !event.numFixed;
		},
		async content(event, trigger, player) {
			trigger.num += 1 + Math.ceil(player.countCards("e") / 2);
		},
	},
};

export const translate = {
	dujin: "独进",
	dujin_info: "摸牌阶段，你可以多摸X+1张牌（X为你装备区里牌数的一半且向上取整）。",
	"#dujin1": "带兵十万，不如老夫多甲一件！",
	"#dujin2": "轻舟独进，破敌先锋！",
	"#lingcao:die": "呃啊！（扑通）此箭……何来……",
};

export const rank = "bm";

export const rarity = "junk";
