import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	re_sunxiu: {
		sex: "male",
		group: "wu",
		hp: 3,
		skills: ["reyanzhu", "rexingxue", "zhaofu"],
		isZhugong: true,
	},
};

export const translate = {
	re_sunxiu: "界孙休",
	re_sunxiu_prefix: "界",
	"#re_sunxiu:die": "盛世未成，实为憾事！",
	"#reyanzhu1": "觥筹交错，杀人于无形！",
	"#reyanzhu2": "子烈设宴，意在汝项上人头！",
	"#rexingxue1": "案古置学官，以敦王化，以隆风俗。",
	"#rexingxue2": "志善好学，未来可期！",
};

export const characterTitle = {
	re_sunxiu: "弥殇的景君",
};

export const rank = "bp";

export const rarity = "rare";
