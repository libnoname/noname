import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	hanhaoshihuan: {
		sex: "male",
		group: "wei",
		hp: 4,
		skills: ["shenduan", "yonglve"],
		names: "韩|浩-史|涣",
	},
};

export const skill = {
	shenduan: {
		trigger: {
			player: "loseAfter",
			global: "loseAsyncAfter",
		},
		filter(event, player) {
			if (event.type != "discard" || event.getlx === false) {
				return;
			}
			var evt = event.getl(player);
			for (var i = 0; i < evt.cards2.length; i++) {
				if (get.color(evt.cards2[i], evt.hs.includes(evt.cards2[i]) ? evt.player : false) == "black" && get.type(evt.cards2[i]) == "basic" && get.position(evt.cards2[i], evt.hs.includes(evt.cards2[i]) ? evt.player : false) == "d") {
					return true;
				}
			}
			return false;
		},
		audio: 2,
		async cost(event, trigger, player) {
			const cards = [];
			const evt = trigger.getl(player);
			for (let i = 0; i < evt.cards2.length; i++) {
				if (get.color(evt.cards2[i], evt.hs.includes(evt.cards2[i]) ? evt.player : false) == "black" && get.type(evt.cards2[i], evt.hs.includes(evt.cards2[i]) ? evt.player : false) == "basic" && get.position(evt.cards2[i]) == "d") {
					cards.push(evt.cards2[i]);
				}
			}
			if (!cards.length) {
				return;
			}
			const result = await player
				.chooseButtonTarget({
					createDialog: [get.prompt2(event.skill), cards],
					filterButton: true,
					filterTarget(_, player, target) {
						const card = ui.selected.buttons[0]?.link;
						return player.canUse({ name: "bingliang", cards: [card] }, target, false);
					},
					ai1(button) {
						return Math.random();
					},
					ai2(target) {
						const player = get.player();
						return get.effect(target, { name: "bingliang" }, player, player);
					},
				})
				.forResult();
			const { bool, links, targets } = result;
			if (bool && links?.length && targets?.length) {
				cards.remove(links[0]);
				event.result = {
					bool: true,
					cost_data: [targets[0], links[0], cards],
				};
			}
		},
		async content(event, trigger, player) {
			let {
				cost_data: [target, card, cards],
			} = event;
			player.line(target);
			await player.useCard({ name: "bingliang" }, target, [card], "shenduan").set("animate", false);
			while (cards?.someInD("d")) {
				const result = await player
					.chooseButtonTarget({
						createDialog: [get.prompt2(event.name), cards],
						filterButton: true,
						filterTarget(_, player, target) {
							const card = ui.selected.buttons[0]?.link;
							return player.canUse({ name: "bingliang", cards: [card] }, target, false);
						},
						ai1(button) {
							return Math.random();
						},
						ai2(target) {
							const player = get.player();
							return get.effect(target, { name: "bingliang" }, player, player);
						},
					})
					.forResult();
				const { bool, links, targets } = result;
				if (bool && links?.length && targets?.length) {
					player.line(targets[0]);
					cards.remove(links[0]);
					await player.useCard({ name: "bingliang" }, targets[0], links, "shenduan").set("animate", false);
				} else {
					break;
				}
				cards = cards.filterInD("d");
			}
		},
	},
	reshenduan: {
		audio: 2,
		trigger: {
			global: "loseAsyncAfter",
			player: "loseAfter",
		},
		filter(event, player) {
			if (event.type != "discard" || event.getlx === false) {
				return;
			}
			var evt = event.getl(player);
			for (var i = 0; i < evt.cards2.length; i++) {
				if (get.color(evt.cards2[i], player) == "black" && ["basic", "equip"].includes(get.type(evt.cards2[i], evt.hs.includes(evt.cards2[i]) ? evt.player : false)) && get.position(evt.cards2[i]) == "d") {
					return true;
				}
			}
			return false;
		},
		async cost(event, trigger, player) {
			const cards = [];
			const evt = trigger.getl(player);
			for (let i = 0; i < evt.cards2.length; i++) {
				if (get.color(evt.cards2[i], player) == "black" && ["basic", "equip"].includes(get.type(evt.cards2[i], evt.hs.includes(evt.cards2[i]) ? evt.player : false)) && get.position(evt.cards2[i]) == "d") {
					cards.push(evt.cards2[i]);
				}
			}
			if (!cards.length) {
				return;
			}
			const result = await player
				.chooseButtonTarget({
					createDialog: [get.prompt2(event.skill), cards],
					filterButton: true,
					filterTarget(_, player, target) {
						const card = ui.selected.buttons[0]?.link;
						return player.canUse({ name: "bingliang", cards: [card] }, target, false);
					},
					ai1(button) {
						return Math.random();
					},
					ai2(target) {
						const player = get.player();
						return get.effect(target, { name: "bingliang" }, player, player);
					},
				})
				.forResult();
			const { bool, links, targets } = result;
			if (bool && links?.length && targets?.length) {
				cards.remove(links[0]);
				event.result = {
					bool: true,
					cost_data: [targets[0], links[0], cards],
				};
			}
		},
		async content(event, trigger, player) {
			let {
				cost_data: [target, card, cards],
			} = event;
			player.line(target);
			await player.useCard({ name: "bingliang" }, target, [card], "shenduan").set("animate", false);
			while (cards?.someInD("d")) {
				const result = await player
					.chooseButtonTarget({
						createDialog: [get.prompt2(event.name), cards],
						filterButton: true,
						filterTarget(_, player, target) {
							const card = ui.selected.buttons[0]?.link;
							return player.canUse({ name: "bingliang", cards: [card] }, target, false);
						},
						ai1(button) {
							return Math.random();
						},
						ai2(target) {
							const player = get.player();
							return get.effect(target, { name: "bingliang" }, player, player);
						},
					})
					.forResult();
				const { bool, links, targets } = result;
				if (bool && links?.length && targets?.length) {
					player.line(targets[0]);
					cards.remove(links[0]);
					await player.useCard({ name: "bingliang" }, targets[0], links, "shenduan").set("animate", false);
				} else {
					break;
				}
				cards = cards.filterInD("d");
			}
		},
	},
	reyonglve: {
		audio: 2,
		trigger: { global: "phaseJudgeBegin" },
		filter(event, player) {
			return event.player != player && event.player.countCards("j") > 0;
		},
		async cost(event, trigger, player) {
			const att = get.attitude(player, trigger.player);
			const nh = trigger.player.countCards("h");
			let eff = get.effect(trigger.player, { name: "sha", isCard: true }, player, player);
			if (player.inRange(trigger.player) || !player.canUse({ name: "sha", isCard: true }, trigger.player, false)) {
				eff = 0;
			}

			event.result = await player
				.discardPlayerCard({
					prompt: get.prompt("yonglve", trigger.player),
					target: trigger.player,
					position: "j",
					ai(button) {
						const name = button.link.viewAs || button.link.name;
						const { att, nh, eff } = get.event();
						const trigger = get.event().getTrigger();
						if (att > 0 && eff >= 0) {
							return 1;
						}
						if (att >= 0 && eff > 0) {
							return 1;
						}
						if (
							att > 0 &&
							(trigger.player.hp >= 3 ||
								trigger.player.hasSkillTag("freeShan", false, {
									player: _status.event.player,
									card: new lib.element.VCard({ name: "sha", isCard: true }),
									type: "use",
								}) ||
								trigger.player.countCards("h", "shan"))
						) {
							if (name == "lebu" && nh > trigger.player.hp) {
								return 1;
							}
							if (name == "bingliang" && nh < trigger.player.hp) {
								return 1;
							}
						}
						return 0;
					},
				})
				.set("att", att)
				.set("nh", nh)
				.set("eff", eff)
				.set("chooseonly", true)
				.forResult();
		},
		logTarget: "player",
		async content(event, trigger, player) {
			await trigger.player.discard({
				cards: event.cards,
				discarder: player,
			});
			if (!player.inRange(trigger.player) && player.canUse({ name: "sha", isCard: true }, trigger.player, false)) {
				await player.useCard({
					card: get.autoViewAs({ name: "sha", isCard: true }),
					targets: [trigger.player],
				});
			} else {
				await player.draw();
			}
		},
	},
	yonglve: {
		trigger: { global: "phaseJudgeBegin" },
		audio: 2,
		filter(event, player) {
			return event.player != player && event.player.countCards("j") > 0 && player.inRange(event.player);
		},
		async cost(event, trigger, player) {
			const att = get.attitude(player, trigger.player);
			const nh = trigger.player.countCards("h");
			let eff = get.effect(trigger.player, { name: "sha", isCard: true }, player, player);
			if (!player.canUse({ name: "sha", isCard: true }, trigger.player)) {
				eff = 0;
			}
			event.result = await player
				.discardPlayerCard({
					prompt: get.prompt("yonglve", trigger.player),
					target: trigger.player,
					position: "j",
					ai(button) {
						const name = button.link.viewAs || button.link.name;
						const { att, nh, eff } = get.event();
						const trigger = get.event().getTrigger();
						if (att > 0 && eff >= 0) {
							return 1;
						}
						if (att >= 0 && eff > 0) {
							return 1;
						}
						if (
							att > 0 &&
							(trigger.player.hp >= 3 ||
								trigger.player.hasSkillTag("freeShan", false, {
									player: _status.event.player,
									card: new lib.element.VCard({ name: "sha", isCard: true }),
									type: "use",
								}) ||
								trigger.player.countCards("h", "shan"))
						) {
							if (name == "lebu" && nh > trigger.player.hp) {
								return 1;
							}
							if (name == "bingliang" && nh < trigger.player.hp) {
								return 1;
							}
						}
						return 0;
					},
				})
				.set("att", att)
				.set("nh", nh)
				.set("eff", eff)
				.set("chooseonly", true)
				.forResult();
		},
		logTarget: "player",
		async content(event, trigger, player) {
			await trigger.player.discard({
				cards: event.cards,
				discarder: player,
			});
			let related;
			let used = false;
			if (player.canUse({ name: "sha", isCard: true }, trigger.player)) {
				used = true;
				related = await player.useCard({
					card: get.autoViewAs({ name: "sha", isCard: true }),
					targets: [trigger.player],
				});
			}
			if (!used || !game.hasPlayer2(current => current.hasHistory("damage", evt => evt.getParent(2) == related))) {
				await player.draw();
			}
		},
		//group:'yonglve2'
	},
	yonglve2: {
		trigger: { source: "damage" },
		forced: true,
		popup: false,
		sourceSkill: "yonglve",
		filter(event) {
			return event.parent.skill == "yonglve";
		},
		async content(event, trigger, player) {
			player.storage.yonglve = true;
		},
	},
};

export const translate = {
	hanhaoshihuan: "韩浩史涣",
	shenduan: "慎断",
	shenduan_info: "当你的黑色基本牌因弃置而进入弃牌堆后，你可以将其当做【兵粮寸断】使用（无距离限制）。",
	yonglve: "勇略",
	yonglve_info: "一名其他角色的判定阶段开始时，若其在你攻击范围内，则你可以弃置其判定区里的一张牌，视为对该角色使用一张【杀】。若此【杀】未造成伤害，你摸一张牌。",
	reshenduan: "慎断",
	reshenduan_info: "当你的黑色基本牌或黑色装备牌因弃置而进入弃牌堆后，你可以将其当做【兵粮寸断】使用（无距离限制）。",
	reyonglve: "勇略",
	reyonglve_info: "其他角色的判定阶段开始时，你可以弃置其判定区里的一张牌。然后若该角色在你攻击范围内，你摸一张牌。若其在你攻击范围外，视为你对其使用一张【杀】。",
	"#shenduan1": "良机虽去，尚可截资断源！",
	"#shenduan2": "行军须慎，谋断当绝！",
	"#yonglve1": "不必从言，自有主断！",
	"#yonglve2": "非常之机，当行非常之计！",
	"#hanhaoshihuan:die": "那拈弓搭箭的将军，是何人？",
};

export const characterTitle = {
	hanhaoshihuan: "中军之主",
};

export const characterIntro = {
	hanhaoshihuan: "韩浩和史涣都以忠勇著称，两人皆是曹操心腹将领，共同掌管禁兵。",
};

export const rank = "d";

export const rarity = "junk";
