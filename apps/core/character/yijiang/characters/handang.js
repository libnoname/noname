import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	handang: {
		sex: "male",
		group: "wu",
		hp: 4,
		skills: ["gongji", "jiefan"],
	},
};

export const skill = {
	jiefan: {
		skillAnimation: true,
		animationColor: "wood",
		audio: 2,
		audioname: ["re_handang"],
		limited: true,
		enable: "phaseUse",
		filterTarget: true,
		async content(event, trigger, player) {
			const { target } = event;
			player.awakenSkill(event.name);
			const players = game.filterPlayer(current => current !== target && current.inRange(target));
			players.sortBySeat(target);
			for (const current of players) {
				current.addTempClass("target");
				player.line(current, "green");
				let shouldDraw = true;
				if (current.countCards("he") && target.isIn()) {
					const result = await current
						.chooseToDiscard({
							prompt: "弃置一张武器牌或让" + get.translation(target) + "摸一张牌",
							filterCard: get.filter({ subtype: "equip1" }),
							position: "he",
							ai(card) {
								if (get.attitude(_status.event.player, _status.event.target) < 0) {
									return 7 - get.value(card);
								}
								return -1;
							},
						})
						.set("target", target)
						.forResult();
					shouldDraw = !result.bool;
				}
				if (shouldDraw) {
					await target.draw();
				}
			}
		},
		ai: {
			order: 5,
			result: {
				target(player, target) {
					if (player.hp > 2) {
						if (game.phaseNumber < game.players.length * 2) {
							return 0;
						}
					}
					var num = 0,
						players = game.filterPlayer();
					for (var i = 0; i < players.length; i++) {
						if (players[i] != target && players[i].inRange(target)) {
							num++;
						}
					}
					return num;
				},
			},
		},
	},
	gongji: {
		enable: "phaseUse",
		usable: 1,
		audio: 2,
		position: "he",
		filterCard: true,
		check(card) {
			if (get.type(card) != "equip") {
				return 0;
			}
			var player = _status.currentPhase;
			if (player.countCards("he", { subtype: get.subtype(card) }) > 1) {
				return 11 - get.equipValue(card);
			}
			return 6 - get.equipValue(card);
		},
		async content(event, trigger, player) {
			const { cards } = event;
			player.addTempSkill("gongji2");
			if (get.type(cards[0], null, cards[0].original == "h" ? player : false) != "equip") {
				return;
			}
			const result = await player
				.chooseTarget({
					prompt: "是否弃置一名角色的一张牌？",
					filterTarget(card, player, target) {
						return player != target && target.countCards("he") > 0;
					},
					ai(target) {
						const player = _status.event.player;
						if (get.attitude(player, target) < 0) {
							return Math.max(0.5, get.effect(target, { name: "sha" }, player, player));
						}
						return 0;
					},
				})
				.forResult();
			if (!result.bool || !result.targets?.length) {
				return;
			}
			player.line(result.targets, "green");
			const target = result.targets[0];
			await player.discardPlayerCard({
				target,
				position: "he",
				forced: true,
				ai: get.buttonValue,
			});
		},
		ai: {
			order: 9,
			result: {
				player: 1,
			},
		},
	},
	gongji2: {
		mod: {
			attackRangeBase() {
				return Infinity;
			},
		},
	},
};

export const translate = {
	handang: "韩当",
	gongji: "弓骑",
	jiefan: "解烦",
	jiefan_info: "限定技，出牌阶段，你可以选择一名角色，令攻击范围内含有该角色的所有角色依次选择一项：1.弃置一张武器牌；2.令其摸一张牌。",
	gongji_info: "出牌阶段限一次，你可以弃置一张牌，然后你的攻击范围视为无限直到回合结束。若你以此法弃置的牌为装备牌，则你可以弃置一名其他角色的一张牌。",
	"#gongji1": "吃我一箭！",
	"#gongji2": "鼠辈，哪里走！",
	"#jiefan1": "退后，这里交给我！",
	"#jiefan2": "休想趁人之危！",
	"#handang:die": "今后，只能靠你了……",
};

export const characterTitle = {
	handang: "石城侯",
};

export const characterIntro = {
	handang: "字义公，辽西令支（今河北迁安）人，吴国将领。韩当因为长于弓箭、骑术并且膂力过人而被孙坚赏识，追随他四处征伐周旋，数次冒险犯难，攻陷敌人、擒拿俘虏。对江东基业的逐渐稳固和吴国的建立有着重要影响。",
};

export const rank = "c";

export const rarity = "junk";
