import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	o_gaoshun: {
		sex: "male",
		group: "qun",
		hp: 4,
		skills: ["mbjiren", "mbjuezhi"],
	},
};

export const skill = {
	//缘高顺
	mbjiren: {
		audio: 2,
		limited: true,
		skillAnimation: true,
		animationColor: "soil",
		enable: "phaseUse",
		manualConfirm: true,
		async content(event, trigger, player) {
			player.awakenSkill(event.name);
			game.addGlobalSkill(`${event.name}_global`);
		},
		subSkill: {
			global: {
				mod: {
					playerEnabled(card, player, target) {
						if (get.subtype(card) != "equip1" && player == target) {
							return false;
						}
					},
				},
			},
		},
		ai: {
			order: 1,
			result: {
				player: 1,
			},
		},
	},
	mbjuezhi: {
		audio: 4,
		enable: "phaseUse",
		filter(event, player) {
			return player.getStorage("mbjuezhi_used").length < 2;
		},
		chooseButton: {
			dialog(event, player) {
				const list = [
					[`nodamage`, `摸两张牌，视为使用一张【决斗】，然后弃置手牌中所有非伤害牌`],
					["damage", "摸两张牌，然后回复1点体力并弃置手牌中所有伤害牌"],
				];
				return ui.create.dialog("决止", [list, "textbutton"], "hidden");
			},
			check(button) {
				return Math.random() + (button.link == "damage" && get.player().isDamaged() ? 1 : 0);
			},
			filter(button) {
				return !get.player().getStorage("mbjuezhi_used").includes(button.link);
			},
			backup(links, player) {
				return {
					audio: "mbjuezhi",
					choice: links[0],
					logAudio: (event, player) => {
						const control = get.info("mbjuezhi_backup")?.choice;
						return control == "damage" ? ["mbjuezhi3.mp3", "mbjuezhi4.mp3"] : 2;
					},
					async content(event, trigger, player) {
						const { choice } = get.info(event.name);
						player.addTempSkill("mbjuezhi_used", "phaseChange");
						player.markAuto("mbjuezhi_used", choice);
						await player.draw(2);
						if (choice == "nodamage") {
							const card = get.autoViewAs({ name: "juedou", isCard: true });
							if (player.hasUseTarget(card, true, false)) {
								await player.chooseUseTarget(card, false);
							}
							await player.modedDiscard(player.getCards("h", card => !get.is.damageCard(card, true)));
						} else if (choice == "damage") {
							await player.recover();
							await player.modedDiscard(player.getCards("h", card => get.is.damageCard(card, true)));
						}
					},
				};
			},
		},
		ai: {
			order: 1,
			result: {
				player: 1,
			},
		},
		subSkill: {
			backup: {},
			used: {
				charlotte: true,
				onremove: true,
			},
		},
	},
};

export const translate = {
	o_gaoshun: "缘高顺",
	o_gaoshun_prefix: "缘",
	mbjiren: "激刃",
	mbjiren_info: "限定技，出牌阶段你可以发动此技能，直到本局游戏结束，所有角色使用非武器牌不能指定自己为目标。",
	mbjuezhi: "决止",
	mbjuezhi_info: "出牌阶段每项限一次：1.你可以摸两张牌，视为使用一张【决斗】，然后弃置手牌中所有非伤害牌；2.你可以摸两张牌，然后回复1点体力并弃置手牌中所有伤害牌。",
	"#mbjiren1": "久闻文远盛名，今日且试君斤两！",
	"#mbjiren2": "文远来得正好，顺正欲讨教一二！",
	"#mbjuezhi1": "刀剑无眼，文远小心提防！",
	"#mbjuezhi2": "闻君枪法通神，今日且来领教！",
	"#mbjuezhi3": "但较武艺，无论输赢！",
	"#mbjuezhi4": "此为切磋，点到为止！",
	"#o_gaoshun:die": "文远，真英雄也！",
};

export const characterTitle = {
	o_gaoshun: "白刃对决",
};

export const rank = "b";

export const rarity = "rare";
