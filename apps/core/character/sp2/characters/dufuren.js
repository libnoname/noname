import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	dufuren: {
		sex: "female",
		group: "wei",
		hp: 3,
		skills: ["yise", "shunshi"],
		names: "杜|null",
	},
};

export const skill = {
	//杜夫人
	yise: {
		audio: 2,
		trigger: {
			global: "gainAfter",
			player: "loseAsyncAfter",
		},
		filter(event, player, name, target) {
			if (event.name == "loseAsync") {
				if (event.type != "gain") {
					return false;
				}
			}
			return target?.isIn();
		},
		getIndex(event, player) {
			const cards = event.getl?.(player)?.cards2;
			if (!cards?.length) {
				return false;
			}
			return game
				.filterPlayer(current => {
					if (current == player) {
						return false;
					}
					return event.getg?.(current)?.some(card => {
						if (!cards.includes(card)) {
							return false;
						}
						return (get.color(card, player) == "red" && current.isDamaged()) || get.color(card, player) == "black";
					});
				})
				.sortBySeat();
		},
		async cost(event, trigger, player) {
			const target = event.indexedData;
			const colors = ["red", "black"].filter(color => trigger.getg(target).some(card => trigger.getl(player).cards2.includes(card) && get.color(card, player) == color));
			const result = await player
				.chooseButton(
					[
						get.prompt(event.skill, target),
						[
							[
								["recover", `令${get.translation(target)}回复1点体力`],
								["damage", `令${get.translation(target)}下次受到【杀】造成的伤害+1`],
							],
							"textbutton",
						],
					],
					[1, colors.length]
				)
				.set("filterButton", button => {
					const { player, target, colors } = get.event();
					const link = button.link;
					if (link == "recover") {
						return colors.includes("red") && target.isDamaged();
					}
					return colors.includes("black");
				})
				.set("ai", button => {
					const { player, target, colors } = get.event();
					const link = button.link;
					if (link == "recover" && get.recoverEffect(target, player, player) > 0) {
						return 2;
					}
					if (link == "damage" && get.attitude(player, target) < 0) {
						return 1;
					}
					return 0;
				})
				.set("target", target)
				.set("colors", colors)
				.forResult();
			event.result = {
				bool: result?.bool,
				cost_data: result?.links,
				targets: [target],
			};
		},
		async content(event, trigger, player) {
			const { indexedData: target, cost_data } = event;
			if (cost_data.includes("recover")) {
				await target.recover();
			}
			if (cost_data.includes("damage")) {
				target.addSkill(event.name + "_damage");
				target.addMark(event.name + "_damage", 1, false);
				game.log(target, "下一次受到【杀】的伤害", "#g+1");
			}
		},
		subSkill: {
			damage: {
				charlotte: true,
				onremove: true,
				trigger: { player: "damageBegin3" },
				filter(event, player) {
					return event.card?.name == "sha";
				},
				forced: true,
				popup: false,
				async content(event, trigger, player) {
					trigger.num += player.countMark(event.name);
					player.removeSkill(event.name);
				},
				intro: { content: "下一次受到杀的伤害+#" },
			},
		},
	},
	shunshi: {
		audio: 2,
		trigger: { player: ["damageEnd", "phaseZhunbeiBegin"] },
		filter(event, player) {
			return (event.name != "damage" || player != _status.currentPhase) && player.countCards("he") > 0 && game.hasPlayer(current => current != player && current != event.source);
		},
		async cost(event, trigger, player) {
			event.result = await player
				.chooseCardTarget({
					prompt: get.prompt2(event.skill),
					filterCard: true,
					filterTarget(card, player, target) {
						return target != player && target != _status.event.source;
					},
					position: "he",
					source: trigger.source,
					ai1(card) {
						const { player, source } = get.event();
						if (player.hasSkill("yise")) {
							if (
								get.color(card, player) == "red" &&
								game.hasPlayer(current => {
									return current != player && current != source && current.isDamaged() && get.recoverEffect(current, player, player) > 0;
								})
							) {
								return 10 - get.value(card);
							}
							if (get.color(card, player) == "black") {
								return 4 - get.value(card);
							}
						}
						return 8 - get.value(card);
					},
					ai2(target) {
						const player = get.player(),
							card = ui.selected.cards[0];
						if (player.hasSkill("yise")) {
							if (get.color(card) == "red" && target.isDamaged()) {
								return 2 * get.recoverEffect(target, player, player);
							}
							if (get.color(card) == "black") {
								return -get.attitude(player, target);
							}
						}
						if (get.value(card, target) < 0) {
							return -get.attitude(player, target);
						}
						if (get.value(card, target) < 1) {
							return 0.01 * -get.attitude(player, target);
						}
						return Math.max(1, get.value(card, target) - get.value(card, player)) * get.attitude(player, target);
					},
				})
				.forResult();
		},
		async content(event, trigger, player) {
			await player.give(event.cards, event.targets[0]);
			player.addMark(event.name + "_mark", 1, false);
			player.addTempSkill(event.name + "_mark", { player: "phaseEnd" });
		},
		subSkill: {
			mark: {
				charlotte: true,
				onremove: true,
				trigger: { player: "phaseDrawBegin2" },
				filter(event, player) {
					return !event.numFixed;
				},
				forced: true,
				popup: false,
				async content(event, trigger, player) {
					trigger.num += player.countMark(event.name);
				},
				mod: {
					maxHandcard(player, num) {
						return num + player.countMark("shunshi_mark");
					},
					cardUsable(card, player, num) {
						if (card.name == "sha") {
							return num + player.countMark("shunshi_mark");
						}
					},
				},
				intro: { content: "拥有#层“顺世”效果" },
			},
		},
	},
};

export const translate = {
	dufuren: "杜夫人",
	yise: "异色",
	yise_info: "其他角色得到你的牌后，若这些牌中：有红色牌，你可令其回复1点体力；有黑色牌，其下次受到因执行【杀】的效果造成的伤害时，此伤害+1。",
	shunshi: "顺世",
	shunshi_info: "准备阶段开始时，或当你于回合外受到伤害后，你可将一张牌交给一名不为伤害来源的其他角色并获得如下效果直到你的回合结束：摸牌阶段的额定摸牌数+1，使用【杀】的次数上限+1，手牌上限+1。",
	"#yise1": "明丽端庄，双瞳剪水。",
	"#yise2": "姿色天然，貌若桃李。",
	"#shunshi1": "顺应时运，得保安康。",
	"#shunshi2": "随遇而安，宠辱不惊。",
	"#dufuren:die": "往事云烟，去日苦多……",
};

export const characterTitle = {
	dufuren: "沛王太妃",
};

export const characterIntro = {
	dufuren: "杜夫人（生卒年不详），东汉末年至三国时人。有异色，原为吕布将秦宜禄之妻，生子秦朗。后为曹操纳为妾，又生曹林、曹衮、金乡公主。",
};

export const rank = "bp";

export const rarity = "rare";
