import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	star_dingfeng: {
		sex: "male",
		group: "wu",
		hp: 4,
		skills: ["stardangchen", "starjianyu"],
	},
};

export const skill = {
	//丁奉
	stardangchen: {
		audio: 2,
		trigger: { player: "phaseUseBegin" },
		async cost(event, trigger, player) {
			event.result = await player
				.chooseTarget(get.prompt2(event.skill), (card, player, target) => {
					return player != target && target.countCards("he");
				})
				.set("ai", target => {
					const player = get.player();
					return -get.attitude(player, target);
				})
				.forResult();
		},
		async content(event, trigger, player) {
			const target = event.targets[0];
			if (!target.hasGainableCards(player, "he")) {
				target.chat("无牌可给");
				return;
			}
			let result = await target
				.chooseToGive({
					target: player,
					selectCard: [1, Infinity],
					position: "he",
					allowChooseAll: true,
					ai: card => {
						const { player, target } = get.event();
						const att = get.attitude(player, target);
						if (att <= 0) {
							if (ui.selected.cards.length > 1) {
								return 0;
							}
							return 6 - get.value(card);
						}
						if (ui.selected.cards.length) {
							return 0;
						}
						return 7 - get.value(card);
					},
					forced: true,
				})
				.forResult();
			if (result?.bool && result.cards?.length) {
				const num = result.cards.length;
				const next = player.chooseToDiscard("he", num);
				next.set("prompt", "荡尘：是否弃置" + get.cnNumber(num) + "张牌并获得后续效果？");
				next.set("prompt2", `当你于本回合使用【杀】或普通锦囊牌指定${get.translation(target)}为目标后，可以进行一次判定，若判定的点数为` + num + "的倍数，则此牌额外结算一次");
				next.set("ai", card => {
					const { isDiscard } = get.event();
					if (isDiscard) {
						if (get.tag("draw", card)) {
							return -5;
						} else if (player.getUseValue(card, true, true) > 0) {
							return get.type(card) == "basic" ? 1 : 0.5;
						}
						return 8 - get.value(card);
					}
					return 0;
				});
				next.set(
					"isDiscard",
					(function () {
						const hs = player.getDiscardableCards(player, "h");
						const basic = hs.filter(card => get.type(card) == "basic" && player.getUseValue(card, true, true) > 0);
						if (!basic.length) {
							return false;
						}
						return hs.length - basic.length >= num - 1;
					})()
				);
				result = await next.forResult();
				if (!result?.bool || !result.cards?.length) {
					return;
				}
				player.addTempSkill("stardangchen_buff", { player: "phaseUseEnd" });
				player.setStorage("stardangchen_buff", [num, target], true);
			}
		},
		subSkill: {
			buff: {
				charlotte: true,
				onremove: true,
				audio: "stardangchen",
				trigger: { player: "useCardToPlayered" },
				filter(event, player) {
					const [num, target] = player.getStorage("stardangchen_buff");
					if (event.card.name != "sha" && get.type(event.card) != "trick") {
						return false;
					}
					if (typeof num != "number" || !target?.isIn() || event.target != target) {
						return false;
					}
					return true;
				},
				check(event, player) {
					return get.effect(event.target, event.card, player, player) > 0;
				},
				prompt2(event, player) {
					const [num, target] = player.getStorage("stardangchen_buff");
					return "进行一次判定，若判定结果为" + num + "的倍数，则" + get.translation(event.card) + "额外结算一次";
				},
				async content(event, trigger, player) {
					const [num, target] = player.getStorage("stardangchen_buff");
					const result = await player
						.judge(card => {
							const number = get.number(card);
							return 10 * (0.5 - (number % get.event().num !== 0));
						})
						.set("judge2", result => Boolean(result.bool))
						.set("num", num)
						.forResult();
					const { number } = result;
					if (number % num === 0) {
						trigger.getParent().effectCount++;
						game.log(trigger.card, "额外结算一次");
					}
				},
				intro: {
					content([num, target], player) {
						return `使用【杀】或普通锦囊牌指定${get.translation(target)}可以进行一次判定，若判定的点数为${num}的倍数，则此牌额外结算一次`;
					},
				},
			},
		},
	},
	starjianyu: {
		audio: 2,
		trigger: { global: ["loseAfter", "equipAfter", "addJudgeAfter", "gainAfter", "loseAsyncAfter", "addToExpansionAfter"] },
		getIndex(event, player) {
			if (_status.currentPhase !== player) {
				return false;
			}
			return game.filterPlayer2(target => target !== player && event.getl?.(target)?.es?.length);
		},
		filterTarget: (event, player, name, target) => target,
		logTarget: (event, player, name, target) => target,
		forced: true,
		async content(event, trigger, player) {
			await player.draw();
		},
	},
};

export const translate = {
	star_dingfeng: "星丁奉",
	star_dingfeng_prefix: "星",
	stardangchen: "荡尘",
	stardangchen_info: "出牌阶段开始时，你可以令一名其他角色交给你任意张牌，然后你可以弃置X张牌（X为其交给你的牌数）。若你因此弃牌，则当你于本阶段使用【杀】或普通锦囊牌指定其为目标后，可以进行一次判定，若判定的点数为X的倍数，则此牌额外结算一次。",
	starjianyu: "翦羽",
	starjianyu_info: "锁定技，其他角色在你回合内失去装备区的牌后，你摸一张牌。",
	"#stardangchen1": "举帆据徐塘，寒夜荡敌尘！",
	"#stardangchen2": "无恃敌之不至，恃吾有以胜之！",
	"#starjianyu1": "綝友党甚盛，当翦羽而后诛之。",
	"#starjianyu2": "奉虽不能吏书，犹怀一腔忠胆！",
	"#star_dingfeng:die": "野豕入营，此凶征也。",
};

export const characterTitle = {
	star_dingfeng: "廓清阶陛",
};

export const rank = "b";

export const rarity = "rare";
