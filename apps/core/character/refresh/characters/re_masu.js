import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	re_masu: {
		sex: "male",
		group: "shu",
		hp: 3,
		skills: ["resanyao", "rezhiman"],
	},
};

export const translate = {
	re_masu: "界马谡",
	re_masu_prefix: "界",
	"#re_masu:die": "谡虽死无恨于黄壤也……",
	"#resanyao1": "蜚短流长，以基所毁，敌军自溃。",
	"#resanyao2": "群言谣混，积是成非！",
	"#zhiman_re_masu1": "断其粮草，不战而胜！",
	"#zhiman_re_masu2": "用兵之道，攻心为上！",
};

export const characterTitle = {
	re_masu: "军略之才器",
};

export const rank = "b";

export const rarity = "rare";
