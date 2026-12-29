import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	re_jiaxu: {
		sex: "male",
		group: "qun",
		hp: 3,
		skills: ["rewansha", "reluanwu", "reweimu"],
	},
};

export const skill = {
	//贾诩
	rewansha: {
		audio: "wansha",
		audioname: ["re_jiaxu", "boss_lvbu3", "new_simayi"],
		audioname2: { shen_simayi: "jilue_wansha" },
		global: "rewansha_global",
		trigger: { global: "dyingBegin" },
		forced: true,
		logTarget: "player",
		filter(event, player) {
			return player == _status.currentPhase;
		},
		async content(event, trigger, player) {
			const targets = game.filterPlayer();
			for (const current of targets) {
				if (current != player && current != trigger.player) {
					current.addSkillBlocker("rewansha_fengyin");
				}
			}
			player.addTempSkill("rewansha_clear");
		},
		subSkill: {
			global: {
				mod: {
					cardEnabled(card, player) {
						var source = _status.currentPhase;
						if (card.name == "tao" && source && source != player && source.hasSkill("rewansha") && !player.isDying()) {
							return false;
						}
					},
					cardSavable(card, player) {
						var source = _status.currentPhase;
						if (card.name == "tao" && source && source != player && source.hasSkill("rewansha") && !player.isDying()) {
							return false;
						}
					},
				},
			},
			fengyin: {
				inherit: "fengyin",
			},
			clear: {
				trigger: { global: "dyingAfter" },
				forced: true,
				charlotte: true,
				popup: false,
				filter(event, player) {
					return !_status.dying.length;
				},
				async content(event, trigger, player) {
					player.removeSkill("rewansha_clear");
				},
				onremove() {
					game.countPlayer2(function (current) {
						current.removeSkillBlocker("rewansha_fengyin");
					});
				},
			},
		},
	},
	reluanwu: {
		audio: "luanwu",
		inherit: "luanwu",
		async contentAfter(event, trigger, player) {
			await player.chooseUseTarget("sha", "是否使用一张【杀】？", false, "nodistance");
		},
	},
	reweimu: {
		audio: 2,
		mod: {
			targetEnabled(card) {
				if (get.type2(card) == "trick" && get.color(card) == "black") {
					return false;
				}
			},
		},
		trigger: { player: "damageBegin4" },
		forced: true,
		filter(event, player) {
			return player == _status.currentPhase;
		},
		async content(event, trigger, player) {
			trigger.cancel();
			const num = trigger.num;
			await player.draw(2 * num);
		},
		ai: {
			effect: {
				target(card, player, target) {
					if (target == _status.currentPhase && get.tag(card, "damage")) {
						return [0, 2, 0, 0];
					}
				},
			},
		},
		group: "reweimu_log",
		subSkill: {
			log: {
				audio: "reweimu",
				trigger: { global: "useCard1" },
				forced: true,
				firstDo: true,
				filter(event, player) {
					if (event.player == player) {
						return false;
					}
					if (get.color(event.card) != "black" || get.type(event.card) != "trick") {
						return false;
					}
					var info = lib.card[event.card.name];
					return info && info.selectTarget && info.selectTarget == -1 && !info.toself;
				},
				async content(_) {},
			},
		},
	},
};

export const translate = {
	re_jiaxu: "界贾诩",
	re_jiaxu_prefix: "界",
	rewansha: "完杀",
	rewansha_info: "锁定技。①你的回合内，不处于濒死状态的其他角色不能使用【桃】。②当有角色于你的回合内进入濒死状态时，你令其以外的所有其他角色的非锁定技失效直到此濒死状态结算结束。",
	reluanwu: "乱武",
	reluanwu_info: "限定技，出牌阶段，你可令所有其他角色依次选择一项：①对距离最近（或之一）的角色使用一张【杀】；②失去1点体力。结算完成后，你可视为使用一张【杀】（无距离限制）。",
	reweimu: "帷幕",
	reweimu_info: "锁定技。①你不能成为黑色锦囊牌的目标。②当你于回合内受到伤害时，你防止此伤害并摸2X张牌（X为伤害值）。",
	"#reweimu1": "此伤与我无关。",
	"#reweimu2": "还是另寻他法吧。",
	"#re_jiaxu:die": "此劫，我亦有所算……",
	"#wansha_re_jiaxu1": "有谁敢试试？",
	"#wansha_re_jiaxu2": "斩草务尽，以绝后患。",
	"#luanwu_re_jiaxu1": "一切都在我的掌控中！",
	"#luanwu_re_jiaxu2": "这乱世还不够乱！",
};

export const characterTitle = {
	re_jiaxu: "洞悉先机者",
};

export const rank = "b";

export const rarity = "rare";
