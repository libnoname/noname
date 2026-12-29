import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	sb_zhangjiao: {
		sex: "male",
		group: "qun",
		hp: 3,
		skills: ["sbleiji", "sbguidao", "sbhuangtian"],
		isZhugong: true,
	},
};

export const skill = {
	//张角
	sbleiji: {
		audio: 2,
		enable: "phaseUse",
		filter(event, player) {
			return player.countMark("sbguidao") >= 4;
		},
		filterTarget: lib.filter.notMe,
		async content(event, trigger, player) {
			player.removeMark("sbguidao", 4);
			await event.target.damage({ nature: "thunder" });
		},
		ai: {
			combo: "sbguidao",
			order: 9,
			result: {
				target(player, target) {
					return get.damageEffect(target, player, target, "thunder");
				},
			},
		},
	},
	sbguidao: {
		audio: 2,
		trigger: {
			global: ["phaseBefore", "damageEnd"],
			player: "enterGame",
		},
		forced: true,
		locked: false,
		group: "sbguidao_defend",
		filter(event, player) {
			if (player.hasSkill("sbguidao_banned") || player.countMark("sbguidao") >= 8) {
				return false;
			}
			if (event.name === "damage") {
				return event.hasNature();
			}
			return event.name !== "phase" || game.phaseNumber === 0;
		},
		async content(event, trigger, player) {
			const gain = trigger.name === "damage" ? 2 : 6;
			const num = Math.min(8 - player.countMark("sbguidao"), gain);
			player.addMark("sbguidao", num);
		},
		marktext: "兵",
		intro: {
			name: "道兵",
			name2: "道兵",
			content: "共有$枚“道兵”",
		},
		subSkill: {
			defend: {
				audio: "sbguidao",
				trigger: { player: "damageBegin4" },
				filter(event, player) {
					return player.countMark("sbguidao") >= 2;
				},
				prompt2: "弃2枚“道兵”，防止伤害",
				check(event, player) {
					return event.num >= 2 || player.hp <= event.num;
				},
				async content(event, trigger, player) {
					trigger.cancel();
					player.removeMark("sbguidao", 2);
					if (player !== _status.currentPhase) {
						player.addTempSkill("sbguidao_banned", { player: "phaseBegin" });
					}
				},
			},
			banned: {
				charlotte: true,
				mark: true,
				marktext: '<span style="text-decoration: line-through;">道</span>',
				intro: { content: "孩子们，我不能获得道兵了" },
			},
		},
	},
	sbhuangtian: {
		audio: 2,
		trigger: {
			player: "phaseBegin",
		},
		forced: true,
		zhuSkill: true,
		group: "sbhuangtian_mark",
		filter(event, player) {
			if (player.phaseNumber > 1 || game.phaseNumber > 1) {
				return false;
			}
			if (!player.hasZhuSkill("sbhuangtian")) {
				return false;
			}
			return (
				!game.hasPlayer(current => current.hasCards("hej", "taipingyaoshu")) &&
				!Array.from(ui.cardPile.childNodes)
					.concat(Array.from(ui.discardPile.childNodes))
					.concat(Array.from(ui.ordering.childNodes))
					.map(i => i.name)
					.includes("taipingyaoshu")
			);
		},
		async content(event, trigger, player) {
			if (!lib.inpile.includes("taipingyaoshu")) {
				lib.inpile.push("taipingyaoshu");
			}
			const card = game.createCard2("taipingyaoshu", "heart", 3);
			if (!card) {
				return;
			}
			await player.equip(card);
		},
		subSkill: {
			mark: {
				audio: "sbhuangtiang",
				trigger: { global: "damageSource" },
				forced: true,
				zhuSkill: true,
				filter(event, player) {
					if (!player.hasZhuSkill("sbhuangtian") || !player.hasSkill("sbguidao", null, false, false)) {
						return false;
					}
					if (!event.source || player === event.source || event.source.group !== "qun") {
						return false;
					}
					if (player.hasSkill("sbguidao") && player.countMark("sbguidao") >= 8) {
						return false;
					}
					if (player.countMark("sbhuangtian_count") >= 4) {
						return false;
					}
					return true;
				},
				async content(event, trigger, player) {
					const num = Math.min(8 - player.countMark("sbhuangtian_count"), 2);
					player.addMark("sbguidao", num);
					player.addTempSkill("sbhuangtian_count", "roundStart");
					player.addMark("sbhuangtian_count", num, false);
				},
			},
			count: { onremove: true },
		},
	},
};

export const translate = {
	sb_zhangjiao_prefix: "谋",
	sb_zhangjiao: "谋张角",
	sbleiji: "雷击",
	sbleiji_info: "出牌阶段，你可以选择一名其他角色并弃4枚“道兵”，对其造成1点雷电伤害。",
	sbguidao: "鬼道",
	sbguidao_info: "①游戏开始时/一名角色受到属性伤害后，你获得6/2枚“道兵”（标记上限为8）。②当你受到伤害时，你可以弃2枚“道兵”并防止此伤害。然后若当前回合角色不为你，〖鬼道①〗于你下回合开始前无效。",
	sbhuangtian: "黄天",
	sbhuangtian_info: `主公技，锁定技。①回合开始时，若本回合为你的第一个回合且游戏轮数为1，且游戏内没有【太平要术】，你装备【太平要术】。②其他群势力角色造成伤害后，若你拥有${get.poptip("sbguidao")}，你获得2枚“道兵”（每轮你至多以此法获得4枚“道兵”）。`,
	"#sbleiji1": "云涌风起，雷电聚集！",
	"#sbleiji2": "乾坤无极，风雷受命！",
	"#sbguidao1": "世间万法，殊途同归！",
	"#sbguidao2": "从无邪恶之法，唯有作恶之人！",
	"#sbhuangtian1": "汝等既顺黄天，当应天公之命！",
	"#sbhuangtian2": "黄天佑我，道兵显威！",
	"#sb_zhangjiao:die": "只叹未能覆汉，徒失天时……",
};

export const characterTitle = {
	sb_zhangjiao: "驱雷掣电",
};

export const rank = "bm";

export const rarity = "rare";
