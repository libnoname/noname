import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	sunyang: {
		sex: "male",
		group: "wu",
		hp: 4,
		skills: ["clbshuijian"],
	},
};

export const skill = {
	//孙杨
	clbshuijian: {
		trigger: { player: "phaseDrawBegin2" },
		frequent: true,
		filter(event, player) {
			return !event.numFixed;
		},
		async content(event, trigger, player) {
			const num = 1 + Math.floor(player.countCards("e") / 2);
			trigger.num += num;
		},
	},
};

export const translate = {
	sunyang: "孙杨",
	clbshuijian: "水箭",
	clbshuijian_info: "摸牌阶段开始时，你可以令额定摸牌数+X（X为你装备区内牌数的一半+1，且向下取整）。",
};

export const characterTitle = {
	sunyang: "逐浪追风",
};

export const characterIntro = {
	sunyang: "孙杨，1991年12月1日生于浙江杭州，男子1500米自由泳世界纪录保持者，男子400米自由泳奥运会纪录保持者。年伦敦奥运会男子400米自由泳、男子1500米自由泳冠军；2016年里约奥运会男子200米自由泳冠军。孙杨是世界泳坛历史上唯一一位男子200米自由泳、男子400米自由泳、男子1500米自由泳的奥运会世锦赛大满贯冠军得主，史上唯一一位男子400米自由泳世锦赛四连冠，唯一一位男子800米自由泳世锦赛三连冠，男子自由泳个人单项金牌数居世界第一。",
};

export const rank = "am";

export const rarity = "legend";
