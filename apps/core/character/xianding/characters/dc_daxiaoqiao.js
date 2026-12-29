import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	dc_daxiaoqiao: {
		sex: "female",
		group: "wu",
		hp: 3,
		skills: ["dcxingwu", "dcluoyan"],
		tempname: ["daxiaoqiao"],
		names: "桥|null-桥|null",
		dieAudios: ["daxiaoqiao"],
	},
};

export const skill = {
	//十周年二乔
	dcxingwu: {
		intro: {
			content: "expansion",
			markcount: "expansion",
			onunmark(storage, player) {
				player.removeAdditionalSkill("dcluoyan");
			},
		},
		onremove(player, skill) {
			const cards = player.getExpansions(skill);
			if (cards.length) {
				player.loseToDiscardpile({ cards });
			}
		},
		audio: "xingwu",
		trigger: { player: "phaseDiscardBegin" },
		filter(event, player) {
			return player.hasCards("h");
		},
		direct: true,
		async content(event, trigger, player) {
			const goon = player.needsToDiscard() || player.getExpansions("dcxingwu").length === 2;
			const cardResult = await player
				.chooseCard({
					position: "h",
					prompt: get.prompt("dcxingwu"),
					prompt2: "将一张手牌作为“舞”置于武将牌上",
					ai: card => {
						const suits = player.getExpansions("dcxingwu").map(card => get.suit(card));
						const multiplier = suits.includes(get.suit(card)) ? 1 : 2;
						return ((goon ? 20 : 7) - get.value(card)) * multiplier;
					},
				})
				.forResult();
			if (cardResult.bool) {
				player.logSkill("dcxingwu");
				await player.addToExpansion({
					cards: cardResult.cards,
					source: player,
					animate: "give",
					gaintag: ["dcxingwu"],
				});
			}
			await game.delayx();
			const expansionCards = player.getExpansions("dcxingwu");
			if (expansionCards.length <= 2) {
				return;
			}

			const buttonResult = await player
				.chooseButton({
					createDialog: ["是否移去三张“舞”并发射核弹？", expansionCards],
					selectButton: 3,
					ai: () => (game.hasPlayer(current => get.attitude(player, current) < 0) ? 1 : 0),
				})
				.forResult();
			if (!buttonResult.bool) {
				return;
			}

			const cards = buttonResult.links;
			const suits = cards.map(card => get.suit(card)).unique();
			const sizes = ["<span class='texiaotext' style='color:#66FF00'>小型</span>", "<span class='texiaotext' style='color:#6666FF'>中型</span>", "<span class='texiaotext' style='color:#FF0000'>巨型</span>"];
			const targetResult = await player
				.chooseTarget({
					prompt: `请选择${sizes[suits.length - 1]}核弹的投射的目标（伤害：${suits.length}点）`,
					filterTarget: lib.filter.notMe,
					forced: true,
					ai: target => {
						let multiplier = target.sex === "male" ? 1.5 : 1;
						multiplier *= 1.2;
						if (get.mode() === "identity" && player.identity === "fan" && target.isZhu) {
							multiplier *= 3;
						}
						return -get.attitude(player, target) * multiplier * Math.max(1, target.countCards("e"));
					},
				})
				.forResult();
			if (!targetResult.bool) {
				return;
			}

			const target = targetResult.targets[0];
			await player.loseToDiscardpile({ cards });
			player.logSkill("dcxingwu", target);
			await player.discardPlayerCard({
				target,
				position: "e",
				selectButton: target.countCards("e"),
				forced: true,
			});
			await target.damage(target.sex === "female" ? 1 : suits.length);
		},
	},
	dcluoyan: {
		derivation: ["retianxiang", "liuli"],
		init(player) {
			if (player.getExpansions("dcxingwu").length) {
				player.addAdditionalSkill("dcluoyan", ["retianxiang", "liuli"]);
			} else {
				player.removeAdditionalSkill("dcluoyan");
			}
		},
		onremove(player) {
			player.removeAdditionalSkill("dcluoyan");
		},
		trigger: { player: ["loseAfter", "loseAsyncAfter", "addToExpansionAfter"] },
		filter(event, player) {
			const cards = player.getExpansions("dcxingwu");
			const skills = player.additionalSkills.dcluoyan;
			return !((cards.length && skills && skills.length) || (!cards.length && (!skills || !skills.length)));
		},
		forced: true,
		silent: true,
		async content(event, trigger, player) {
			lib.skill.dcluoyan.init(player, "dcluoyan");
		},
		ai: {
			combo: "dcxingwu",
		},
	},
	retianxiang_daxiaoqiao: {
		audio: "tianxiang_daxiaoqiao",
		inherit: "retianxiang",
	},
};

export const translate = {
	dc_daxiaoqiao: "新杀大乔小乔",
	dc_daxiaoqiao_prefix: "新杀",
	dcxingwu: "星舞",
	dcxingwu_info: "弃牌阶段开始时，你可以将一张手牌置于武将牌上，称为“星舞”。若你的“星舞”牌达到三张，则你可移去三张“星舞”，弃置一名其他角色装备区里的所有牌，然后对其造成X点伤害（X为移去的“星舞”牌的花色数，若为女性角色则改为1点伤害）。",
	dcluoyan: "落雁",
	dcluoyan_info: `锁定技，若你有“星舞”牌，你视为拥有技能${get.poptip("retianxiang")}和${get.poptip("liuli")}。`,
};

export const characterTitle = {
	dc_daxiaoqiao: "江东之花",
};

export const rank = "am";

export const rarity = "rare";
