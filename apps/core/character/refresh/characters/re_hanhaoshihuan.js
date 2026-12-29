import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	re_hanhaoshihuan: {
		sex: "male",
		group: "wei",
		hp: 4,
		skills: ["reshenduan", "reyonglve"],
		names: "韩|浩-史|涣",
	},
};

export const translate = {
	re_hanhaoshihuan: "界韩浩史涣",
	re_hanhaoshihuan_prefix: "界",
	"#re_hanhaoshihuan:die": "末将愧对主公知遇之恩！",
	"#reshenduan1": "行军断策需慎之又慎！",
	"#reshenduan2": "为将者务当慎行谨断！",
	"#reyonglve1": "兵势勇健，战胜攻取，无不如志！",
	"#reyonglve2": "雄才大略，举无遗策，威震四海！",
};

export const rank = "c";

export const rarity = "junk";
