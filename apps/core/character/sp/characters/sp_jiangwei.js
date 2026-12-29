import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	sp_jiangwei: {
		sex: "male",
		group: "wei",
		hp: 4,
		skills: ["kunfen", "fengliang"],
	},
};

export const skill = {
	kunfen: {
		audio: 2,
		audioname2: {
			ol_sb_jiangwei: "kunfen_ol_sb_jiangwei",
			pot_weiyan: "kunfen_pot_weiyan",
			pot_weiyan_achieve: "kunfen_pot_weiyan",
			pot_weiyan_fail: "kunfen_pot_weiyan",
		},
		trigger: { player: "phaseJieshuBegin" },
		locked(skill, player) {
			if (!player || !player.storage.kunfen) {
				return true;
			}
			return false;
		},
		direct: true,
		async content(event, trigger, player) {
			let result;
			if (player.storage.kunfen || (get.mode() == "guozhan" && player.hiddenSkills.includes("kunfen"))) {
				if (!player.storage.kunfen) {
					event.skillHidden = true;
				}
				result = await player
					.chooseBool(get.prompt("kunfen"), "失去1点体力，然后摸两张牌")
					.set("ai", function () {
						var player = _status.event.player;
						if (player.hp > 3) {
							return true;
						}
						if (player.hp == 3 && player.countCards("h") < 3) {
							return true;
						}
						if (player.hp == 2 && player.countCards("h") == 0) {
							return true;
						}
						return false;
					})
					.forResult();
			} else {
				event._result = { bool: true };
				result = event._result;
			}
			if (result.bool) {
				player.logSkill("kunfen");
				await player.loseHp();
				await player.draw(2);
			} else {
				event.finish();
			}
		},
		ai: { threaten: 1.5 },
	},
	fengliang: {
		skillAnimation: true,
		animationColor: "thunder",
		juexingji: true,
		audio: 2,
		derivation: "oltiaoxin",
		trigger: { player: "dying" },
		//priority:10,
		forced: true,
		async content(event, trigger, player) {
			player.awakenSkill(event.name);
			await player.loseMaxHp();
			if (player.hp < 2) {
				await player.recover(2 - player.hp);
			}
			player.storage.kunfen = true;
			player.addSkills("oltiaoxin");
		},
	},
};

export const translate = {
	sp_jiangwei: "SP姜维",
	sp_jiangwei_prefix: "SP",
	kunfen: "困奋",
	kunfen_info: "锁定技，结束阶段开始时，你失去1点体力，然后摸两张牌。",
	fengliang: "逢亮",
	fengliang_info: `觉醒技，当你进入濒死状态时，你减1点体力上限，将体力值回复至2点，获得技能${get.poptip("oltiaoxin")}并将${get.poptip("kunfen")}改为非锁定技。`,
	"#kunfen1": "兴蜀需时，众将且勿惫怠！",
	"#kunfen2": "纵使困顿难行，亦当砥砺奋进！",
	"#fengliang1": "丞相大义，维岂有不从之理？",
	"#fengliang2": "得遇丞相，再生之德！",
	"#sp_jiangwei:die": "伯约已尽力而为，奈何大汉，国运衰微……",
	"#tiaoxin_sp_jiangwei1": "今日天公作美，怎能不战而退？",
	"#tiaoxin_sp_jiangwei2": "贼将无胆，何不早降！",
};

export const dynamicTranslate = {
	kunfen(player) {
		if (player.storage.kunfen) {
			return "结束阶段开始时，你可以失去1点体力，然后摸两张牌。";
		}
		return "锁定技，结束阶段开始时，你失去1点体力，然后摸两张牌。";
	},
};

export const characterTitle = {
	sp_jiangwei: "幼麒",
};

export const rank = "b";

export const rarity = "rare";
