import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	tw_zhangning: {
		sex: "female",
		group: "qun",
		hp: 3,
		skills: ["twxingzhui", "twjuchen"],
	},
};

export const skill = {
	//张宁
	twxingzhui: {
		audio: 2,
		enable: "phaseUse",
		usable: 1,
		mahouSkill: true,
		filter(event, player) {
			return !player.hasSkill("twxingzhui_mahou");
		},
		async content(event, trigger, player) {
			await player.loseHp();
			const result = await player
				.chooseControl({
					controls: ["1回合", "2回合", "3回合"],
					prompt: "请选择施法时长",
					ai: () => 2,
				})
				.forResult();
			player.storage.twxingzhui_mahou = [result.index + 1, result.index + 1];
			player.addTempSkill("twxingzhui_mahou", { player: "die" });
		},
		ai: {
			order: 2,
			result: {
				player(player, target) {
					if (!player.hasFriend()) {
						return 0;
					}
					if (player.hp > 1) {
						return 1;
					}
					return 0;
				},
			},
		},
		subSkill: {
			mahou: {
				trigger: { global: "phaseEnd" },
				forced: true,
				popup: false,
				charlotte: true,
				async content(event, trigger, player) {
					const list = player.storage.twxingzhui_mahou;
					list[1]--;
					if (list[1] !== 0) {
						game.log(player, "的", "#g星坠", "魔法剩余", `#g${list[1]}回合`);
						player.markSkill("twxingzhui_mahou");
						return;
					}
					game.log(player, "的", "#g星坠", "魔法生效");
					player.logSkill("twxingzhui");
					const num = list[0];
					event.num = num;
					const cards = get.cards(num * 2);
					await game.cardsGotoOrdering(cards);
					await player.showCards(cards, `${get.translation(player)}发动了【星坠】`);
					player.removeSkill("twxingzhui_mahou");
					const cards2 = cards.filter(card => get.color(card, false) === "black");
					if (!cards2.length) {
						return;
					}
					event.cards2 = cards2;
					let prompt2 = `令一名其他角色获得其中的黑色牌（${get.translation(cards2)}）`;
					if (cards2.length >= num) {
						prompt2 += `，然后对其造成${get.cnNumber(num)}点伤害`;
					}
					const result = await player
						.chooseTarget({
							prompt: "请选择〖星坠〗的目标",
							prompt2,
							filterTarget: lib.filter.notMe,
							ai: target => {
								const player = _status.event.player;
								const parent = _status.event.getParent();
								if (parent.cards2.length >= parent.num) {
									return get.damageEffect(target, player, player, "thunder");
								}
								return get.attitude(player, target);
							},
						})
						.forResult();
					if (!result.bool) {
						return;
					}
					const target = result.targets[0];
					player.line(target);
					await target.gain({
						cards: cards2,
						animate: "gain2",
					});
					if (cards2.length >= num) {
						await target.damage({
							num,
							nature: "thunder",
						});
					}
				},
				mark: true,
				onremove: true,
				marktext: "♗",
				intro: {
					name: "施法：星坠",
					markcount(storage) {
						if (storage) {
							return storage[1];
						}
						return 0;
					},
					content(storage) {
						if (storage) {
							return `经过${storage[1]}个“回合结束时”后，亮出牌堆顶的${get.cnNumber(storage[0] * 2)}张牌并执行后续效果`;
						}
						return "未指定施法效果";
					},
				},
			},
		},
	},
	twjuchen: {
		audio: 2,
		trigger: { player: "phaseJieshuBegin" },
		filter(event, player) {
			return game.hasPlayer(current => current !== player && current.countCards("h") > player.countCards("h")) && game.hasPlayer(current => current !== player && current.hp > player.hp);
		},
		logTarget(event, player) {
			return game.players.sortBySeat(player);
		},
		async content(event, trigger, player) {
			event.num = 0;
			event.cards = [];
			event.targets = game.players.sortBySeat(player);
			for (const target of event.targets) {
				if (target.hasCards("he")) {
					const result = await target
						.chooseToDiscard({
							position: "he",
							forced: true,
						})
						.forResult();
					if (result.bool && Array.isArray(result.cards)) {
						event.cards.addArray(result.cards);
					}
				}
				event.num++;
			}
			await game.delayx();
			const cards = event.cards.filter(i => get.position(i, true) === "d" && get.color(i, false) === "red");
			if (cards.length) {
				await player.gain({
					cards,
					animate: "gain2",
				});
			}
		},
	},
};

export const translate = {
	tw_zhangning: "TW张宁",
	tw_zhangning_prefix: "TW",
	twxingzhui: "星坠",
	twxingzhui_info: `出牌阶段限一次。你可以失去1点体力并${get.poptip("rule_shifa")}：亮出牌堆顶2X张牌，若其中有黑色牌，则你可令一名其他角色获得这些黑色牌。若黑色牌的数量不小于X，则你对其造成X点雷电伤害。`,
	twjuchen: "聚尘",
	twjuchen_info: "结束阶段，若你的手牌数和体力值均不为全场最多，则你可以令所有角色弃置一张牌，然后你获得其中的红色牌。",
	"#twxingzhui1": "中宫黯弱，紫宫当明。",
	"#twxingzhui2": "星坠如雨，月掩轩辕。",
	"#twjuchen1": "流沙聚散，黄巾浮沉。",
	"#twjuchen2": "积土为台，聚尘为砂。",
	"#tw_zhangning:die": "风过烟尘散，雨罢雷音绝……",
};

export const characterTitle = {
	tw_zhangning: "大贤后人",
};

export const rank = "ap";

export const rarity = "legend";
