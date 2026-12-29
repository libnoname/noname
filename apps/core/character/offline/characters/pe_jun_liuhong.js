import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	pe_jun_liuhong: {
		sex: "male",
		group: "qun",
		hp: 4,
		isZhugong: true,
		skills: ["jun_gezhi", "jun_julian"],
		dieAudios: ["jsrg_liuhong"],
	},
};

export const skill = {
	jun_gezhi: {
		audio: "twgezhi",
		trigger: {
			player: "useCard",
		},
		filter(event, player) {
			return (
				player
					.getCards("he")
					.map(card => get.type2(card))
					.toUniqued().length > 2
			);
		},
		async cost(event, trigger, player) {
			event.result = await player
				.chooseCard(get.prompt2(event.skill), 3, "he")
				.set("filterCard", (card, player) => {
					if (!lib.filter.cardRecastable(card, player)) {
						return false;
					}
					return !ui.selected.cards?.some(cardx => get.type2(cardx) === get.type2(card));
				})
				.set("complexCard", true)
				.set("ai", card => 9 - get.value(card))
				.forResult();
		},
		async content(event, trigger, player) {
			await player.recast(event.cards);
			const result = await player
				.chooseButtonTarget({
					createDialog: [
						"革制：请选择一项",
						[
							[
								["recover", "回复1点体力"],
								["limit", "使用下一张牌无次数限制"],
								["damage", "对一名其他角色造成1点伤害"],
							],
							"textbutton",
						],
					],
					filterButton(button) {
						const { player, targetx: targets } = get.event();
						if (button.link === "recover") {
							return player.isDamaged();
						}
						if (button.link === "damage") {
							return game.hasPlayer(current => player !== current && !targets.includes(current));
						}
						return true;
					},
					filterTarget(card, player, target) {
						if (ui.selected.buttons[0]?.link !== "damage") {
							return false;
						}
						const { targetx: targets } = get.event();
						return target !== player && !targets.includes(target);
					},
					forced: true,
					complexSelect: true,
					complexTarget: true,
					selectTarget() {
						if (ui.selected.buttons[0]?.link !== "damage") {
							return -1;
						}
						return 1;
					},
					ai1(button) {
						const { player, targetx: targets } = get.event();
						if (button.link === "recover") {
							return get.recoverEffect(player, player, player);
						}
						if (button.link === "damage") {
							const target = game.filterPlayer(current => player !== current && !targets.includes(current)).maxBy(current => get.damageEffect(current, player, player));
							return get.damageEffect(target, player, player);
						}
						return 1;
					},
					ai2(target) {
						const player = get.player();
						return get.damageEffect(target, player, player);
					},
				})
				.set("targetx", player.getStorage("jun_gezhi_used"))
				.forResult();
			if (result?.bool) {
				if (result.links[0] === "recover") {
					await player.recover();
				}
				if (result.links[0] === "limit") {
					player.addSkill("jun_gezhi_unlimit");
				}
				if (result.links[0] === "damage") {
					player.addSkill("jun_gezhi_used");
					player.markAuto("jun_gezhi_used", result.targets);
					player.line(result.targets, "green");
					await result.targets[0].damage();
				}
			}
		},
		onremove(player) {
			player.removeSkill("jun_gezhi_used");
		},
		subSkill: {
			unlimit: {
				charlotte: true,
				mod: {
					cardUsable: () => Infinity,
				},
				trigger: {
					player: "useCard1",
				},
				forced: true,
				popup: false,
				firstDo: true,
				async content(event, trigger, player) {
					player.removeSkill(event.name);
					if (trigger.addCount !== false) {
						trigger.addCount = false;
						const stat = player.getStat().card;
						const name = trigger.card.name;
						if (typeof stat[name] === "number") {
							stat[name]--;
						}
					}
				},
				mark: true,
				intro: {
					content: "使用的下一张牌无任何次数限制",
				},
			},
			used: {
				charlotte: true,
				onremove: true,
				intro: {
					content: "已对$造成过伤害",
				},
			},
		},
	},
	jun_julian: {
		audio: "jsrgjulian",
		trigger: {
			player: "phaseJieshuBegin",
		},
		zhuSkill: true,
		filter(event, player, name, target) {
			return player.hasZhuSkill("jun_julian") && target.isIn();
		},
		getIndex(event, player) {
			return game.filterPlayer(current => current !== player && current.group === "qun");
		},
		async cost(event, trigger, player) {
			const target = event.indexedData;
			event.result = await target.chooseBool(get.prompt2(event.skill, target, player)).forResult();
			event.result.targets = [target];
		},
		async content(event, trigger, player) {
			const target = event.targets[0];
			await target.draw(2);
			if (target.countCards("he")) {
				await player.gainPlayerCard(target, "he", true);
			}
		},
	},
};

export const translate = {
	pe_jun_liuhong: "君刘宏",
	pe_jun_liuhong_prefix: "君",
	jun_gezhi: "革制",
	jun_gezhi_info: "你使用牌时，可以重铸三种类型的牌各一张，然后选择一项：1.回复1点体力，2.使用的下一张牌无次数限制；3.对一名其他角色造成1点伤害（每名角色限一次）。",
	jun_julian: "聚敛",
	jun_julian_info: "主公技，结束阶段，其他群势力角色可依次摸两张牌；若如此做，你获得其一张牌。",
};

export const characterTitle = {
	pe_jun_liuhong: "长乐未央",
};

export const rank = "b";

export const rarity = "rare";
