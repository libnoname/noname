import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	re_yanwen: {
		sex: "male",
		group: "qun",
		hp: 4,
		skills: ["reshuangxiong"],
		names: "颜|良-文|丑",
	},
};

export const translate = {
	re_yanwen: "手杀界颜良文丑",
	re_yanwen_prefix: "手杀界",
	"#re_yanwen:die": "不是叫你看好我身后吗……",
	"#shuangxiong_re_yanwen1": "哥哥，且看我与赵云一战！——先与他战个五十回合！",
	"#shuangxiong_re_yanwen2": "此战如有你我一人在此，何惧华雄？——定叫他有去无回！",
};

export const characterTitle = {
	re_yanwen: "虎狼兄弟",
};

export const rank = "bp";

export const rarity = "epic";
