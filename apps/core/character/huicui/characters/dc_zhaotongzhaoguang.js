import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	dc_zhaotongzhaoguang: {
		sex: "male",
		group: "shu",
		hp: 4,
		skills: ["yizan_use", "dcqingren", "dclongyuan"],
		dieAudios: ["zhaotongzhaoguang"],
		names: "赵|统-赵|广",
	},
};

export const skill = {
	//新服二赵
	dcqingren: {
		audio: 2,
		trigger: { player: "phaseJieshuBegin" },
		frequent: true,
		filter(event, player) {
			return player.hasHistory("useSkill", evt => ["yizan_use", "yizan_use_backup"].includes(get.sourceSkillFor(evt)));
		},
		async content(event, trigger, player) {
			player.draw(player.getHistory("useSkill", evt => ["yizan_use", "yizan_use_backup"].includes(get.sourceSkillFor(evt))).length);
		},
		ai: {
			combo: "yizan_use",
		},
	},
	dclongyuan: {
		audio: "xinfu_longyuan",
		forced: true,
		juexingji: true,
		trigger: { global: "phaseEnd" },
		skillAnimation: true,
		animationColor: "orange",
		filter(event, player) {
			return player.countMark("yizan_use") >= 3;
		},
		async content(event, trigger, player) {
			player.awakenSkill(event.name);
			player.draw(2);
			player.recover();
			player.storage.yizan = true;
		},
		derivation: "yizan_rewrite",
		ai: { combo: "yizan_use" },
	},
};

export const translate = {
	dc_zhaotongzhaoguang: "赵统赵广",
	dcqingren: "青刃",
	dcqingren_info: `结束阶段，你可以摸X张牌（X为你本回合发动${get.poptip("yizan_use")}的次数）。`,
	dclongyuan: "龙渊",
	dclongyuan_info: `觉醒技，一名角色的回合结束时，若你本局游戏已发动过至少三次${get.poptip("yizan_use")}，你摸两张牌并回复1点体力，将${get.poptip("yizan_use")}修改为“你可以将一张基本牌当任意基本牌使用或打出”。`,
	"#dcqingren1": "此身忠义，可鉴天涯明月。",
	"#dcqingren2": "青釭并龙胆，试刃三千里。",
};

export const characterTitle = {
	dc_zhaotongzhaoguang: "翊赞季兴",
};

export const rank = "b";

export const rarity = "rare";
