import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	tw_puyangxing: {
		sex: "male",
		group: "wu",
		hp: 4,
		skills: ["twzhengjian", "twzhongchi"],
		names: "濮阳|兴",
	},
};

export const skill = {
	//濮阳兴
	twzhengjian: {
		audio: 2,
		trigger: {
			global: "phaseBefore",
			player: "enterGame",
		},
		forced: true,
		locked: false,
		filter(event, player) {
			if (event.name === "phase" && game.phaseNumber !== 0) {
				return false;
			}
			return !player.hasSkill("twzhengjian_eff0") && !player.hasSkill("twzhengjian_eff1");
		},
		async content(event, trigger, player) {
			const result = await player
				.chooseControl({
					prompt: "征建：请选择一种效果",
					choiceList: ["令“出牌阶段内未使用过非基本牌”的其他角色受到惩罚", "令“出牌阶段内未得到过牌”的其他角色受到惩罚"],
					ai: () => (Math.random() <= 0.5 ? 0 : 1),
				})
				.forResult();
			player.addSkill(`twzhengjian_eff${result.index}`);
			game.log(player, "获得了", "#g【征建】", "的", `#y效果${get.cnNumber(result.index + 1, true)}`);
			await game.delayx();
		},
		onremove: true,
		subSkill: {
			eff0: {
				audio: "twzhengjian",
				trigger: { global: "phaseUseEnd" },
				forced: true,
				charlotte: true,
				marktext: "建",
				mark: true,
				filter(event, player) {
					if (event.player === player || event._twzhengjian || !event.player.isIn()) {
						return false;
					}
					if (event.player.hasHistory("useCard", evt => evt.getParent("phaseUse") === event && get.type(evt.card) !== "basic")) {
						return false;
					}
					return player.storage.twzhengjian || event.player.hasCards("he");
				},
				logTarget: "player",
				async content(event, trigger, player) {
					trigger._twzhengjian = true;
					const target = trigger.player;
					let result;
					if (player.storage.twzhengjian) {
						result = await player
							.chooseBool({
								prompt: `征建：是否对${get.translation(target)}造成1点伤害？`,
								ai: () => _status.event.goon,
							})
							.set("goon", get.damageEffect(target, player, _status.event.player) > 0)
							.forResult();
					} else {
						result = await target
							.chooseCard({
								position: "he",
								forced: true,
								prompt: `交给${get.translation(player)}一张牌`,
							})
							.forResult();
					}
					if (result.bool) {
						if (result.cards?.length) {
							const giveEvent = target.give(result.cards, player);
							giveEvent.type = "twzhengjian";
							await giveEvent;
						} else {
							await target.damage();
						}
					}
					const changeResult = await player
						.chooseBool({
							prompt: "是否变更【征建】的效果？",
							ai: () => Math.random() > 0.5,
						})
						.forResult();
					if (changeResult.bool) {
						player.removeSkill("twzhengjian_eff0");
						player.addSkill("twzhengjian_eff1");
						game.log(player, "将", "#g【征建】", "的效果变更为", "#y效果二");
					}
				},
				intro: {
					content(storage, player) {
						if (player.storage.twzhengjian) {
							return "其他角色的出牌阶段结束时，若其本阶段内未使用过非基本牌，则你可对其造成1点伤害，然后你可失去此效果并获得〖征建〗的效果二。";
						}
						return "其他角色的出牌阶段结束时，若其本阶段内未使用过非基本牌，则其须交给你一张牌，然后你可失去此效果并获得〖征建〗的效果二。";
					},
				},
			},
			eff1: {
				audio: "twzhengjian",
				trigger: { global: "phaseUseEnd" },
				forced: true,
				charlotte: true,
				marktext: "征",
				mark: true,
				filter(event, player) {
					if (event.player === player || event._twzhengjian || !event.player.isIn()) {
						return false;
					}
					if (event.player.hasHistory("gain", evt => evt.getParent("phaseUse") === event)) {
						return false;
					}
					return player.storage.twzhengjian || event.player.hasCards("he");
				},
				logTarget: "player",
				async content(event, trigger, player) {
					trigger._twzhengjian = true;
					const target = trigger.player;
					let result;
					if (player.storage.twzhengjian) {
						result = await player
							.chooseBool({
								prompt: `征建：是否对${get.translation(target)}造成1点伤害？`,
								ai: () => _status.event.goon,
							})
							.set("goon", get.damageEffect(target, player, _status.event.player) > 0)
							.forResult();
					} else {
						result = await target
							.chooseCard({
								position: "he",
								forced: true,
								prompt: `交给${get.translation(player)}一张牌`,
							})
							.forResult();
					}
					if (result.bool) {
						if (result.cards?.length) {
							const giveEvent = target.give(result.cards, player);
							giveEvent.type = "twzhengjian";
							await giveEvent;
						} else {
							await target.damage();
						}
					}
					const changeResult = await player
						.chooseBool({
							prompt: "是否变更【征建】的效果？",
							ai: () => Math.random() > 0.5,
						})
						.forResult();
					if (changeResult.bool) {
						player.removeSkill("twzhengjian_eff1");
						player.addSkill("twzhengjian_eff0");
						game.log(player, "将", "#g【征建】", "的效果变更为", "#y效果一");
					}
				},
				intro: {
					content(storage, player) {
						if (player.storage.twzhengjian) {
							return "其他角色的出牌阶段结束时，若其本阶段内未得到过牌，则你可对其造成1点伤害，然后你可失去此效果并获得〖征建〗的效果一。";
						}
						return "其他角色的出牌阶段结束时，若其本阶段内未得到过牌，则其须交给你一张牌，然后你可失去此效果并获得〖征建〗的效果一。";
					},
				},
			},
		},
	},
	twzhongchi: {
		audio: 2,
		trigger: {
			player: "gainAfter",
			global: "loseAsyncAfter",
		},
		forced: true,
		limited: true,
		skillAnimation: true,
		animationColor: "wood",
		filter(event, player) {
			if (player.storage.twzhengjian || !player.hasSkill("twzhengjian", null, null, false) || !event.getg(player).length) {
				return false;
			}
			const num1 = game.countPlayer2();
			const list = [];
			player.getAllHistory("gain", evt => {
				if (evt.type === "twzhengjian") {
					list.add(evt.source);
				}
			});
			return list.length >= Math.ceil(num1 / 2);
		},
		async content(event, trigger, player) {
			player.awakenSkill(event.name);
			await player.recover(2);
			player.addSkill("twzhongchi_effect");
			player.storage.twzhengjian = true;
			await game.delayx();
		},
		subSkill: {
			effect: {
				audio: "twzhongchi",
				mark: true,
				marktext: "斥",
				intro: { content: "受到渠道为【杀】的伤害+1" },
				trigger: { player: "damageBegin1" },
				forced: true,
				filter(event, player) {
					return event.card && event.card.name === "sha";
				},
				async content(event, trigger, player) {
					trigger.num++;
				},
			},
		},
		ai: {
			combo: "twzhengjian",
		},
	},
};

export const translate = {
	tw_puyangxing: "濮阳兴",
	twzhengjian: "征建",
	twzhengjian_info: `游戏开始时，你选择获得一项效果：⒈其他角色的出牌阶段结束时，若其本阶段内未使用过非基本牌，则其须交给你一张牌，然后你可失去此效果并获得${get.poptip("twzhengjian")}的效果二。⒉其他角色的出牌阶段结束时，若其本阶段内未得到过牌，则其须交给你一张牌，然后你可失去此效果并获得${get.poptip("twzhengjian")}的效果一。`,
	twzhongchi: "众斥",
	twzhongchi_info: `锁定技，限定技，当你因${get.poptip("twzhengjian")}而得到牌后，若已经有至少X名角色因${get.poptip("twzhengjian")}而交给你过牌（X为游戏人数的一半且向上取整），则你回复2点体力，且于本局游戏内受到渠道为【杀】的伤害+1，且你将${get.poptip("twzhengjian")}中的“其须交给你一张牌”改为“你可对其造成1点伤害”。`,
	"#twzhengjian1": "兵民协力，不日定可竣工！",
	"#twzhengjian2": "再不竣工，教你尸骨来填！",
	"#twzhongchi1": "徒增民怨，兴有负诸公……",
	"#twzhongchi2": "昔日若听诸位之言，何有今日之果……",
	"#tw_puyangxing:die": "纳馋结党，皆是吾之过矣……",
};

export const characterTitle = {
	tw_puyangxing: "协邪肆民",
};

export const rank = "bp";

export const rarity = "rare";
