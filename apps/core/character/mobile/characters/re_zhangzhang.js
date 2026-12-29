import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	re_zhangzhang: {
		sex: "male",
		group: "wu",
		hp: 3,
		skills: ["rezhijian", "guzheng"],
		names: "张|昭-张|纮",
	},
};

export const translate = {
	re_zhangzhang: "手杀界张昭张纮",
	re_zhangzhang_prefix: "手杀界",
	"#re_zhangzhang:die": "只恨不能为东吴百姓再谋一日福祉……",
	"#rezhijian1": "为臣之道，在于直言无讳。",
	"#rezhijian2": "谏言或逆耳，于国无一害。",
	"#guzheng_re_zhangzhang1": "为君者，不可肆兴土木，奢费物力。",
	"#guzheng_re_zhangzhang2": "安民固国，方可思动。",
};

export const characterTitle = {
	re_zhangzhang: "经天纬地",
};

export const rank = "bp";

export const rarity = "rare";
