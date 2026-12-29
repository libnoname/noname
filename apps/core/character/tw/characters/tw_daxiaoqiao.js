import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	tw_daxiaoqiao: {
		sex: "female",
		group: "wu",
		hp: 3,
		skills: ["twxingwu", "twpingting"],
		tempname: ["daxiaoqiao"],
		names: "桥|null-桥|null",
		dieAudios: ["daxiaoqiao"],
	},
};

export const skill = {
	//大小乔
	twxingwu: {
		audio: "xingwu",
		trigger: { player: "phaseDiscardBegin" },
		filter(event, player) {
			return player.hasCards("he");
		},
		async cost(event, trigger, player) {
			const shouldPlace = player.needsToDiscard() || player.getExpansions("twxingwu").length > 1;
			event.result = await player
				.chooseCard({
					position: "he",
					prompt: get.prompt(event.skill),
					prompt2: "将一张牌置于武将牌上作为“星舞”",
					ai: card => {
						if (shouldPlace) {
							return 20 - get.value(card);
						}
						return 7 - get.value(card);
					},
				})
				.forResult();
		},
		async content(event, trigger, player) {
			await player.addToExpansion({
				cards: event.cards,
				source: player,
				animate: "give",
				gaintag: ["twxingwu"],
			});
			await game.delayx();
			if (player.getExpansions("twxingwu").length < 3 || !game.hasPlayer(current => current !== player)) {
				return;
			}
			const shouldLaunch = game.hasPlayer(current => get.damageEffect(current, player, player) < 0);
			const buttonResult = await player
				.chooseButton({
					createDialog: ["是否移去三张“星舞”牌并发射核弹？", player.getExpansions("twxingwu")],
					selectButton: 3,
					ai: () => (shouldLaunch ? 1 : 0),
				})
				.forResult();
			if (!buttonResult.bool) {
				return;
			}
			await player.loseToDiscardpile({ cards: buttonResult.links });
			const targetResult = await player
				.chooseTarget({
					prompt: "星舞：选择一名其他角色",
					prompt2: "弃置其装备区内的所有牌。然后对其造成2点伤害（若其性别包含女性则改为1点）",
					forced: true,
					filterTarget: lib.filter.notMe,
					ai: target => get.damageEffect(target, player, player) * Math.sqrt(4 + target.countCards("e", card => get.value(card, target) > 0)) * (target.hasSex("female") ? 1 : 2),
				})
				.forResult();
			if (!targetResult.bool || !targetResult.targets?.length) {
				return;
			}
			const target = targetResult.targets[0];
			player.line(target, "green");
			const num = target.countCards("e");
			if (num) {
				await player.discardPlayerCard({
					target,
					position: "e",
					selectButton: num,
					forced: true,
				});
			}
			await target.damage(target.hasSex("female") ? 1 : 2);
		},
		intro: {
			content: "expansion",
			markcount: "expansion",
			onunmark(storage, player) {
				if (player.hasSkill("twpingting")) {
					return;
				}
				player.removeAdditionalSkill("twpingting");
			},
		},
		onremove(player, skill) {
			if (player.hasSkill("twpingting")) {
				return;
			}
			const cards = player.getExpansions(skill);
			if (cards.length) {
				player.loseToDiscardpile({ cards });
			}
		},
	},
	twpingting: {
		trigger: { global: ["roundStart", "dying"] },
		init(player, skill) {
			if (player.getExpansions("twxingwu").length) {
				player.addAdditionalSkill(skill, ["tianxiang", "liuli"]);
			} else {
				player.removeAdditionalSkill(skill);
			}
		},
		filter(event, player) {
			if (event.name === "dying") {
				return player === _status.currentPhase && event.player !== player;
			}
			return true;
		},
		forced: true,
		group: "twpingting_update",
		derivation: ["tianxiang", "liuli"],
		async content(event, trigger, player) {
			await player.draw();
			const result = await player
				.chooseCard({
					position: "he",
					prompt: "娉婷：将一张牌置于武将牌上，称为“星舞”",
					forced: true,
					ai: card => -get.value(card),
				})
				.forResult();
			if (result.bool) {
				await player.addToExpansion({
					cards: result.cards,
					source: player,
					animate: "give",
					gaintag: ["twxingwu"],
				});
			}
		},
		onremove(player, skill) {
			if (player.hasSkill("twxingwu")) {
				return;
			}
			const cards = player.getExpansions(skill);
			if (cards.length) {
				player.loseToDiscardpile({ cards });
			}
		},
		subSkill: {
			update: {
				trigger: { player: ["loseAfter", "loseAsyncAfter", "addToExpansionAfter"] },
				filter(event, player) {
					const cards = player.getExpansions("twxingwu");
					const skills = player.additionalSkills.twpingting;
					return !((cards.length && skills && skills.length) || (!cards.length && (!skills || !skills.length)));
				},
				forced: true,
				silent: true,
				async content(event, trigger, player) {
					lib.skill.twpingting.init(player, "twpingting");
				},
			},
		},
	},
	tianxiang_daxiaoqiao: { audio: 2, inherit: "tianxiang" },
	liuli_daxiaoqiao: { audio: 2, inherit: "liuli" },
};

export const translate = {
	tw_daxiaoqiao: "TW大乔小乔",
	tw_daxiaoqiao_prefix: "TW",
	twxingwu: "星舞",
	twxingwu_info: "弃牌阶段开始时，你可以将一张牌置于武将牌上，称为“星舞”。然后你可移去三张“星舞”，弃置一名其他角色装备区里的所有牌，然后对其造成2点伤害（若其性别包含女性则改为1点伤害）。",
	twpingting: "娉婷",
	twpingting_info: `锁定技。①每轮开始时或其他角色于你的回合内进入濒死状态时，你摸一张牌并将一张牌置于武将牌上，称为“星舞”。②若你有“星舞”，你视为拥有${get.poptip("tianxiang")}和${get.poptip("liuli")}。`,
	"#liuli_daxiaoqiao1": "不懂得怜香惜玉么~",
	"#liuli_daxiaoqiao2": "呵呵，交给你啦~",
};

export const characterTitle = {
	tw_daxiaoqiao: "江东之花",
};

export const rank = "ap";

export const rarity = "legend";
