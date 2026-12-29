import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	ol_bulianshi: {
		sex: "female",
		group: "wu",
		hp: 3,
		skills: ["olanxu", "olzhuiyi"],
	},
};

export const skill = {
	//界步练师
	olanxu: {
		audio: 2,
		enable: "phaseUse",
		usable: 1,
		filter(event, player) {
			return game.countPlayer(current => get.info("olanxu").filterTarget(null, player, current)) > 1;
		},
		filterTarget(card, player, target) {
			if (player == target) {
				return target.hasGainableCards(player, "e");
			}
			return target.hasGainableCards(player, "he");
		},
		selectTarget: 2,
		multiline: true,
		multitarget: true,
		async content(event, trigger, player) {
			const { targets } = event;
			for (const target of targets.sortBySeat()) {
				await player.gainPlayerCard({ target, position: player == target ? "e" : "he", forced: true });
			}
			if (targets[0].countCards("h") === targets[1].countCards("h")) {
				return;
			}
			const target = targets[0].countCards("h") > targets[1].countCards("h") ? targets[1] : targets[0];
			if (player.hasCards("he") && target?.isIn()) {
				const result = await player
					.chooseCard({
						prompt: `安恤：展示一张牌并将其交给${get.translation(target)}`,
						position: "he",
						forced: true,
						ai(card) {
							const { player, target } = get.event();
							if (get.attitude(player, target) > 0) {
								return get.value(card) * (get.suit(card) !== "spade" ? 2 : 1);
							}
							return -get.value(card);
						},
					})
					.set("target", target)
					.forResult();
				if (result?.bool && result.cards?.length) {
					const card = result.cards[0];
					await player.showCards(card, `${get.translation(player)}发动了【${get.translation(event.name)}】`);
					if (player != target) {
						await player.give(card, target);
					}
					if (get.suit(card) != "spade") {
						await player.draw({ num: 1 });
					}
				}
			}
		},
		ai: {
			order: 5,
			result: {
				player: 1,
				target(player, target) {
					var num = target.countCards("h");
					var att = get.attitude(player, target);
					if (ui.selected.targets.length == 0) {
						if (att > 0) {
							return -1;
						}
						var players = game.filterPlayer();
						for (var i = 0; i < players.length; i++) {
							var num2 = players[i].countCards("h");
							var att2 = get.attitude(player, players[i]);
							if (att2 >= 0 && num2 < num) {
								return -1;
							}
						}
						return 0;
					} else {
						return 1;
					}
				},
			},
		},
	},
	olzhuiyi: {
		audio: 2,
		limited: true,
		skillAnimation: true,
		animationColor: "wood",
		trigger: { player: "phaseJieshuBegin" },
		filter(event, player) {
			return game.players.length > 1;
		},
		async cost(event, trigger, player) {
			event.result = await player
				.chooseTarget({
					prompt: get.prompt(event.skill),
					prompt2: "令一名其他角色摸三张牌并回复1点体力",
					filterTarget: lib.filter.notMe,
					ai(target) {
						const player = get.player();
						let num = get.attitude(player, target);
						if (num > 0) {
							if (target.getHp() == 1) {
								num += 2;
							}
							if (target.isDamaged()) {
								num += 2;
							}
						}
						return num;
					},
				})
				.forResult();
		},
		async content(event, trigger, player) {
			player.awakenSkill(event.name);
			const {
				targets: [target],
			} = event;
			await target.draw({ num: 3 });
			await target.recover();
			player.addSkill(event.name + "_die");
			player.markAuto(event.name + "_die", [target]);
		},
		subSkill: {
			die: {
				charlotte: true,
				onremove: true,
				forceDie: true,
				audio: "olzhuiyi",
				skillAnimation: true,
				animationColor: "wood",
				trigger: { player: "die" },
				filter(event, player) {
					return player.getStorage("olzhuiyi_die").some(target => target.isIn());
				},
				prompt2(event, player) {
					const targets = player.getStorage("olzhuiyi_die").filter(target => target.isIn());
					return `令${get.translation(targets)}摸三张牌并回复1点体力`;
				},
				logTarget(event, player) {
					return player
						.getStorage("olzhuiyi_die")
						.filter(target => target.isIn())
						.sortBySeat();
				},
				async content(event, trigger, player) {
					const targets = event.targets;
					await game.doAsyncInOrder(targets, async target => {
						await target.draw({ num: 3 });
						await target.recover();
					});
				},
			},
		},
	},
};

export const translate = {
	ol_bulianshi: "OL界步练师",
	ol_bulianshi_prefix: "OL界",
	olanxu: "安恤",
	olanxu_info: "出牌阶段限一次，你可以获得两名角色各一张牌。然后你展示一张牌并交给其中手牌较少的角色，若不为黑桃，你摸一张牌。",
	olzhuiyi: "追忆",
	olzhuiyi_info: "限定技，结束阶段，你可令一名其他角色摸三张牌并回复1点体力。然后你死亡时，可以对其再次发动此技能。",
	"#olanxu1": "施仁以济恤，清心而安神。",
	"#olanxu2": "写心之舒悦，展容之解颐。",
	"#olzhuiyi1": "夜阑听呓语，凉风慰相思。",
	"#olzhuiyi2": "朱颜随流水，一忆一段愁。",
	"#ol_bulianshi:die": "朔风如解意，容易莫摧残…… ",
};

export const characterTitle = {
	ol_bulianshi: "无冕之后",
};

export const rank = "b";

export const rarity = "rare";
