import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	ca_lijue: {
		sex: "male",
		group: "qun",
		hp: 6,
		skills: ["cacuixi", "cajujun"],
	},
};

export const skill = {
	//长安李傕
	cacuixi: {
		audio: "xinfu_langxi",
		enable: "phaseUse",
		usable: 2,
		filterCard: lib.filter.cardDiscardable,
		filter(event, player) {
			return player.countCards("h");
		},
		position: "h",
		selectCard: [1, Infinity],
		check(card) {
			if (ui.selected?.cards?.length >= 3) {
				return 0;
			}
			return 4 - get.value(card);
		},
		allowChooseAll: true,
		async content(event, trigger, player) {
			const num = event.cards.length;
			const targets = game.filterPlayer(current => current.hp < player.hp);
			if (!targets.length) {
				return;
			}
			let result =
				targets.length > 2
					? await player
							.chooseTarget("摧袭：与两名体力值小于你的角色各展示牌堆顶一张牌", (card, player, target) => target.hp < player.hp, 2, true)
							.set("ai", target => get.damageEffect(target, get.player(), get.player()))
							.forResult()
					: { bool: true, targets: targets };

			let list = [player];
			if (result?.targets?.length) {
				list.addArray(result.targets);
			}
			list = list.toUniqued().sortBySeat(player);
			let cardMap = [];
			for (const current of list) {
				const cards = get.cards();
				await game.cardsGotoOrdering(cards);
				await current.showCards(cards, `${get.translation(current)}发动了【摧袭】`);
				cardMap.push([cards[0], get.number(cards[0], false), current]);
				if (player === current && get.number(cards[0], false) === 1) {
					player.chat("这河里吗？");
				}
			}
			result = await player
				.chooseBool()
				.set("createDialog", [
					`摧袭：是否令你的点数+${num}？`,
					[
						cardMap,
						(item, type, position, noclick, node) => {
							node = ui.create.buttonPresets.card(item[0], type, position, noclick);
							game.createButtonCardsetion(item[2].getName(true) + item[1], node);
							return node;
						},
					],
				])
				.set(
					"choice",
					(() => {
						const max = cardMap.map(item => item[1]).maxBy(i => i);
						let bool = false;
						for (const [card, number, target] of cardMap) {
							if (player === target && number <= max) {
								bool = true;
								break;
							}
						}
						if (bool) {
							return true;
						}
						const list = cardMap.map(item => item[2]);
						if (list.remove(player).every(current => get.damageEffect(current, player, player) > 0)) {
							return true;
						}
						return false;
					})()
				)
				.forResult();
			if (result?.bool) {
				player.popup(num);
				game.log(player, "选择作弊使其展示牌点数+", `#g${num}`);
				cardMap = cardMap.map(item => {
					const [card, number, target] = item;
					if (player === target) {
						return [card, number + num, target];
					}
					return item;
				});
			}
			const max = cardMap.map(item => item[1]).maxBy(i => i);
			for (const [card, number, target] of cardMap) {
				target.popup(number);
				game.log(target, "本次展示牌点数为", `#g${number}`);
				if (number < max) {
					player.line(target, "green");
					await target.damage(2);
				}
			}
		},
		ai: {
			order: 9,
			result: {
				player(player, target) {
					if (player.hp <= 2) {
						return 0;
					}
					return game.countPlayer(current => get.damageEffect(current, player, player) > 0 && current.hp < player.hp);
				},
			},
		},
	},
	cajujun: {
		enable: "phaseUse",
		limited: true,
		skillAnimation: true,
		animationColor: "metal",
		manualConfirm: true,
		filter(event, player) {
			return Math.min(player.hp, player.countCards("h")) < player.maxHp;
		},
		async content(event, trigger, player) {
			player.awakenSkill(event.name);
			await player.recoverTo(player.maxHp);
			await player.drawTo(player.maxHp);
			player.addTempSkill("cajujun_norecover", { source: "dieAfter" });
		},
		ai: {
			order: 2,
			result: {
				player(player, target) {
					if (Math.min(player.hp, player.countCards("h")) > 2) {
						return 0;
					}
					return 1;
				},
			},
		},
		subSkill: {
			norecover: {
				charlotte: true,
				mark: true,
				intro: { content: "不能回复体力" },
				trigger: { player: "recoverBefore" },
				forced: true,
				firstDo: true,
				async content(event, trigger, player) {
					trigger.cancel();
				},
				ai: {
					effect: {
						target(card, player, target) {
							if (get.tag(card, "recover")) {
								return "zeroplayertarget";
							}
						},
					},
				},
			},
		},
	},
};

export const translate = {
	ca_lijue: "长安李傕",
	ca_lijue_prefix: "长安",
	cacuixi: "摧袭",
	cacuixi_info: "出牌阶段限两次，你可以弃置任意张手牌，然后依次与两名体力值小于你的角色展示牌堆顶的一张牌，对展示牌点数不为最大的角色造成2点伤害。你可以令你的点数+X（X为你弃置的牌数）。",
	cajujun: "聚军",
	cajujun_info: "限定技，出牌阶段，你可以将手牌和体力值补至体力上限，若如此做，你不能回复体力直到杀死一名角色。",
};

export const characterTitle = {
	ca_lijue: "筹谋长安",
};

export const rank = "am";

export const rarity = "epic";
