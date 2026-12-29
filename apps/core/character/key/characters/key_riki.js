import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	key_riki: {
		sex: "double",
		group: "key",
		hp: 3,
		skills: ["riki_spwenji", "riki_nvzhuang", "riki_mengzhong"],
		names: "直枝|理树",
	},
};

export const skill = {
	//直枝理树
	riki_spwenji: {
		audio: 2,
		trigger: { player: "phaseUseBegin" },
		filter(event, player) {
			return game.hasPlayer(current => {
				return current != player && current.countCards("he");
			});
		},
		async cost(event, trigger, player) {
			event.result = await player
				.chooseTarget(get.prompt2(event.skill), function (card, player, target) {
					return target != player && target.countCards("he");
				})
				.set("ai", target => {
					let att = get.attitude(_status.event.player, target);
					if (att > 0) {
						return Math.sqrt(att) / 10;
					}
					return 5 - att;
				})
				.forResult();
		},
		async content(event, trigger, player) {
			const target = event.targets[0];
			const result = await target.chooseCard("he", true, "问计：将一张牌交给" + get.translation(player)).forResult();
			if (result.bool) {
				player.addTempSkill("riki_spwenji_respond");
				player.storage.riki_spwenji_respond = get.type2(result.cards[0], target);
				await target.give(result.cards, player, true);
			}
		},
		ai: { expose: 0.2 },
		subSkill: {
			respond: {
				onremove: true,
				trigger: { player: "useCard" },
				forced: true,
				charlotte: true,
				audio: "riki_spwenji",
				filter(event, player) {
					return get.type2(event.card) == player.storage.riki_spwenji_respond;
				},
				async content(event, trigger, player) {
					trigger.directHit.addArray(game.players);
				},
				ai: {
					directHit_ai: true,
					skillTagFilter(player, tag, arg) {
						return get.type2(arg.card) == player.storage.riki_spwenji_respond;
					},
				},
			},
		},
	},
	riki_nvzhuang: {
		init(player) {
			if (get.character(player.name1, 3).includes("riki_nvzhuang")) {
				player.storage.riki_nvzhuang = player.sex;
				if (player.sex === "male") {
					player.sex = "double";
				} else {
					player.sex = "female";
				}
			}
		},
		onremove(player) {
			if (player.storage.riki_nvzhuang) {
				player.sex = player.storage.riki_nvzhuang;
			}
		},
		trigger: { player: "phaseJieshuBegin" },
		forced: true,
		async content(event, trigger, player) {
			await player.draw(player.countCards("h") == 0 ? 2 : 1);
		},
	},
	riki_mengzhong: {
		trigger: { player: "phaseZhunbeiBegin" },
		forced: true,
		derivation: "riki_chongzhen",
		juexingji: true,
		skillAnimation: true,
		animationColor: "key",
		filter(event, player) {
			let num = 0;
			player.getAllHistory("gain", function (evt) {
				if (evt.getParent().name == "riki_spwenji") {
					num += evt.cards.length;
				}
			});
			return num >= 3;
		},
		async content(event, trigger, player) {
			player.awakenSkill(event.name);
			await player.removeSkills("riki_spwenji");
			await player.gainMaxHp();
			await player.recover();
			await player.addSkills("riki_chongzhen");
		},
		ai: { combo: "riki_spwenji" },
	},
	riki_chongzhen: {
		trigger: {
			player: "phaseUseBegin",
		},
		filter(event, player) {
			return game.hasPlayer(current => player.canCompare(current));
		},
		async cost(event, trigger, player) {
			event.result = await player
				.chooseTarget(get.prompt2(event.skill), function (card, player, target) {
					return player.canCompare(target);
				})
				.set("ai", target => {
					return (-get.attitude(player, target) * (1 + target.countCards("e"))) / (1 + target.countCards("j"));
				})
				.forResult();
		},
		async content(event, trigger, player) {
			const target = event.targets[0];

			const result = await player.chooseToCompare(target).forResult();

			if (result.bool) {
				let num = 0;
				if (target.countCards("h")) {
					num++;
				}
				if (target.countCards("e")) {
					num++;
				}
				if (target.countCards("j")) {
					num++;
				}
				if (num) {
					await player.gainPlayerCard(target, num, "hej", true).set("filterButton", button => {
						for (const btn of ui.selected.buttons) {
							if (get.position(button.link) == get.position(btn.link)) {
								return false;
							}
						}
						return true;
					});
				}
			} else {
				player.addTempSkill("zishou2", "phaseUseAfter");
			}
		},
		ai: { expose: 0.2 },
	},
};

export const translate = {
	key_riki: "直枝理树",
	riki_spwenji: "问计",
	riki_spwenji_info: "出牌阶段开始时，你可以令一名其他角色交给你一张牌。你于本回合内使用与该牌名称相同的牌时不能被其他角色响应。",
	riki_nvzhuang: "女装",
	riki_nvzhuang_info: "锁定技，此武将牌视为包含女性性别。结束阶段，若你：有手牌，你摸一张牌；没有手牌，你摸两张牌。",
	riki_mengzhong: "梦终",
	riki_mengzhong_info: `觉醒技，准备阶段，若你已因${get.poptip("riki_spwenji")}获得了三张或更多的牌，则你加1点体力上限并回复1点体力，失去${get.poptip("riki_spwenji")}并获得${get.poptip("riki_chongzhen")}。`,
	riki_chongzhen: "重振",
	riki_chongzhen_info: "出牌阶段开始时，你可以与一名角色拼点。若你赢，你获得该角色手牌区，装备区，判定区的各一张牌；若你没赢，你于此阶段内使用牌时不能指定其他角色为目标。",
};

export const rank = "bp";

export const rarity = "epic";
