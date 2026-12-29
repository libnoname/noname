import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	zhuzhi: {
		sex: "male",
		group: "wu",
		hp: 4,
		skills: ["xinanguo"],
	},
};

export const skill = {
	xinanguo: {
		audio: "anguo",
		enable: "phaseUse",
		usable: 1,
		filterTarget: lib.filter.notMe,
		async content(event, trigger, player) {
			const { target } = event;

			const drawing = [current => current.isMinHandcard(), current => current.draw()];
			const recovering = [current => current.isMinHp() && current.isDamaged(), current => current.recover()];
			const equipping = [
				current => current.isMinEquip(),
				async current => {
					const equip = get.cardPile(card => get.type(card) == "equip" && current.hasUseTarget(card), false, "random");
					if (equip) {
						await current.chooseUseTarget({
							card: equip,
							throw: false,
							nopopup: true,
							forced: true,
						});
					}
				},
			];

			const todo = [drawing, recovering, equipping];

			for (let i = 0; i < todo.length; ++i) {
				const [condition, action] = todo[i];
				if (condition(target)) {
					await action(target);
					todo.splice(i, 1);
					--i;
				}
			}

			game.updateRoundNumber();
			if (!todo.length) {
				return;
			}

			for (const [condition, action] of todo) {
				if (condition(player)) {
					await action(player);
				}
			}
			game.updateRoundNumber();
		},
		ai: {
			threaten: 1.6,
			order: 9,
			result: {
				player(player, target) {
					if (get.attitude(player, target) <= 0) {
						if (target.isMinHandcard() || target.isMinEquip() || target.isMinHp()) {
							return -1;
						}
					}
					var num = 0;
					if (player.isMinHandcard() || target.isMinHandcard()) {
						num++;
					}
					if (player.isMinEquip() || target.isMinEquip()) {
						num++;
					}
					if ((player.isMinHp() && player.isDamaged()) || (target.isMinHp() && target.isDamaged())) {
						num += 2.1;
					}
					return num;
				},
			},
		},
	},
	anguo: {
		audio: 2,
		enable: "phaseUse",
		usable: 1,
		filterTarget(card, player, target) {
			return player != target && target.countCards("e") > 0;
		},
		async content(event, trigger, player) {
			const { target } = event;
			const result = await player
				.choosePlayerCard({
					target,
					position: "e",
					forced: true,
				})
				.forResult();
			if (!result.links?.length) {
				return;
			}
			const numOld = game.filterPlayer().filter(current => target.inRange(current)).length;
			await target.gain({
				cards: result.links,
				animate: "gain2",
			});
			const numNew = game.filterPlayer().filter(current => target.inRange(current)).length;
			if (numOld > numNew) {
				await player.draw();
			}
		},
		ai: {
			order: 7,
			result: {
				target(player, target) {
					if (target.hasSkillTag("noe")) {
						return 1;
					}
					if (target.getEquip(1) || target.getEquip(4)) {
						return -1;
					}
					if (target.getEquip(2)) {
						return -0.7;
					}
					return -0.5;
				},
			},
		},
	},
	reyanzhu: {
		audio: 2,
		audioname: ["ol_sunxiu"],
		enable: "phaseUse",
		filterTarget: lib.filter.notMe,
		derivation: ["reyanzhu_rewrite", "rexingxue_rewrite"],
		prompt() {
			return lib.translate[(_status.event.player.storage.reyanzhu ? "reyanzhu_rewrite" : "reyanzhu") + "_info"];
		},
		usable: 1,
		async content(event, trigger, player) {
			const { target } = event;
			let result;
			if (player.storage.reyanzhu || !target.countCards("e")) {
				result = { index: 1 };
			} else {
				result = await target
					.chooseControl()
					.set("prompt", get.translation(player) + "发动了【宴诛】，请选择一项")
					.set("choiceList", ["将装备区内的所有牌交给" + get.translation(player) + "并令其修改技能", "弃置一张牌，并令下次受到的伤害+1直到下回合开始"])
					.set("ai", function () {
						if (_status.event.player.countCards("e") >= 3) {
							return 1;
						}
						return 0;
					})
					.forResult();
			}
			if (result.index == 0) {
				await target.give(target.getCards("e"), player);
				player.storage.reyanzhu = true;
			} else {
				target.addTempSkill("reyanzhu2", { player: "phaseBegin" });
				target.addMark("reyanzhu2", 1, false);
				if (!player.storage.reyanzhu && target.countCards("he") > 0) {
					await target.chooseToDiscard({
						position: "he",
						forced: true,
					});
				}
			}
		},
		ai: {
			order: 6,
			result: {
				target(player, target) {
					if (player.storage.reyanzhu) {
						return -1;
					}
					var ne = target.countCards("e");
					if (!ne) {
						return -2;
					}
					if (ne >= 2) {
						return -ne;
					}
					return 0;
				},
			},
		},
	},
	reyanzhu2: {
		charlotte: true,
		trigger: { player: "damageBegin3" },
		forced: true,
		onremove: true,
		sourceSkill: "reyanzhu",
		async content(event, trigger, player) {
			trigger.num += player.countMark("reyanzhu2");
			game.log(player, "受到的伤害+" + player.countMark("reyanzhu2"));
			player.removeSkill("reyanzhu2");
		},
		intro: {
			content: "下次受到的伤害+#直到下回合开始",
		},
	},
	rexingxue: {
		audio: 2,
		audioname: ["ol_sunxiu"],
		trigger: { player: "phaseJieshuBegin" },
		filter(event, player) {
			return (player.storage.reyanzhu ? player.maxHp : player.hp) > 0;
		},
		async cost(event, trigger, player) {
			event.result = await player
				.chooseTarget({
					prompt: get.prompt("rexingxue"),
					prompt2: "令所有目标角色依次摸一张牌，然后所有手牌数大于体力值的目标角色依次将一张牌置于牌堆顶",
					selectTarget: [1, player.storage.reyanzhu ? player.maxHp : player.hp],
					ai(target) {
						let att = get.attitude(player, target);
						if (target.countCards("h") == target.hp - 1) {
							att *= 2;
						}
						return att;
					},
				})
				.forResult();
		},
		logTarget: "targets",
		async content(event, trigger, player) {
			const { targets } = event;
			targets.sortBySeat();

			await game.asyncDraw(targets);
			await game.delay();

			for (const target of targets) {
				if (target.isDead()) {
					continue;
				}
				if (!(target.isIn() && target.countCards("h") && target.countCards("h") > target.hp)) {
					continue;
				}

				const result = await target
					.chooseCard({
						prompt: "将一张牌置于牌堆顶",
						position: "he",
						forced: true,
					})
					.forResult();
				if (!result.bool || !result?.cards.length) {
					continue;
				}

				const card = result.cards[0];
				game.log(target, "将", get.position(card) == "h" ? "一张牌" : card, "置于牌堆顶");
				await target.lose({
					cards: result.cards,
					position: ui.cardPile,
					insert_card: true,
				});
				game.broadcastAll(current => {
					const cardx = ui.create.card();
					cardx.classList.add("infohidden");
					cardx.classList.add("infoflip");
					current.$throw(cardx, 1000, "nobroadcast");
				}, target);
			}
		},
	},
	rezhaofu: {
		locked: true,
		global: "rezhaofu2",
		zhuSkill: true,
	},
	rezhaofu2: {
		mod: {
			inRangeOf(from, to) {
				if (from.group != "wu") {
					return;
				}
				var players = game.filterPlayer();
				for (var i = 0; i < players.length; i++) {
					if (from != players[i] && to != players[i] && players[i].hasZhuSkill("rezhaofu", from)) {
						if (players[i].inRange(to)) {
							return true;
						}
					}
				}
			},
		},
	},
};

export const translate = {
	zhuzhi: "朱治",
	xinanguo: "安国",
	xinanguo_info: "出牌阶段限一次，你可以选择一名其他角色，若其手牌数为全场最少，其摸一张牌；体力值为全场最低，回复1点体力；装备区内牌数为全场最少，随机使用一张装备牌。然后若该角色有未执行的效果且你满足条件，你执行之。",
	anguo: "安国",
	anguo_info: "出牌阶段限一次，你可以选择一名其他角色装备区里的一张牌，令其获得此牌。然后若该角色攻击范围内的角色数因此减少，则你摸一张牌。",
	reyanzhu: "宴诛",
	reyanzhu2: "宴诛",
	reyanzhu_info: `出牌阶段限一次，你可以令一名其他角色选择一项：将装备区里的所有牌交给你并令你修改${get.poptip("reyanzhu")}和${get.poptip("rexingxue")}，或弃置一张牌并令下一次受到的伤害+1直到其下回合开始。`,
	reyanzhu_rewrite: "宴诛·改",
	reyanzhu_rewrite_info: "出牌阶段限一次，你可以选择一名其他角色。该角色下一次受到的伤害+1直到其下回合开始。",
	rexingxue: "兴学",
	rexingxue_info: "结束阶段开始时，你可以令至多X名角色各摸一张牌。然后若有手牌数大于体力值的目标角色，则这些角色各将一张牌置于牌堆顶。（X为你的体力值）。",
	rexingxue_rewrite: "兴学·改",
	rexingxue_rewrite_info: "结束阶段开始时，你可以令至多X名角色各摸一张牌。然后若有手牌数大于体力值的目标角色，则这些角色各将一张牌置于牌堆顶。（X为你的体力上限）。",
	rezhaofu: "诏缚",
	rezhaofu_info: "主公技，锁定技，你攻击范围内的角色视为在其他吴势力角色的攻击范围内。",
	"#anguo1": "止干戈，休战事。",
	"#anguo2": "安邦定国，臣子分内之事。",
	"#zhuzhi:die": "集毕生之力，保国泰民安……",
};

export const dynamicTranslate = {
	reyanzhu(player) {
		if (!player.storage.reyanzhu) {
			return `出牌阶段限一次，你可以令一名其他角色选择一项：将装备区里的所有牌交给你并令你修改${get.poptip("reyanzhu")}和${get.poptip("rexingxue")}，或弃置一张牌并令下一次受到的伤害+1直到其下回合开始。`;
		}
		return "出牌阶段限一次，你可以选择一名其他角色。该角色下一次受到的伤害+1直到其下回合开始。";
	},
	rexingxue(player) {
		if (player.storage.reyanzhu) {
			return "结束阶段开始时，你可以令至多X名角色各摸一张牌。然后若有手牌数大于体力值的目标角色，则这些角色各将一张牌置于牌堆顶。（X为你的体力上限）。";
		}
		return "结束阶段开始时，你可以令至多X名角色各摸一张牌。然后若有手牌数大于体力值的目标角色，则这些角色各将一张牌置于牌堆顶。（X为你的体力值）。";
	},
};

export const characterTitle = {
	zhuzhi: "王事靡盬",
};

export const characterIntro = {
	zhuzhi: "孙坚旧将，朱然嗣父，孙坚阵亡后，孙策附袁术，朱治、吕范为之定计，用玉玺向袁术借兵夺取江东。孙策平定东路后，任命朱治为吴郡太守，收军返回江东。后来赤壁之战，大都督周瑜令朱治、吕范为四方巡警使，催督六郡官军。",
};

export const rank = "b";

export const rarity = "rare";
