import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	re_liufeng: {
		sex: "male",
		group: "shu",
		hp: 4,
		skills: ["rexiansi"],
	},
};

export const skill = {
	//界刘封
	rexiansi: {
		inherit: "xiansi",
		audio: "xiansi",
		audioname: ["re_liufeng"],
		group: ["rexiansi2", "xiansix"],
	},
	rexiansi2: {
		enable: "chooseToUse",
		sourceSkill: "rexiansi",
		filter(event, player) {
			return player.getExpansions("xiansi").length > Math.max(0, player.hp) && event.filterCard({ name: "sha", isCard: true }, player, event);
		},
		chooseButton: {
			dialog(event, player) {
				return ui.create.dialog("陷嗣", player.getExpansions("xiansi"), "hidden");
			},
			backup(links, player) {
				return {
					viewAs: { name: "sha", isCard: true },
					filterCard: () => false,
					selectCard: -1,
					card: links[0],
					log: false,
					async precontent(event, trigger, player) {
						player.logSkill("rexiansi");
						await player.loseToDiscardpile(lib.skill.rexiansi2_backup.card);
					},
				};
			},
			prompt: () => "请选择【杀】的目标",
		},
		ai: {
			order() {
				return get.order({ name: "sha" }) + 0.6;
			},
			result: { player: 1 },
		},
	},
};

export const translate = {
	re_liufeng: "界刘封",
	re_liufeng_prefix: "界",
	rexiansi: "陷嗣",
	rexiansi2: "陷嗣",
	rexiansi_info: "①准备阶段开始时，你可以将一至两名角色的各一张牌置于你的武将牌上，称为“逆”。②当一名角色需要对你使用【杀】时，其可以移去两张“逆”，然后视为对你使用一张【杀】。③若你的“逆”数大于体力值，则你可以移去一张“逆”并视为使用一张【杀】。",
	"#re_liufeng:die": "父亲，儿实无异心……",
	"#xiansi_re_liufeng1": "此皆孟达之过也！",
	"#xiansi_re_liufeng2": "非我不救，实乃孟达谗言。",
};

export const characterTitle = {
	re_liufeng: "骑虎之殇",
};

export const rank = "bp";

export const rarity = "rare";
