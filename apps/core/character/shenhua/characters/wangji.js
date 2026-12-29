import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	wangji: {
		sex: "male",
		group: "wei",
		hp: 3,
		skills: ["qizhi", "jinqu"],
	},
};

export const translate = {
	wangji: "王基",
	"#wangji:die": "天下之势，必归大魏，可恨，未能得见呐！",
	"#qizhi1": "声东击西，敌寇一网成擒。",
	"#qizhi2": "吾意不在此地，已遣别部出发。",
	"#jinqu1": "建上昶水城，以逼夏口！",
	"#jinqu2": "通川聚粮，伐吴之业，当步步为营。",
};

export const characterTitle = {
	wangji: "经行合一",
};

export const rank = "b";

export const rarity = "rare";
