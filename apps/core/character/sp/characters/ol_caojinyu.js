import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	ol_caojinyu: {
		sex: "female",
		group: "wei",
		hp: 3,
		skills: ["olchunhui", "olxiasheng", "olqiumu"],
	},
};

export const skill = {
	//曹金玉
	olchunhui: {
		audio: 2,
		forced: true,
		locked: false,
		trigger: {
			player: ["damageEnd", "phaseZhunbeiBegin"],
		},
		filter(event, player) {
			return game.hasPlayer(target => target != player && target.countCards("h"));
		},
		async content(event, trigger, player) {
			const bool = player.storage[`${event.name}_rewrite`];
			const color = bool ? "black" : "red";
			const result = await player
				.chooseTarget({
					prompt: `###${get.translation(event.name)}###令一名其他角色交给你一手张牌`,
					forced: true,
					filterTarget(card, player, target) {
						return target != player && target.countCards("h");
					},
					ai(target) {
						return -get.attitude(get.player(), target) * (114514 - target.countCards("h"));
					},
				})
				.forResult();
			const {
				targets: [target],
			} = result;
			player.line(target);
			const result2 = await target
				.chooseToGive({
					prompt: `春晖：交给${get.translation(player)}一张手牌`,
					forced: true,
					position: "h",
					target: player,
					ai(card) {
						if (get.color(card, false) == "black") {
							return 7 - get.value(card);
						}
						return 6 - get.value(card);
					},
				})
				.forResult();
			const {
				cards: [card],
			} = result2;
			if (get.color(card, false) == "black") {
				player.setStorage(`${event.name}_effect`, [color, target], true);
				player.addTempSkill(`${event.name}_effect`);
			}
		},
		subSkill: {
			effect: {
				charlotte: true,
				onremove: true,
				trigger: { global: "useCardToTarget" },
				forced: true,
				filter(event, player) {
					return player.storage.olchunhui_effect?.length && get.color(event.card) == player.storage.olchunhui_effect[0] && [player, player.storage.olchunhui_effect[1]].includes(event.target);
				},
				async content(event, trigger, player) {
					const targets = [player, player.storage.olchunhui_effect[1]].sortBySeat(_status.currentPhase);
					await game.doAsyncInOrder(targets, async target => {
						if (target.hasDiscardableCards(target, "h")) {
							await target.chooseToDiscard({ forced: true, position: "h" });
						}
					});
					player.removeSkill(event.name);
				},
				intro: {
					content([color, target], player) {
						return `你或${get.translation(target)}本回合下次成为${get.translation(color)}牌的目标时，你与其各弃一张手牌`;
					},
				},
			},
		},
	},
	olxiasheng: {
		audio: 2,
		trigger: {
			player: ["useCard", "useCard2"],
		},
		filter(event, player, name) {
			const black = player.countCards("h", { color: "black" });
			const red = player.countCards("h", { color: "red" });
			const { targets, card } = event;
			const info = get.info(card);
			const color = get.color(card);
			const bool =
				name == "useCard"
					? true
					: info.allowMultiple !== false &&
						!info.multitarget &&
						targets?.length &&
						game.hasPlayer(target => {
							return !targets.includes(target) && lib.filter.targetEnabled2(card, player, target);
						});
			if (player.storage.olxiasheng_rewrite) {
				return black > red && color == "black" && bool;
			}
			if (name == "useCard") {
				return black < red && color == "black" && bool;
			}
			if (name == "useCard2") {
				return black > red && color == "red" && bool;
			}
			return false;
		},
		forced: true,
		async content(event, trigger, player) {
			if (event.triggername == "useCard") {
				await player.draw({ nodelay: true });
			} else {
				const { targets, card } = trigger;
				const result = await player
					.chooseTarget({
						prompt: `###${get.translation(event.name)}###为${get.translation(card)}增加一个目标`,
						filterTarget(card, player, target) {
							const { targets } = get.event();
							return targets.includes(target);
						},
						ai(target) {
							const card = get.event().getTrigger().card;
							const player = get.player();
							return get.effect(target, card, player, player);
						},
					})
					.set(
						"targets",
						game.filterPlayer(target => {
							return !targets.includes(target) && lib.filter.targetEnabled2(card, player, target);
						})
					)
					.forResult();
				if (result?.bool && result.targets?.length) {
					const {
						targets: [target],
					} = result;
					player.line(target);
					trigger.targets.add(target);
					game.log(target, "成为", card, "的额外目标");
				}
			}
		},
	},
	olqiumu: {
		audio: 2,
		forced: true,
		trigger: { global: "dying" },
		filter(event, player) {
			const color = player.storage.olqiumu_rewrite ? "black" : "red";
			return player.hasHistory("useCard", evt => evt.targets?.includes(event.player) && get.color(evt.card) == color);
		},
		logTarget: "player",
		async content(event, trigger, player) {
			const {
				targets: [target],
			} = event;
			if (!player.storage[`${event.name}_rewrite`]) {
				const list = ["olchunhui", "olxiasheng", "olqiumu"].filter(i => !player.storage[`${i}_rewrite`]);
				const result = await player
					.chooseControl({
						prompt: "秋暮：请选择要修改的技能",
						controls: list,
						choice: 0,
					})
					.forResult();
				const { control } = result;
				game.log(player, "修改了", `#g【${get.translation(control)}】`);
				player.setStorage(`${control}_rewrite`, true);
				const cards = target.getGainableCards(player, "h", card => get.color(card) == "black");
				if (cards.length) {
					await player.gain({
						cards,
						source: target,
						animate: "giveAuto",
					});
				}
			}
		},
	},
};

export const translate = {
	ol_caojinyu: "OL曹金玉",
	ol_caojinyu_prefix: "OL",
	olchunhui: "春晖",
	olchunhui_info: "准备阶段或当你受到伤害后，令一名其他角色交给你一张手牌。若此牌为黑色，本回合你或其下一次成为红色牌的目标时，各弃置一张手牌。",
	olxiasheng: "夏晟",
	olxiasheng_info: "锁定技，若你手牌中：红色牌较多，你使用黑色牌时摸一张牌；黑色牌较多，你使用红色牌可多指定一个目标（无距离限制）。",
	olqiumu: "秋暮",
	olqiumu_info: `锁定技，本回合成为过你的红色牌目标的角色进入濒死状态时，你将${get.poptip("olchunhui")}、${get.poptip("olxiasheng")}或${get.poptip("olqiumu")}描述中的“红色”改为“黑色”，若描述变化，你获得其所有黑色手牌。`,
	"#olchunhui1": "翩翩蝶儿舞流连，缓缓上云间。",
	"#olchunhui2": "渺渺涟漪一圈点，摇漾春如线。",
	"#olxiasheng1": "小池消长夏，撷莲一朵劝何郎。",
	"#olxiasheng2": "茉莉逢初夏，架上荼蘼未了春。",
	"#olqiumu1": "断井残垣，良辰美景奈何天。",
	"#olqiumu2": "朝飞暮卷，顾盼只道韶光贱。",
	"#ol_caojinyu:die": "伤春怯夏悲秋意，何郎却不怜人。",
};

export const dynamicTranslate = {
	olchunhui(player, skill) {
		const bool = player.storage[`${skill}_rewrite`];
		return `准备阶段或当你受到伤害后，令一名其他角色交给你一张手牌。若此牌为黑色，本回合你或其下一次成为${bool ? "黑色" : "红色"}牌的目标时，各弃置一张手牌。`;
	},
	olxiasheng(player, skill) {
		const bool = player.storage[`${skill}_rewrite`];
		return `锁定技，若你手牌中：${bool ? "黑色" : "红色"}牌较多，你使用黑色牌时摸一张牌；黑色牌较多，你使用${bool ? "黑色" : "红色"}牌可多指定一个目标。`;
	},
	olqiumu(player, skill) {
		const bool = player.storage[`${skill}_rewrite`];
		return `锁定技，本回合成为过你的${bool ? "黑色" : "红色"}牌目标的角色进入濒死状态时，你将${get.poptip("olchunhui")}、${get.poptip("olxiasheng")}或${get.poptip("olqiumu")}描述中的“${bool ? "黑色" : "红色"}”均改为“黑色”，若描述变化，你获得其所有黑色手牌。`;
	},
};

export const characterTitle = {
	ol_caojinyu: "春秋盈昃",
};

export const rank = "b";

export const rarity = "rare";
