import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	re_sp_zhugeliang: {
		sex: "male",
		group: "shu",
		hp: 3,
		skills: ["bazhen", "rehuoji", "rekanpo"],
		names: "诸葛|亮",
		clans: ["琅琊诸葛氏"],
	},
};

export const translate = {
	re_sp_zhugeliang: "手杀界卧龙",
	re_sp_zhugeliang_prefix: "手杀界",
	"#re_sp_zhugeliang:die": "我的计谋竟被……",
	"#bazhen_re_sp_zhugeliang1": "你可识得此阵？",
	"#bazhen_re_sp_zhugeliang2": "太极生两仪，两仪生四象，四象生八卦。",
	"#rehuoji1": "燃烧吧！",
	"#rehuoji2": "此火可助我军大获全胜。",
	"#rekanpo1": "雕虫小技。",
	"#rekanpo2": "你的计谋被识破了。",
};

export const characterTitle = {
	re_sp_zhugeliang: "卧龙",
};

export const rank = "s";

export const rarity = "legend";
