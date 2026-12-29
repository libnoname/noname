import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	tw_handang: {
		sex: "male",
		group: "wu",
		hp: 4,
		skills: ["twgongji", "twjiefan"],
		dieAudios: ["handang"],
	},
};

export const skill = {
	//韩当
	twgongji: {
		audio: "gongji",
		enable: "phaseUse",
		usable: 1,
		position: "he",
		filterCard: true,
		locked: false,
		filter(event, player) {
			return player.hasCards("he");
		},
		check(card) {
			const player = _status.event.player;
			const suit = get.suit(card, player);
			let base = 0;
			let added = false;
			let added2 = false;
			let added3;
			if (
				get.type(card) === "equip" &&
				game.hasPlayer(target => {
					const att = get.attitude(player, target);
					return att < 0 && target.hasCards("he", card => get.value(card) > 5) ? -att : 0;
				})
			) {
				base += 6;
			}
			let hs = player.getCards("h");
			const muniu = player.getEquip("muniu");
			if (muniu && card !== muniu && muniu.cards) {
				hs = hs.concat(muniu.cards);
			}
			for (const i of hs) {
				if (i === card || get.name(i) !== "sha") {
					continue;
				}
				if (get.suit(i, player) === suit) {
					if (player.hasValueTarget(i, false)) {
						added3 = true;
						base += 5.5;
					}
				} else {
					if (player.hasValueTarget(i, false)) {
						added2 = true;
					}
					if (!added && !player.hasValueTarget(i, null, true) && player.hasValueTarget(i, false, true)) {
						base += 4;
						added = true;
					}
				}
			}
			if (added3 && !added2) {
				base -= 4.5;
			}
			return base - get.value(card);
		},
		async content(event, trigger, player) {
			const cards = event.cards;
			player.addTempSkill("twgongji2");
			player.markAuto("twgongji2", [get.suit(cards[0], player)]);
			if (get.type(cards[0], null, cards[0].original === "h" ? player : false) !== "equip") {
				event.finish();
				return;
			}
			const result = await player
				.chooseTarget({
					prompt: "是否弃置一名角色的一张牌？",
					filterTarget: (card, player, target) => player !== target && target.hasCards("he"),
					ai: target => get.effect(target, { name: "guohe_copy2" }, player, player),
				})
				.forResult();
			if (result.bool) {
				player.line(result.targets, "green");
				await player.discardPlayerCard({
					target: result.targets[0],
					position: "he",
					forced: true,
				});
			}
		},
		mod: {
			attackRangeBase() {
				return Infinity;
			},
		},
		ai: {
			order: 4.5,
			result: { player: 1 },
		},
	},
	twgongji2: {
		charlotte: true,
		onremove: true,
		mark: true,
		intro: { content: "使用$花色的杀无任何次数限制" },
		trigger: { player: "useCard1" },
		sourceSkill: "twgongji",
		filter(event, player) {
			return _status.currentPhase === player && event.card.name === "sha" && player.getStorage("twgongji2").includes(get.suit(event.card)) && event.addCount !== false;
		},
		forced: true,
		locked: false,
		popup: false,
		firstDo: true,
		async content(event, trigger, player) {
			trigger.addCount = false;
			if (player.stat[player.stat.length - 1].card.sha > 0) {
				player.stat[player.stat.length - 1].card.sha--;
			}
		},
		mod: {
			cardUsable(card, player) {
				if (card.name !== "sha") {
					return;
				}
				const suit = get.suit(card);
				if (suit === "unsure" || player.getStorage("twgongji2").includes(suit)) {
					return Infinity;
				}
			},
			aiOrder(player, card, num) {
				if (get.name(card) === "sha" && !player.getStorage("twgongji2").includes(get.suit(card))) {
					return num + 1;
				}
			},
		},
	},
	twjiefan: {
		skillAnimation: true,
		animationColor: "wood",
		audio: "jiefan",
		limited: true,
		enable: "phaseUse",
		filterTarget: true,
		async content(event, trigger, player) {
			const { target } = event;
			player.awakenSkill(event.name);
			const players = game.filterPlayer(current => current !== target && current.inRange(target));
			players.sortBySeat();
			for (const current of players) {
				current.addTempClass("target");
				player.line(current, "green");
				let result = { bool: false };
				if (current.hasCards("he") && target.isIn()) {
					result = await current
						.chooseToDiscard({
							filterCard: { subtype: "equip1" },
							position: "he",
							prompt: `解烦：弃置一张武器牌，或令${get.translation(target)}摸一张牌`,
							ai: card => {
								if (!target.isIn()) {
									return 0;
								}
								return get.attitude(current, target) < 0 ? 7 - get.value(card) : -1;
							},
						})
						.set("target", target)
						.forResult();
				}
				if (!result.bool && target.isIn()) {
					await target.draw();
				}
			}
			player.addSkill("twjiefan2");
			player.markAuto("twjiefan2", [target]);
		},
		ai: {
			order: 5,
			result: {
				target(player, target) {
					if (player.hp > 2 && game.phaseNumber < game.players.length * 2) {
						return 0;
					}
					const players = game.filterPlayer();
					let num = 0;
					for (const current of players) {
						if (current !== target && current.inRange(target)) {
							num++;
						}
					}
					return num;
				},
			},
		},
	},
	twjiefan2: {
		charlotte: true,
		onremove: true,
		trigger: { global: "dying" },
		sourceSkill: "twjiefan",
		filter(event, player) {
			return player.getStorage("twjiefan2").includes(event.player);
		},
		forced: true,
		popup: false,
		async content(event, trigger, player) {
			player.removeSkill("twjiefan2");
			player.restoreSkill("twjiefan");
		},
	},
	jiefan_re_handang: { audio: 2 },
};

export const translate = {
	tw_handang: "TW韩当",
	tw_handang_prefix: "TW",
	twgongji: "弓骑",
	twgongji2: "弓骑",
	twgongji_info: "①你的攻击范围无限。②出牌阶段限一次，你可以弃置一张牌，然后你使用与此牌花色相同的【杀】无任何次数限制直到回合结束。若你以此法弃置的牌为装备牌，则你可以弃置一名其他角色的一张牌。",
	twjiefan: "解烦",
	twjiefan_info: `限定技，出牌阶段，你可以选择一名角色，令攻击范围内含有其的所有角色依次选择一项：1.弃置一张武器牌；2.令其摸一张牌。然后当其第一次进入濒死状态后，你重置${get.poptip("twjiefan")}。`,
	"#jiefan_re_handang1": "援军已至，看你们往哪里逃！",
	"#jiefan_re_handang2": "长驱直入，迎刃而解。",
};

export const characterTitle = {
	tw_handang: "死守南郡",
};

export const rank = "bp";

export const rarity = "epic";
