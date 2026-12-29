import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	re_liushan: {
		sex: "male",
		group: "shu",
		hp: 3,
		skills: ["xiangle", "refangquan", "ruoyu"],
		isZhugong: true,
	},
};

export const translate = {
	re_liushan: "手杀界刘禅",
	re_liushan_prefix: "手杀界",
	"#re_liushan:die": "实在有愧父皇与相父啊……",
	"#xiangle_re_liushan1": "天府之国，自然民安国泰。",
	"#xiangle_re_liushan2": "战事扰乱民生，不如作罢。",
	"#refangquan1": "爱卿自行定夺便是。",
	"#refangquan2": "北伐事重，相父全权处理即可啊！",
	"#ruoyu_re_liushan1": "唯有自认庸主之名，方能保蜀地官民无虞啊！",
	"#ruoyu_re_liushan2": "既无争雄天下之才，只好做守成之主。",
	"#jijiang1_re_liushan1": "还望诸卿勠力同心，以保国祚。",
	"#jijiang1_re_liushan2": "哪位爱卿愿意报效国家？",
};

export const characterTitle = {
	re_liushan: "无为的真命主",
};

export const rank = "bp";

export const rarity = "epic";
