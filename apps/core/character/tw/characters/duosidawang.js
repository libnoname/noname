import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	duosidawang: {
		sex: "male",
		group: "qun",
		hp: 4,
		maxHp: 5,
		skills: ["equan", "manji"],
		names: "null|null",
	},
};

export const skill = {
	equan: {
		audio: 2,
		trigger: { global: "damageEnd" },
		forced: true,
		filter(event, player) {
			return player == _status.currentPhase && event.player.isIn();
		},
		logTarget: "player",
		async content(event, trigger, player) {
			trigger.player.addMark("equan", trigger.num);
		},
		group: ["equan_block", "equan_lose"],
		marktext: "毒",
		intro: {
			name: "恶泉(毒)",
			name2: "毒",
		},
		subSkill: {
			lose: {
				audio: "equan",
				trigger: { player: "phaseZhunbeiBegin" },
				forced: true,
				filter() {
					return game.hasPlayer(current => current.hasMark("equan"));
				},
				logTarget() {
					return game.filterPlayer(current => current.hasMark("equan"));
				},
				async content(event, trigger, player) {
					game.countPlayer(current => {
						const num = current.countMark("equan");
						if (num) {
							current.removeMark("equan", num);
							current.loseHp(num);
						}
					});
				},
			},
			block: {
				trigger: { global: "dyingBegin" },
				forced: true,
				logTarget: "player",
				filter(event, player) {
					var evt = event.getParent(2);
					return evt.name == "equan_lose" && evt.player == player;
				},
				async content(event, trigger, player) {
					trigger.player.addTempSkill("equan_baiban");
				},
			},
			baiban: { charlotte: true, inherit: "baiban" },
		},
	},
	manji: {
		audio: 2,
		trigger: { global: "loseHpAfter" },
		forced: true,
		filter(event, player) {
			return player != event.player && (player.hp >= event.player.hp || player.isDamaged());
		},
		logTarget: "player",
		async content(event, trigger, player) {
			if (player.hp <= trigger.player.hp) {
				player.recover();
			}
			if (player.hp >= trigger.player.hp) {
				player.draw();
			}
		},
		ai: {
			combo: "equan",
		},
	},
};

export const translate = {
	duosidawang: "朵思大王",
	equan: "恶泉",
	equan_info: "锁定技。①当有角色于你的回合内受到伤害后，其获得X枚“毒”（X为伤害值）。②准备阶段，你令所有拥有“毒”标记的角色移去所有“毒”标记并失去等量的体力。③当有角色因〖恶泉②〗进入濒死状态时，你令其所有技能失效直到回合结束。",
	manji: "蛮汲",
	manji_info: "锁定技，其他角色失去体力后，若你的体力值：不大于该角色，你回复1点体力；不小于该角色，你摸一张牌。",
	"#equan1": "哈哈哈哈哈哈，有此毒泉，大王尽可宽心。",
	"#equan2": "有此四泉足矣，何用刀兵？",
	"#manji1": "嗯~~不错，不错。",
	"#manji2": "哈哈哈哈哈哈，痛快！痛快！",
	"#duosidawang:die": "快快放箭！快快放箭！",
};

export const characterTitle = {
	duosidawang: "跼泉毒蛟",
};

export const characterIntro = {
	duosidawang: "朵思大王是《三国演义》中人物，南蛮秃龙洞的元帅，孟获弟弟孟优的朋友，据说是南蛮第一智者。",
};

export const rank = "s";

export const rarity = "legend";
