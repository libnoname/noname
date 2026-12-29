import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	zhaoyan: {
		sex: "female",
		group: "wu",
		hp: 3,
		skills: ["jinhui", "qingman"],
	},
};

export const skill = {
	//赵嫣
	jinhui: {
		audio: 2,
		enable: "phaseUse",
		usable: 1,
		manualConfirm: true,
		async content(event, trigger, player) {
			/** @type { Card[] } */
			const cards = [];
			while (cards.length < 3) {
				const card = get.cardPile2(card => {
					if (cards.some(cardx => cardx.name == card.name)) {
						return false;
					}
					const info = get.info(card, false);
					if (info.ai && info.ai.tag && info.ai.tag.damage) {
						return false;
					}
					return !info.notarget && (info.toself || info.singleCard || !info.selectTarget || info.selectTarget == 1);
				});
				if (card) {
					cards.push(card);
				} else {
					break;
				}
			}
			if (!cards.length) {
				return;
			}

			await player.showCards(cards, `${get.translation(player)}发动了【锦绘】`);
			await game.cardsGotoOrdering(cards);
			if (!game.hasPlayer(current => current !== player)) {
				return;
			}

			let result = await player
				.chooseTarget({
					prompt: "选择【锦绘】的目标",
					filterTarget: lib.filter.notMe,
					forced: true,
					ai(target) {
						const event = get.event();
						const cards = event.getParent().cards.slice(0);

						let max_effect = 0;
						let max_effect_player = 0;
						for (const card of cards) {
							const targetx = lib.skill.jinhui.getUsableTarget(card, target, player);
							if (targetx) {
								const effect2 = get.effect(targetx, card, target, target);
								const effect3 = get.effect(targetx, card, target, player);
								if (effect2 > max_effect) {
									max_effect = effect2;
									max_effect_player = effect3;
								}
							}
						}
						return max_effect_player;
					},
				})
				.forResult();
			if (!result?.bool || !result.targets?.length) {
				return;
			}

			const target = result.targets[0];
			player.line(target, "green");

			const targetCards = cards.filter(card => lib.skill.jinhui.getUsableTarget(card, target, player));
			if (targetCards.length) {
				if (targetCards.length == 1) {
					result = { bool: true, links: targetCards };
				} else {
					result = await target
						.chooseButton({
							createDialog: ["选择按“锦绘”规则使用一张牌", targetCards],
							forced: true,
							ai(button) {
								const event = get.event();
								const player = get.player();
								const target = event.getParent().player;
								const card = button.link;

								const targetx = lib.skill.jinhui.getUsableTarget(card, player, target);
								const effect = get.effect(targetx, card, player, player);
								const cards = event.getParent().cards.slice(0);
								let effect2 = 0;
								let effect3 = 0;
								cards.remove(button.link);
								for (const card of cards) {
									const targetx2 = lib.skill.jinhui.getUsableTarget(card, target, player);
									if (targetx2) {
										effect2 += get.effect(targetx2, card, target, target);
										effect3 += get.effect(targetx2, card, target, player);
									}
								}
								if (effect2 > 0) {
									effect += effect3;
								}
								return effect;
							},
						})
						.forResult();
				}
				if (result?.bool) {
					const card = result.links[0];
					cards.remove(card);
					const targetx = lib.skill.jinhui.getUsableTarget(card, target, player);
					await target.useCard({
						card,
						targets: [targetx],
						addCount: false,
						noai: true,
					});
				}
			}

			const selfCards = cards.filter(card => lib.skill.jinhui.getUsableTarget(card, player, target));
			while (selfCards.length) {
				result = await player
					.chooseButton({
						createDialog: ["是否按“锦绘”规则使用其中一张牌？", selfCards],
						ai(button) {
							const { player, target } = get.event();
							const card = button.link;
							const targetx = lib.skill.jinhui.getUsableTarget(card, player, target);
							return get.effect(targetx, card, player, player);
						},
					})
					.set("target", target)
					.forResult();

				if (!result?.bool) {
					return;
				}
				const card = result.links[0];
				selfCards.remove(card);
				const targetx = lib.skill.jinhui.getUsableTarget(card, player, target);
				if (targetx) {
					await player.useCard({
						card,
						targets: [targetx],
						addCount: false,
						noai: true,
					});
				}
			}
		},
		getUsableTarget(card, player, target) {
			const info = get.info(card, false);
			if (info.toself) {
				return player.canUse(card, player, false) ? player : false;
			}
			return target?.isIn() && player.canUse(card, target, false) ? target : false;
		},
		ai: {
			order: 5,
			result: { player: 1 },
		},
	},
	qingman: {
		audio: 2,
		trigger: { global: "phaseEnd" },
		forced: true,
		logTarget: "player",
		filter(event, player) {
			if (!event.player.isIn()) {
				return false;
			}
			var num = player.countCards("h");
			if (num >= 5) {
				return false;
			}
			var num2 = 0;
			for (var i = 1; i <= 5; i++) {
				num2 += event.player.countEmptySlot(i);
			}
			return num < num2;
		},
		async content(event, trigger, player) {
			var num2 = 0;
			for (var i = 1; i <= 5; i++) {
				num2 += trigger.player.countEmptySlot(i);
			}
			player.drawTo(num2);
		},
	},
};

export const translate = {
	zhaoyan: "赵嫣",
	jinhui: "锦绘",
	jinhui_info: "出牌阶段限一次，你可以随机亮出牌堆中的三张不具有“伤害”标签且使用目标范围为“自己”或“一名角色”的牌，然后选择一名其他角色。该角色选择并按如下“锦绘”规则使用其中一张，然后你可以按如下“锦绘”规则使用剩余的任意张牌：若此牌的使用目标为“自己”，则对自己使用该牌，否则对对方使用该牌（无距离限制且不计入次数限制）。",
	qingman: "轻幔",
	qingman_info: "锁定技，一名角色的回合结束时，你将手牌摸至X张（X为其装备区中空栏的数量）。",
	"#jinhui1": "大则盈尺，小则方寸。",
	"#jinhui2": "十指纤纤，万分机巧。",
	"#qingman1": "经纬分明，片片罗縠。",
	"#qingman2": "罗帐轻幔，可消酷暑烦躁。",
	"#zhaoyan:die": "彩绘锦绣，二者不可缺其一……",
};

export const characterTitle = {
	zhaoyan: "霞蔚青歇",
};

export const characterIntro = {
	zhaoyan: "赵嫣，生卒年不详。东吴方士（一说是丞相）赵达之妹，吴大帝孙权之妃，人称赵夫人。她心灵手巧，多才多艺，有“三绝”之称。孙权曾经想要找擅长绘画之人绘制山川地势军阵之图。赵达举荐了自己的妹妹。赵嫣认为水墨容易褪色，不方便在军旅之中保存。自己擅长刺绣，可以在锦帛上绣出孙权所需之图。待制作完成后献于孙权，只见方帛锦绣之上有五岳河海城邑行阵之形，孙权大为赞叹。时人谓之“针绝”。除刺绣之外，赵嫣还擅长绘画织锦，她能用彩丝织成云霞龙蛇之锦，大则盈尺，小则方寸，宫中谓之“机绝”。孙权在昭阳宫居住之时，饱受暑气之扰，以紫绡制成帷帐缓解暑气。赵嫣认为此物不足为贵，她削下自己的头发剖为细丝，以郁夷国出产的神胶连接，花了数月功夫将其制成一顶幔帐，打开之后薄如蝉翼，轻赛寒烟。放下帐帷能笼罩一丈之地，帐内清风自生暑意顿消。收起来则可纳入枕中，携带方便。时人谓之“丝绝”。",
};

export const rank = "am";

export const rarity = "epic";
