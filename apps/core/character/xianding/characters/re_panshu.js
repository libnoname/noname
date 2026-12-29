import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	re_panshu: {
		sex: "female",
		group: "wu",
		hp: 3,
		skills: ["zhiren", "yaner"],
	},
};

export const skill = {
	//潘淑
	zhiren: {
		audio: 2,
		trigger: { player: "useCard" },
		filter(event, player) {
			if (player !== _status.currentPhase && !player.hasSkill("yaner_zhiren")) {
				return false;
			}
			return player.getHistory("useCard", evt => !evt.cards?.length || evt.card.isCard).indexOf(event) === 0;
		},
		frequent: true,
		locked: false,
		async content(event, trigger, player) {
			const nameLength = get.translation(trigger.card.name).length;
			await player.chooseToGuanxing(nameLength);
			if (nameLength < 2) {
				return;
			}

			let shouldChooseJudge = true;
			if (game.hasPlayer(current => current.hasDiscardableCards(player, "e"))) {
				const result = await player
					.chooseTarget({
						prompt: "织纴：是否弃置一名角色装备区内的一张牌？",
						filterTarget: (_card, player, target) => target.hasDiscardableCards(player, "e"),
						ai: target => {
							const attitude = get.attitude(player, target);
							const cards = target.getCards("e");
							let effect = 0;
							for (const card of cards) {
								effect = -(get.value(card, target) - 0.1) * attitude;
							}
							return effect;
						},
					})
					.forResult();
				if (result.bool) {
					const target = result.targets[0];
					player.addExpose(0.15);
					player.line(target, "green");
					await player.discardPlayerCard({
						target,
						position: "e",
						forced: true,
					});
				}
				if (nameLength < 3) {
					return;
				}
				if (!result.bool || get.mode() === "guozhan") {
					shouldChooseJudge = false;
				}
			}

			if (shouldChooseJudge && game.hasPlayer(current => current.hasDiscardableCards(player, "j"))) {
				const result = await player
					.chooseTarget({
						prompt: "织纴：是否弃置一名角色判定区内的一张牌？",
						filterTarget: (_card, player, target) => target.hasDiscardableCards(player, "j"),
						ai: target => {
							const cards = target.getCards("j");
							let effect = 0;
							for (const card of cards) {
								effect = -get.effect(target, card, target, player);
							}
							return effect;
						},
					})
					.forResult();
				if (result.bool) {
					const target = result.targets[0];
					player.addExpose(0.15);
					player.line(target, "green");
					await player.discardPlayerCard({
						target,
						position: "j",
						forced: true,
					});
				}
			}
			if (nameLength < 3) {
				return;
			}

			await player.recover();
			if (nameLength < 4) {
				return;
			}
			await player.draw(get.mode() === "guozhan" ? 2 : 3);
		},
		mod: {
			aiOrder(player, card, num) {
				if (player === _status.currentPhase && !player.getHistory("useCard", evt => evt.card.isCard).length) {
					return num + Math.pow(get.translation(card.name).length, 2);
				}
			},
		},
	},
	yaner: {
		audio: 2,
		trigger: {
			global: ["equipAfter", "addJudgeAfter", "loseAfter", "gainAfter", "loseAsyncAfter", "addToExpansionAfter"],
		},
		filter(event, player) {
			const current = _status.currentPhase;
			if (!current || current === player || !current.isIn() || !current.isPhaseUsing()) {
				return false;
			}
			const evt = event.getl(current);
			return evt && evt.hs && evt.hs.length && !current.hasCards("h");
		},
		usable: 1,
		logTarget() {
			return _status.currentPhase;
		},
		prompt2: "与该角色各摸两张牌",
		check(event, player) {
			return get.attitude(player, _status.currentPhase) > 0;
		},
		async content(event, trigger, player) {
			const target = _status.currentPhase;
			await game.asyncDraw([target, player], 2);
			const e1 = player.getHistory("gain", evt => {
				return evt.getParent(2) === event;
			})[0];
			if (e1 && e1.cards && e1.cards.length === 2 && get.type(e1.cards[0]) === get.type(e1.cards[1])) {
				player.addTempSkill("yaner_zhiren", { player: "phaseBegin" });
				game.log(player, "修改了技能", "#g【织纴】");
			}
			if (target.isIn() && target.isDamaged()) {
				const e2 = target.getHistory("gain", evt => {
					return evt.getParent(2) === event;
				})[0];
				if (e2 && e2.cards && e2.cards.length === 2 && get.type(e2.cards[0]) === get.type(e2.cards[1])) {
					await target.recover();
				}
			}
			await game.delayx();
		},
		subSkill: {
			zhiren: { charlotte: true },
		},
		ai: {
			expose: 0.5,
		},
	},
};

export const translate = {
	re_panshu: "潘淑",
	zhiren: "织纴",
	zhiren_info: "当你于你的回合内使用第一张非转化牌时，你可依次执行以下选项中的前X项：①卜算X。②可弃置场上的一张装备牌和延时锦囊牌。③回复1点体力。④摸三张牌。（X为此牌的名称的字数）",
	zhiren_info_guozhan: "当你于你的回合内使用第一张非转化牌时，你可依次执行以下选项中的前X项：①卜算X。②可弃置场上的一张牌。③回复1点体力。④摸两张牌。（X为此牌的名称的字数）",
	yaner: "燕尔",
	yaner_info: `每回合限一次。当有其他角色于其出牌阶段内失去手牌后，若其没有手牌，则你可以与其各摸两张牌。若其以此法摸得的两张牌类型相同，则其回复1点体力。若你以此法摸得的两张牌类型相同，则你将${get.poptip("zhiren")}中的“你的回合内”改为“一回合内”直至你下回合开始。`,
	"#zhiren1": "穿针引线，栩栩如生。",
	"#zhiren2": "纺绩织纴，布帛可成。",
	"#yaner1": "如胶似漆，白首相随。",
	"#yaner2": "新婚燕尔，亲睦和美。",
	"#re_panshu:die": "有喜必忧，以为深戒！",
};

export const dynamicTranslate = {
	zhiren(player) {
		return "当你于" + (player.hasSkill("yaner_zhiren") ? "一" : "你的") + "回合内使用第一张非转化牌时，你可依次执行以下选项中的前X项：①卜算X。②可弃置场上的一张" + (get.mode() == "guozhan" ? "牌" : "装备牌和延时锦囊牌") + "。③回复1点体力。④摸" + (get.mode() == "guozhan" ? "两" : "三") + "张牌。（X为此牌的名称的字数）。";
	},
};

export const characterTitle = {
	re_panshu: "神女",
};

export const rank = "b";

export const rarity = "rare";
