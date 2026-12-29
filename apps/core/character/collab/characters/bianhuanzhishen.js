import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	bianhuanzhishen: {
		sex: "male",
		group: "shen",
		hp: 3,
		skills: ["dcbaibian"],
		names: "null|null",
	},
};

export const skill = {
	//变幻之神
	dcbaibian: {
		trigger: {
			player: ["damageEnd", "phaseBegin"],
		},
		forced: true,
		locked: false,
		skillList: ["dcshentui", "dcxurui", "dchaoshi", "dcniyun", "dcfanzhuan", "dckeshui", "dchuibian", "dcweiqu", "dcmaimeng", "dczuandai", "dcgunyuan", "quanjia", "xuyuan", "xiaomian"],
		filter(event, player) {
			return get.info("dcbaibian").skillList.some(skill => !player.hasSkill(skill, null, false, false));
		},
		async content(event, trigger, player) {
			let skill = get
				.info("dcbaibian")
				.skillList.filter(skill => !player.hasSkill(skill, null, false, false))
				.randomGet();
			await player.addTempSkills(skill, { player: "phaseAfter" });
		},
	},
};

export const translate = {
	bianhuanzhishen: "变幻之神",
	dcbaibian: "百变",
	dcbaibian_info: "你的回合开始或受到伤害后，随机获得一个喵喵杀中的武将技能直到你的回合结束。",
};

export const characterTitle = {
	bianhuanzhishen: "五花肉",
};

export const rank = "bm";

export const rarity = "rare";
