import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	sb_caoren: {
		sex: "male",
		group: "wei",
		hp: 4,
		maxHp: 4,
		hujia: 2,
		skills: ["sbjushou", "sbjiewei"],
	},
};

export const skill = {
	//曹仁
	sbjushou: {
		audio: 3,
		enable: "phaseUse",
		usable: 1,
		filter(event, player) {
			return !player.isTurnedOver();
		},
		filterCard: true,
		selectCard: [1, 2],
		check(card) {
			if (ui.selected.cards.length + _status.event.player.hujia >= 5) {
				return 0;
			}
			return 6.5 - get.value(card);
		},
		position: "he",
		logAudio: () => 1,
		group: ["sbjushou_damage", "sbjushou_draw"],
		async content(event, trigger, player) {
			const { cards } = event;
			await player.turnOver();
			await player.changeHujia(cards.length, null, true);
		},
		ai: {
			order: 5,
			result: {
				player: 1,
			},
		},
		subSkill: {
			damage: {
				audio: "sbjushou2.mp3",
				trigger: {
					player: "damageEnd",
				},
				filter(event, player) {
					return player.isTurnedOver();
				},
				direct: true,
				async content(event, trigger, player) {
					const { control } = await player
						.chooseControl({
							controls: ["翻面", "获得1点护甲", "cancel2"],
							prompt: get.prompt("sbjushou"),
							prompt2: "选择一项",
							ai: () => (player.hujia >= 3 ? 0 : 1),
						})
						.forResult();
					if (control === "cancel2") {
						return;
					}
					player.logSkill("sbjushou_damage");
					if (control === "翻面") {
						await player.turnOver();
					} else {
						await player.changeHujia(1, null, true);
					}
				},
				ai: {
					effect: {
						target(card, player, target) {
							if (!target.isTurnedOver()) {
								return;
							}
							if (!get.tag(card, "damage")) {
								return;
							}
							if (player.hasSkillTag("jueqing", false, target)) {
								return [1, -2];
							}
							if (
								(card.name === "sha" && !player.hasSkill("jiu")) ||
								target.hasSkillTag("filterDamage", null, {
									player,
									card,
								})
							) {
								return 0.1;
							}
						},
					},
				},
			},
			draw: {
				audio: "sbjushou3.mp3",
				trigger: { player: "turnOverAfter" },
				forced: true,
				locked: false,
				filter(event, player) {
					return !player.isTurnedOver() && player.hujia > 0;
				},
				async content(event, trigger, player) {
					await player.draw(player.hujia);
				},
			},
		},
	},
	sbjiewei: {
		audio: 2,
		enable: "phaseUse",
		usable: 1,
		filter(event, player) {
			return player.hujia > 0;
		},
		filterTarget(card, player, target) {
			return target !== player && target.countCards("h");
		},
		async content(event, trigger, player) {
			const { target } = event;
			const changeHujiaEvent = player.changeHujia(-1);
			const gainEvent = player.gainPlayerCard({
				target,
				position: "h",
				visible: true,
				forced: true,
				ai: button => get.value(button.link, _status.event.target),
			});
			await changeHujiaEvent;
			await gainEvent;
		},
		ai: {
			combo: "sbjushou",
			order: 8,
			result: {
				player(player, target) {
					return player.hujia - 3.6;
				},
				target: -1,
			},
		},
	},
};

export const translate = {
	sb_caoren_prefix: "谋",
	sb_caoren: "谋曹仁",
	sbjushou: "据守",
	sbjushou_info: "①出牌阶段限一次。若你的武将牌正面朝上，你可以弃置至多两张牌，然后你翻面并获得等量护甲。②当你受到伤害后，若你的武将牌背面朝上，你可以选择一项：1.翻面；2.获得1点护甲。③当你翻面后，若你的武将牌正面朝上，你摸X张牌（X为你的护甲数）。",
	sbjiewei: "解围",
	sbjiewei_info: "出牌阶段限一次。你可以失去1点护甲并选择一名其他角色。你观看其手牌并获得其中一张。",
	"#sbjushou1": "白马沉河共歃誓，怒涛没城亦不悔！",
	"#sbjushou2": "汉水溢流断归路，守城之志穷且坚！",
	"#sbjushou3": "山水速疾来去易，襄樊镇固永难开！",
	"#sbjiewei1": "同袍之谊，断不可弃之！",
	"#sbjiewei2": "贼虽势盛，若吾出马，亦可解之。",
	"#sb_caoren:die": "吾身可殉，然襄樊之地万不可落于吴蜀之手……",
};

export const characterTitle = {
	sb_caoren: "固若金汤",
};

export const rank = "bm";

export const rarity = "junk";
