import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	dc_mifuren: {
		sex: "female",
		group: "shu",
		hp: 3,
		skills: ["dcguixiu", "dccunsi"],
		names: "糜|null",
		dieAudios: ["mifuren"],
	},
};

export const skill = {
	//散装版糜夫人
	dcguixiu: {
		audio: "guixiu",
		trigger: {
			player: "phaseBegin",
		},
		forced: true,
		onremove: true,
		filter(event, player) {
			return !player.hasMark("dcguixiu");
		},
		group: "dcguixiu_rec",
		async content(event, trigger, player) {
			player.addMark("dcguixiu", 1, false);
			player.draw(2);
		},
		subSkill: {
			rec: {
				audio: "guixiu",
				trigger: {
					player: "useSkillAfter",
				},
				forced: true,
				filter(event, player) {
					return event.skill === "dccunsi" && player.isDamaged();
				},
				async content(event, trigger, player) {
					player.recover();
				},
			},
		},
	},
	dccunsi: {
		audio: "cunsi",
		enable: "phaseUse",
		limited: true,
		skillAnimation: true,
		animationColor: "orange",
		filterTarget: true,
		derivation: "dcyongjue",
		async content(event, trigger, player) {
			const { target } = event;
			player.awakenSkill(event.name);
			target.addSkills("dcyongjue");
			if (target !== player) {
				await player.draw(2);
			}
		},
		ai: {
			order: 10,
			result: {
				target: 1,
			},
		},
	},
};

export const translate = {
	dc_mifuren: "糜夫人",
	dcguixiu: "闺秀",
	dcguixiu_info: `锁定技，①回合开始时，若你于本局游戏未发动过〖闺秀①〗，你摸两张牌。②当你发动${get.poptip("dccunsi")}后，你回复1点体力。`,
	dccunsi: "存嗣",
	dccunsi_info: `限定技，出牌阶段，你可以令一名角色获得${get.poptip("dcyongjue")}。若该角色不为你，你摸两张牌。`,
	"#guixiu1": "闺楼独看花月，倚窗顾影自怜。",
	"#guixiu2": "闺中女子，亦可秀气英拔。",
	"#cunsi1": "一切，便托付将军了……",
	"#cunsi2": "存汉室之嗣，留汉室之本。",
};

export const characterTitle = {
	dc_mifuren: "乱世沉香",
};

export const rank = "b";

export const rarity = "rare";
