import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	ns_limi: {
		sex: "male",
		group: "jin",
		hp: 3,
		skills: ["nstuilun"],
	},
};

export const skill = {
	//李密
	nstuilun: {
		trigger: { player: "phaseJieshuBegin" },
		filter(event, player) {
			return (
				player.hp > 1 &&
				player.countCards("h") > 1 &&
				player.hasCard(function (card) {
					return lib.filter.cardDiscardable(card, player, "nstuilun");
				}, "h")
			);
		},
		prompt2: "失去任意点体力（至多失去至1点）并弃置任意张手牌（至多弃置至一张）。",
		check(event, player) {
			if (
				game.hasPlayer(function (current) {
					return current != player && current.hp >= player.hp;
				})
			) {
				return true;
			}
			return false;
		},
		async content(event, trigger, player) {
			let result;

			// step 0
			if (player.hp == 2) {
				result = { numbers: [1] };
			} else {
				result = await player
					.chooseNumbers({
						list: [
							{
								min: 1,
								max: player.hp - 1,
								prompt: "请选择失去体力的量",
							},
						],
						processAI() {
							return [Math.floor(get.rand(0, player.hp - 2)) + 1];
						},
					})
					.forResult();
			}

			// step 1
			await player.loseHp(result.numbers[0]);

			// step 2
			if (player.countCards("h") > 1 && player.hasCard(card => lib.filter.cardDiscardable(card, player, "nstuilun"), "h")) {
				await player.chooseToDiscard({
					forced: true,
					position: "h",
					selectCard: [1, player.countCards("h") - 1],
					allowChooseAll: true,
				});
			} else {
				await game.delayx();
			}

			// step 3
			player.addTempSkill("nstuilun_effect", {
				player: "phaseBeginStart",
			});
		},
		subSkill: {
			effect: {
				charlotte: true,
				trigger: { global: "phaseBegin" },
				forced: true,
				popup: false,
				filter(event, player) {
					return player.hp < event.player.hp || (player.hp > 0 && player.countCards("h") < event.player.countCards("h"));
				},
				async content(event, trigger, player) {
					let result;

					if (player.hp < trigger.player.hp) {
						result = await player
							.chooseTarget("退论：是否令一名角色回复或失去1点体力？")
							.set("ai", target => {
								let eff = get.effect(target, { name: "losehp" }, player, player);
								if (target.isDamaged()) {
									eff = Math.max(eff, get.recoverEffect(target, player, player));
								}
								return eff;
							})
							.forResult();

						if (result.bool) {
							const target = result.targets[0];
							player.logSkill("nstuilun_effect", target);

							if (target.isHealthy()) {
								result = { index: 1 };
							} else {
								result = await player
									.chooseControl("回复1点体力", "失去1点体力")
									.set("prompt", "令" + get.translation(target) + "…")
									.set("ai", () => {
										if (get.recoverEffect(target, player, player) >= get.effect(target, { name: "losehp" }, player, player)) {
											return 0;
										}
										return 1;
									})
									.forResult();
							}

							if (result.index == 0) {
								await target.recover();
							} else {
								await target.loseHp();
							}
						}
					}

					if (trigger.player.countCards("h") > player.countCards("h")) {
						result = await player
							.chooseTarget("退论：是否令一名角色摸一张牌或弃置一张牌？")
							.set("ai", target => {
								const att = get.attitude(player, target);
								if (att > 0 || target.countCards("he") == 0) {
									return get.effect(target, { name: "draw" }, player, player);
								}
								return get.effect(target, { name: "guohe_copy2" }, target, player);
							})
							.forResult();

						if (result.bool) {
							const target = result.targets[0];
							player.logSkill("nstuilun_effect", target);

							if (!target.countCards("he")) {
								result = { index: 0 };
							} else {
								result = await player
									.chooseControl("摸一张牌", "弃置一张牌")
									.set("prompt", "令" + get.translation(target) + "…")
									.set("ai", () => (get.attitude(player, target) > 0 ? 0 : 1))
									.forResult();
							}

							if (result.index == 0) {
								await target.draw();
							} else {
								await target.chooseToDiscard("he", true);
							}
						}
					}
				},
			},
		},
	},
};

export const translate = {
	ns_limi: "李密",
	nstuilun: "退论",
	nstuilun_info: "结束阶段，你可以失去任意点体力（至多失去至1点）并弃置任意张手牌（至多弃置至一张）。若如此做，你获得如下效果直到你下回合开始：其他角色的回合开始时，若你的体力值小于该角色，则你可以令一名角色回复或失去1点体力；若你的手牌数小于该角色，则你可以令一名角色摸一张牌或弃置一张牌。",
};

export const characterTitle = {
	ns_limi: "#g-心若困兽-",
};

export const rank = "a";

export const rarity = "epic";
