import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	liucheng: {
		sex: "female",
		group: "qun",
		hp: 3,
		skills: ["splveying", "spyingwu"],
	},
};

export const skill = {
	//刘赪
	splveying: {
		audio: 2,
		trigger: { player: "useCardAfter" },
		forced: true,
		locked: false,
		filter(event, player) {
			return event.card.name === "sha" && player.countMark("splveying") > 1;
		},
		async content(event, trigger, player) {
			player.removeMark("splveying", 2);
			await player.draw();
			await player.chooseUseTarget({ card: { name: "guohe", isCard: true } });
		},
		marktext: "椎",
		intro: {
			name: "椎(掠影/莺舞)",
			name2: "椎",
			content: "mark",
		},
		group: "splveying_add",
		subSkill: {
			add: {
				audio: "splveying",
				trigger: { player: "useCardToPlayered" },
				forced: true,
				locked: false,
				filter(event, player) {
					return event.card.name === "sha" && player.isPhaseUsing() && player.countMark("splveying_used") < 2 && player != event.target;
				},
				async content(event, trigger, player) {
					player.addMark("splveying", 1);
					player.addTempSkill("splveying_used", "phaseUseEnd");
					player.addMark("splveying_used", 1);
				},
			},
			used: {
				charlotte: true,
				onremove: true,
			},
		},
	},
	spyingwu: {
		group: "spyingwu_add",
		audio: 2,
		trigger: { player: "useCardAfter" },
		forced: true,
		locked: false,
		filter(event, player) {
			return player.hasSkill("splveying", null, null, false) && get.type(event.card) === "trick" && !get.tag(event.card, "damage") && player.countMark("splveying") > 1;
		},
		async content(event, trigger, player) {
			player.removeMark("splveying", 2);
			await player.draw();
			await player.chooseUseTarget({ card: { name: "sha", isCard: true }, addCount: false });
		},
		ai: { combo: "splveying" },
		subSkill: {
			add: {
				audio: "spyingwu",
				trigger: { player: "useCardToPlayered" },
				forced: true,
				locked: false,
				filter(event, player) {
					return player.hasSkill("splveying") && get.type(event.card) === "trick" && !get.tag(event.card, "damage") && player.isPhaseUsing() && player.countMark("spyingwu_used") < 2;
				},
				async content(event, trigger, player) {
					player.addMark("splveying", 1);
					player.addTempSkill("spyingwu_used", "phaseUseEnd");
					player.addMark("spyingwu_used", 1);
				},
			},
			used: {
				charlotte: true,
				onremove: true,
			},
		},
	},
};

export const translate = {
	liucheng_prefix: "谋",
	liucheng: "谋刘赪",
	splveying: "掠影",
	splveying_info: "①出牌阶段限两次，当你使用【杀】指定其他角色为目标后，你获得一个“椎”。②当你使用的【杀】结算结束后，若你的“椎”数大于1，则你弃置两个“椎”并摸一张牌，然后可以视为使用一张【过河拆桥】。",
	spyingwu: "莺舞",
	spyingwu_info: `若你拥有${get.poptip("splveying")}，则：①出牌阶段限两次，当你使用非伤害类普通锦囊牌指定目标后，你获得一个“椎”。②当你使用的非伤害类普通锦囊牌结算结束后，若你的“椎”数大于1，则你弃置两个“椎”并摸一张牌，然后可以视为使用一张【杀】。`,
	"#splveying1": "避实击虚，吾可不惮尔等蛮力！",
	"#splveying2": "疾步如风，谁人可视吾影？",
	"#spyingwu1": "莺舞曼妙，杀机亦藏其中！",
	"#spyingwu2": "莺翼之羽，便是诛汝之锋！",
	"#liucheng:die": "此番寻药未果，怎医叙儿之疾……",
};

export const characterTitle = {
	liucheng: "泣梧的湘女",
};

export const rank = "bm";

export const rarity = "epic";
