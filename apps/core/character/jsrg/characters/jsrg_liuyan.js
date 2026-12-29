import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	jsrg_liuyan: {
		sex: "male",
		group: "qun",
		hp: 3,
		skills: ["xinfu_limu", "jsrgtushe", "jsrgtongjue"],
		isZhugong: true,
		dieAudios: ["liuyan"],
	},
};

export const skill = {
	jsrgtushe: {
		audio: "xinfu_tushe",
		mod: {
			aiOrder(player, card, num) {
				if (get.tag(card, "multitarget")) {
					if (player.countCards("h", { type: "basic" })) {
						return num / 10;
					}
					return num * 10;
				}
				if (get.type(card) === "basic") {
					return num + 10;
				}
			},
			aiValue(player, card, num) {
				if (card.name === "zhangba") {
					return 114514;
				}
				if (["shan", "tao", "jiu"].includes(card.name)) {
					if (player.getEquip("zhangba") && player.countCards("hs") > 1) {
						return 0.01;
					}
					return num / 2;
				}
				if (get.tag(card, "multitarget")) {
					return num + game.players.length;
				}
			},
			aiUseful(player, card, num) {
				if (card.name === "zhangba") {
					return 114514;
				}
				if (get.name(card, player) === "shan") {
					if (
						player.countCards("hs", i => {
							if (card === i || (card.cards && card.cards.includes(i))) {
								return false;
							}
							return get.name(i, player) === "shan";
						})
					) {
						return -1;
					}
					return num / Math.pow(Math.max(1, player.hp), 2);
				}
			},
		},
		trigger: {
			player: "useCardToPlayered",
		},
		filter(event, player) {
			if (get.type(event.card) == "equip") {
				return false;
			}
			if (event.getParent().triggeredTargets3.length > 1) {
				return false;
			}
			return event.targets.length > 0;
		},
		check(event, player) {
			return !player.countCards("h", { type: "basic" });
		},
		locked: false,
		frequent: true,
		async content(event, trigger, player) {
			await player.showHandcards();
			if (player.countCards("h", { type: "basic" })) {
				return;
			}

			const result = await player
				.chooseBool({
					prompt: `图射：是否摸${get.cnNumber(trigger.targets.length)}张牌？`,
					ai() {
						return 1;
					},
				})
				.forResult();

			if (result.bool) {
				await player.draw(trigger.targets.length);
			}
		},
		ai: {
			presha: true,
			pretao: true,
			threaten: 1.8,
			effect: {
				player_use(card, player, target) {
					if (
						typeof card === "object" &&
						card.name !== "shan" &&
						get.type(card) !== "equip" &&
						!player.countCards("h", i => {
							if (card === i || (card.cards && card.cards.includes(i))) {
								return false;
							}
							return get.type(i) === "basic";
						})
					) {
						let targets = [],
							evt = _status.event.getParent("useCard");
						targets.addArray(ui.selected.targets);
						if (evt && evt.card == card) {
							targets.addArray(evt.targets);
						}
						if (targets.length) {
							return [1, targets.length];
						}
						if (get.tag(card, "multitarget")) {
							return [1, game.players.length - 1];
						}
						return [1, 1];
					}
				},
			},
		},
	},
	jsrgtongjue: {
		enable: "phaseUse",
		usable: 1,
		zhuSkill: true,
		filter(event, player) {
			return player.hasZhuSkill("jsrgtongjue") && game.hasPlayer(current => current != player && current.group == "qun");
		},
		filterCard: true,
		selectCard: [1, Infinity],
		filterTarget(card, player, target) {
			return target != player && target.group == "qun";
		},
		selectTarget: [1, Infinity],
		filterOk() {
			return ui.selected.cards.length == ui.selected.targets.length;
		},
		check(card) {
			let player = _status.event.player;
			if (
				player.hasCard(card => {
					return player.hasValueTarget(card);
				}, "hs")
			) {
				return 3 - player.getUseValue(card);
			}
			return 3 - get.value(card);
		},
		multiline: true,
		multitarget: true,
		delay: false,
		discard: false,
		lose: false,
		async content(event, trigger, player) {
			const { cards, targets } = event;
			let list = [];
			for (let i = 0; i < targets.length; i++) {
				let target = targets[i];
				let card = cards[i];
				list.push([target, card]);
			}
			await game
				.loseAsync({
					gain_list: list,
					player: player,
					cards: cards,
					giver: player,
					animate: "giveAuto",
				})
				.setContent("gaincardMultiple");

			player.addTempSkill("jsrgtongjue_blocker");
			player.markAuto("jsrgtongjue_blocker", targets);
		},
		ai: {
			order: 5,
			result: {
				target: 1,
			},
		},
		subSkill: {
			blocker: {
				charlotte: true,
				onremove: true,
				mod: {
					playerEnabled(card, player, target) {
						if (player.getStorage("jsrgtongjue_blocker").includes(target)) {
							return false;
						}
					},
				},
				mark: true,
				intro: { content: "$已经立牧自居，不可接近" },
			},
		},
	},
};

export const translate = {
	jsrg_liuyan: "起刘焉",
	jsrg_liuyan_prefix: "起",
	jsrgtushe: "图射",
	jsrgtushe_info: "当你使用非装备牌指定目标后，你可以展示所有手牌（无牌则不展示）。若你没有基本牌，你可以摸X张牌（X为此牌指定的目标数）。",
	jsrgtongjue: "通绝",
	jsrgtongjue_info: "主公技，出牌阶段限一次。你可以将任意张牌交给等量名其他群势力角色。然后你不能使用牌指定这些角色为目标直到回合结束。",
};

export const characterTitle = {
	jsrg_liuyan: "裂土之宗",
};

export const rank = "c";

export const rarity = "rare";
