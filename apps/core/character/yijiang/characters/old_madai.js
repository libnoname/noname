import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	old_madai: {
		sex: "male",
		group: "shu",
		hp: 4,
		skills: ["mashu", "qianxi"],
	},
};

export const skill = {
	qianxi: {
		audio: 2,
		trigger: { player: "phaseZhunbeiBegin" },
		preHidden: true,
		async content(event, trigger, player) {
			await player.draw();
			let result = await player
				.chooseToDiscard({
					position: "he",
					forced: true,
					ai(card) {
						const player = get.player();
						if (get.color(card, player)) {
							return 7 - get.value(card, player);
						}
						return 4 - get.value(card, player);
					},
				})
				.forResult();
			if (!result.bool || !result.cards?.length || !game.hasPlayer(current => current != player && get.distance(player, current) <= 1)) {
				return;
			}
			const color = get.color(result.cards[0], result.cards[0].original === "h" ? player : false);
			result = await player
				.chooseTarget({
					filterTarget(card, player, target) {
						return player !== target && get.distance(player, target) <= 1;
					},
					forced: true,
					ai(target) {
						return -get.attitude(_status.event.player, target);
					},
				})
				.forResult();
			if (result.bool && result.targets?.length) {
				result.targets[0].storage.qianxi2 = color;
				player.line(result.targets, "green");
				result.targets[0].addTempSkill("qianxi2");
				result.targets[0].markSkill("qianxi2");
			}
		},
		ai: {
			directHit_ai: true,
			skillTagFilter(player, tag, arg) {
				if (tag !== "directHit_ai" || !arg.target.hasSkill("qianxi2")) {
					return false;
				}
				if (arg.card.name == "sha") {
					return (
						arg.target.storage.qianxi2 == "red" &&
						(!arg.target.hasSkillTag(
							"freeShan",
							false,
							{
								player: player,
								card: arg.card,
								type: "use",
							},
							true
						) ||
							player.hasSkillTag("unequip", false, {
								name: arg.card ? arg.card.name : null,
								target: arg.target,
								card: arg.card,
							}) ||
							player.hasSkillTag("unequip_ai", false, {
								name: arg.card ? arg.card.name : null,
								target: arg.target,
								card: arg.card,
							}))
					);
				}
				return arg.target.storage.qianxi2 == "black";
			},
		},
	},
	qianxi2: {
		//trigger:{global:'phaseAfter'},
		forced: true,
		mark: true,
		audio: false,
		sourceSkill: "qianxi",
		async content(event, trigger, player) {
			player.removeSkill("qianxi2");
			delete player.storage.qianxi2;
		},
		mod: {
			cardEnabled2(card, player) {
				if (get.color(card) == player.storage.qianxi2 && get.position(card) == "h") {
					return false;
				}
			},
		},
		intro: {
			content(color) {
				return "不能使用或打出" + get.translation(color) + "的手牌";
			},
		},
	},
};

export const translate = {
	old_madai: "马岱",
	qianxi: "潜袭",
	qianxi2: "潜袭",
	qianxi2_bg: "袭",
	qianxi_info: "准备阶段，你可以摸一张牌，并弃置一张牌，然后令一名距离为1的角色不能使用或打出与你弃置的牌颜色相同的手牌直到回合结束。",
	"#qianxi1": "喊什么喊？我敢杀你！",
	"#qianxi2": "笑什么笑？叫你得意！",
	"#old_madai:die": "我怎么会死在这里……",
};

export const characterTitle = {
	old_madai: "临危受命",
};

export const rank = "c";

export const rarity = "junk";
