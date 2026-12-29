import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	tw_liufuren: {
		sex: "female",
		group: "qun",
		hp: 3,
		skills: ["twzhuidu", "twshigong"],
		names: "刘|null",
	},
};

export const skill = {
	//刘夫人
	twzhuidu: {
		audio: 2,
		enable: "phaseUse",
		usable: 1,
		filter(event, player) {
			return game.hasPlayer(function (current) {
				return current != player && current.isDamaged();
			});
		},
		filterTarget(card, player, target) {
			if (player == target) {
				return false;
			}
			return target.isDamaged();
		},
		chooseButton: {
			dialog(event, player) {
				var name = get.translation(event.result.targets[0]);
				var dialog = ui.create.dialog("追妒：选择一项", "hidden");
				dialog.add([
					[
						["damage", "对" + name + "造成1点伤害"],
						["discard", "弃置" + name + "装备区里的一张牌"],
						["both", "背水！若该角色为女性，弃置一张牌，然后依次执行以上所有选项"],
					],
					"textbutton",
				]);
				return dialog;
			},
			filter(button, player) {
				var target = _status.event.getParent().result.targets[0];
				var link = button.link;
				if (link == "damage") {
					return true;
				}
				if (link == "discard") {
					return target.countCards("e");
				}
				return target.hasSex("female") && player.countDiscardableCards(player, "he") > 0;
			},
			check(button) {
				switch (button.link) {
					case "damage":
						return 10;
					case "discard":
						return 1;
					case "both":
						return 15;
				}
			},
			backup(links) {
				var backup = {
					audio: "twzhuidu",
					target: _status.event.result.targets[0],
					choice: links[0],
					filterTarget(card, player, target) {
						return target == lib.skill.twzhuidu_backup.target;
					},
					selectTarget: -1,
					async content(event, trigger, player) {
						const { target, choice } = lib.skill.twzhuidu_backup;
						if (choice != "discard") {
							await target.damage();
						}
						if (choice != "damage") {
							await player.discardPlayerCard(target, "e", true);
						}
						if (choice == "both") {
							await player.chooseToDiscard("he", true);
						}
					},
				};
				return backup;
			},
			prompt(links) {
				var name = get.translation(_status.event.result.targets[0]);
				switch (links[0]) {
					case "damage":
						return "对" + name + "造成1点伤害";
					case "discard":
						return "弃置" + name + "装备区里的一张牌";
					case "both":
						return "背水！弃置一张牌，然后对" + name + "造成1点伤害并弃置其装备区里的一张牌";
				}
			},
		},
		subSkill: {
			backup: {},
		},
		ai: {
			order: 7,
			result: {
				target(player, target) {
					if (target.hasSex("female") && target.countCards("e") && player.countCards("he")) {
						return -2;
					}
					return -1;
				},
			},
		},
	},
	twshigong: {
		audio: 2,
		trigger: { player: "dying" },
		filter(event, player) {
			const target = _status.currentPhase;
			return player.hp <= 0 && target && target.isIn() && target !== player;
		},
		skillAnimation: true,
		animationColor: "gray",
		limited: true,
		logTarget(event, player) {
			return _status.currentPhase;
		},
		async content(event, trigger, player) {
			player.awakenSkill(event.name);
			const target = _status.currentPhase;
			let result = { bool: false };
			if (target.hp > 0) {
				result = await target
					.chooseToDiscard({
						position: "h",
						selectCard: target.hp,
						prompt: `${get.translation(player)}对你发动了【示恭】，是否弃置${get.cnNumber(target.hp)}张手牌？`,
						prompt2: "若如此做，其将体力回复至1点；或者点击“取消”加1点体力上限并回复1点体力，摸一张牌，然后其将体力回复至体力上限",
						ai: card => {
							if (!_status.event.goon) {
								return 0;
							}
							return 7 - get.value(card);
						},
					})
					.set("goon", get.attitude(target, player) >= 0)
					.forResult();
			}
			if (result.bool) {
				const num = 1 - player.hp;
				if (num > 0) {
					await player.recover(num);
				}
				return;
			}
			await target.gainMaxHp();
			await target.recover();
			await target.draw();
			const num = player.maxHp - player.hp;
			if (num > 0) {
				await player.recover(num);
			}
		},
	},
};

export const translate = {
	tw_liufuren: "TW刘懿君",
	tw_liufuren_prefix: "TW",
	twzhuidu: "追妒",
	twzhuidu_info: `出牌阶段限一次。你可以选择一名已受伤的其他角色并选择一项：1.对其造成1点伤害；2.弃置其装备区里的一张牌；3.${get.poptip("rule_beishui")}：若该角色为女性，弃置一张牌。`,
	twshigong: "示恭",
	twshigong_info: "限定技，当你于回合外进入濒死状态时，你可以令当前回合角色选择一项：1.加1点体力上限并回复1点体力，摸一张牌，然后令你将体力回复至体力上限；2.弃置X张手牌，然后令你将体力回复至1点（X为其体力值）。",
	"#twzhuidu1": "到了阴司地府，你们也别想好过！",
	"#twzhuidu2": "髡头墨面，杀人诛心。",
	"#twshigong1": "冀州安定，此司空之功也……",
	"#twshigong2": "妾当自缚，以示诚心。",
	"#tw_liufuren:die": "害人终害己，最毒妇人心……",
};

export const characterTitle = {
	tw_liufuren: "酷妒的海棠",
};

export const rank = "bp";

export const rarity = "rare";
