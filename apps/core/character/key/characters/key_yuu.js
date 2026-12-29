import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	key_yuu: {
		sex: "male",
		group: "key",
		hp: 3,
		skills: ["yuu_lveduo"],
		names: "乙坂|有宇",
	},
};

export const skill = {
	//乙坂有宇
	yuu_lveduo: {
		mod: {
			cardEnabled(card, player) {
				if (player.isTurnedOver()) {
					return false;
				}
			},
			cardRespondable(card, player) {
				if (player.isTurnedOver()) {
					return false;
				}
			},
			cardSavable(card, player) {
				if (player.isTurnedOver()) {
					return false;
				}
			},
		},
		trigger: { global: "phaseBeginStart" },
		filter(event, player) {
			return player != event.player && !event.player._trueMe && !player.getStorage("yuu_lveduo").includes(event.player) && !player.isTurnedOver() && !player.hasSkill("yuu_lveduo4");
		},
		charlotte: true,
		check(event, player) {
			if (get.attitude(player, event.player) > 0) {
				return false;
			}
			if (event.player.hasJudge("lebu") || !event.player.needsToDiscard()) {
				return false;
			}
			return true;
		},
		logTarget: "player",
		async content(event, trigger, player) {
			await player.turnOver();
			if (player.isTurnedOver()) {
				player.addTempSkill("yuu_lveduo4", "roundStart");
				if (!player.storage.yuu_lveduo) {
					player.storage.yuu_lveduo = [];
				}
				player.storage.yuu_lveduo.push(trigger.player);
				trigger.player._trueMe = player;
				game.addGlobalSkill("autoswap");
				if (trigger.player == game.me) {
					game.notMe = true;
					if (!_status.auto) {
						ui.click.auto();
					}
				}
				player.addSkill("yuu_lveduo2");
				trigger.player.addSkill("yuu_lveduo3");
			}
		},
	},
	yuu_lveduo2: {
		trigger: {
			player: "turnOverEnd",
		},
		lastDo: true,
		charlotte: true,
		forceDie: true,
		forced: true,
		silent: true,
		filter(event, player) {
			return !player.isTurnedOver();
		},
		async content(event, trigger, player) {
			const target = game.findPlayer(current => current._trueMe == player);
			if (!target) {
				player.removeSkill("yuu_lveduo2");
				return;
			}
			if (target == game.me) {
				if (!game.notMe) {
					game.swapPlayerAuto(target._trueMe);
				} else {
					delete game.notMe;
				}
				if (_status.auto) {
					ui.click.auto();
				}
			}
			delete target._trueMe;
			target.removeSkill("yuu_lveduo3");
			const skills = target.getStockSkills(true, true).filter(skill => {
				const info = get.info(skill);
				return info && info.charlotte == true;
			});
			if (skills.length) {
				target.removeSkills(skills);
				player.addSkills(skills);
				lib.translate.yuu_lveduo_info = lib.translate.yuu_lveduo_full_info;
			}
			if (target.name == "key_yusa") {
				delete target.storage.dualside;
				target.storage.dualside_over = true;
				target.unmarkSkill("dualside");
				target.removeSkill("dualside");
			} else if (target.name == "key_misa") {
				delete target.storage.dualside;
				target.storage.dualside_over = true;
				target.unmarkSkill("dualside");
				target.reinit("key_misa", "key_yusa");
				target.removeSkill("yusa_misa");
				target.removeSkill("dualside");
				target.turnOver(false);
			}
			player.removeSkill("yuu_lveduo2");
		},
	},
	yuu_lveduo3: {
		trigger: {
			player: ["phaseAfter", "dieAfter"],
			global: "phaseBefore",
		},
		lastDo: true,
		charlotte: true,
		forceDie: true,
		forced: true,
		silent: true,
		async content(event, trigger, player) {
			player.removeSkill("yuu_lveduo3");
		},
		onremove(player) {
			if (player._trueMe && player._trueMe.isTurnedOver()) {
				player._trueMe.turnOver();
			}
		},
	},
	yuu_lveduo4: { charlotte: true },
};

export const translate = {
	key_yuu: "乙坂有宇",
	yuu_lveduo: "掠夺",
	yuu_lveduo_info: `异能技，每轮限一次，其他角色的回合开始时，若你本局游戏内未对其发动过此技能且你的武将牌正面朝上，你可以将武将牌翻面并获得该角色本回合内的控制权。此回合结束时，你将武将牌翻回正面。锁定技，若你的武将牌背面朝上，则你不能使用或打出牌。`,
	yuu_lveduo_full_info: `每轮限一次，其他角色的回合开始时，若你本局游戏内未对其发动过${get.poptip("yuu_lveduo")}且你的武将牌正面朝上，你可以将武将牌翻面并获得该角色本回合内的控制权。此回合结束时，你将武将牌翻回正面，获得该角色武将牌上所有的带有「Charlotte」标签的技能，且该角色失去这些技能。锁定技，若你的武将牌背面朝上，则你不能使用或打出牌。`,
	yuu_lveduo_append: `<span style="font-family:yuanli">异能技：带有Charlotte标签，带有该标签的技能不受【技能失效】效果以及【技能失去】效果的影响</span>`,
};

export const rank = "am";

export const rarity = "legend";
