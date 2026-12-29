import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	xinping: {
		sex: "male",
		group: "qun",
		hp: 3,
		skills: ["fuyuan", "zhongjie", "yongdi"],
	},
};

export const skill = {
	//辛评
	fuyuan: {
		audio: 2,
		trigger: { player: ["useCard", "respond"] },
		filter(event, player) {
			const target = _status.currentPhase;
			return target && target !== player && target.isIn();
		},
		logTarget(event, player) {
			const target = _status.currentPhase;
			return target.countCards("h") < player.countCards("h") ? target : player;
		},
		check(event, player) {
			const target = lib.skill.fuyuan.logTarget(event, player);
			return get.attitude(player, target) > 0;
		},
		prompt: "是否发动【辅袁】？",
		prompt2(event, player) {
			const target = lib.skill.fuyuan.logTarget(event, player);
			return `令${get.translation(target)}${target === player ? "（你）" : ""}摸一张牌`;
		},
		async content(event, trigger, player) {
			await lib.skill.fuyuan.logTarget(trigger, player).draw();
		},
	},
	zhongjie: {
		audio: 2,
		trigger: { player: "die" },
		forceDie: true,
		skillAnimation: true,
		animationColor: "gray",
		async cost(event, trigger, player) {
			event.result = await player
				.chooseTarget({
					prompt: get.prompt2(event.skill),
					filterTarget: lib.filter.notMe,
					ai: target => get.attitude(_status.event.player, target),
				})
				.forResult();
		},
		async content(event, trigger, player) {
			const target = event.targets[0];
			await target.gainMaxHp();
			await target.recover();
			await target.draw();
		},
	},
};

export const translate = {
	xinping: "辛评",
	fuyuan: "辅袁",
	fuyuan_info: "当你于回合外使用或打出牌时，若当前回合角色的手牌数：不小于你，你可摸一张牌；小于你，你可令其摸一张牌。",
	zhongjie: "忠节",
	zhongjie_info: "当你死亡时，你可令一名其他角色加1点体力上限并回复1点体力，然后摸一张牌。",
	"#fuyuan1": "袁门一体，休戚与共。",
	"#fuyuan2": "袁氏荣光，俯仰唯卿。",
	"#zhongjie1": "义士有忠节，可杀不可量！",
	"#zhongjie2": "愿以骨血为饲，事汝君临天下。",
	"#xinping:die": "老臣，尽力了……",
	"#yongdi_xinping1": "袁门当兴，兴在明公！",
	"#yongdi_xinping2": "主公之位，非君莫属。",
};

export const characterTitle = {
	xinping: "全忠折节",
};

export const characterIntro = {
	//zhangning:'张宁，东汉末年大贤良师张角的女儿。自幼学习太平道法，掌握天地法则。',
	xinping: "辛评（？－204年），字仲治，颍川阳翟人，东汉末年人物。曹魏卫尉辛毗之兄。原是韩馥部下，韩馥逃亡后转而辅佐袁绍。袁绍死后，辛评、郭图欲立袁谭为主，与审配等不和。后来曹操破邺，其弟辛毗在城下劝降。审配怒遣手下将辛评全家杀害。",
};

export const rank = "bm";

export const rarity = "rare";
