import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	sb_yuanshao: {
		sex: "male",
		group: "qun",
		hp: 4,
		skills: ["sbluanji", "sbxueyi"],
		isZhugong: true,
	},
};

export const skill = {
	//袁绍
	sbluanji: {
		audio: 2,
		enable: "phaseUse",
		trigger: { global: "respond" },
		viewAs: { name: "wanjian" },
		forced: true,
		locked: false,
		filter(event, player) {
			if (event.name === "chooseToUse") {
				return player.countCards("hs") > 1 && !player.hasSkill("sbluanji_used");
			}
			const evt = event.getParent(2);
			return (
				evt.name === "wanjian" &&
				evt.getParent().player === player &&
				event.player !== player &&
				player.getHistory("gain", evt => {
					return evt.getParent(2).name === "sbluanji";
				}).length < 3
			);
		},
		filterCard: true,
		selectCard: 2,
		position: "hs",
		prompt: "将两张手牌当【万箭齐发】使用",
		check(card) {
			const player = _status.event.player;
			const targets = game.filterPlayer(current => {
				return player.canUse("wanjian", current);
			});
			let num = 0;
			for (const target of targets) {
				let eff = get.sgn(get.effect(target, { name: "wanjian" }, player, player));
				if (target.hp === 1) {
					eff *= 1.5;
				}
				if (get.attitude(player, target) === 0 || target.group === "qun") {
					eff += 0.5;
				}
				num += eff;
			}
			if (!player.needsToDiscard(-1)) {
				if (targets.length >= 7) {
					if (num < 1) {
						return 0;
					}
				} else if (targets.length >= 5) {
					if (num < 0.5) {
						return 0;
					}
				}
			}
			return 6 - get.value(card);
		},
		async content(event, trigger, player) {
			await player.draw();
		},
		async precontent(event, trigger, player) {
			player.addTempSkill("sbluanji_used", "phaseUseAfter");
		},
		ai: {
			threaten: 1.6,
		},
		subSkill: { used: { charlotte: true } },
	},
	sbxueyi: {
		audio: 2,
		trigger: { player: "useCardToTargeted" },
		filter(event, player) {
			return player.hasZhuSkill("sbxueyi") && event.target !== player && event.target.group === "qun";
		},
		zhuSkill: true,
		forced: true,
		usable: 2,
		logTarget: "target",
		async content(event, trigger, player) {
			await player.draw();
		},
		mod: {
			maxHandcard(player, num) {
				if (player.hasZhuSkill("sbxueyi")) {
					return num + 2 * game.countPlayer(current => player !== current && current.group === "qun");
				}
			},
		},
		ai: {
			effect: {
				player_use(card, player, target) {
					if (player !== target && target && target.group === "qun" && player.hasZhuSkill("sbxueyi") && player.countSkill("sbxueyi") < 2) {
						return [1, 0.6];
					}
				},
			},
		},
	},
};

export const translate = {
	sb_yuanshao_prefix: "谋",
	sb_yuanshao: "谋袁绍",
	sbluanji: "乱击",
	sbluanji_info: "①出牌阶段限一次。你可以将两张手牌当【万箭齐发】使用。②每回合限三次，当其他角色因响应你使用的【万箭齐发】而打出【闪】时，你摸一张牌。",
	sbxueyi: "血裔",
	sbxueyi_info: "主公技，锁定技。①你的手牌上限+2X（X为场上其他群势力角色数）。②每回合限两次，当你使用牌指定其他群势力角色为目标后，你摸一张牌。",
	"#sbluanji1": "与我袁本初为敌，下场只有一个！",
	"#sbluanji2": "弓弩手，乱箭齐下，射杀此贼！",
	"#sbxueyi1": "四世三公之贵，岂是尔等寒门可及？",
	"#sbxueyi2": "吾袁门名冠天下，何须奉天子为傀？",
	"#sb_yuanshao:die": "我不可能输给曹阿瞒，不可能！",
};

export const characterTitle = {
	sb_yuanshao: "高贵的名门",
};

export const rank = "c";

export const rarity = "junk";
