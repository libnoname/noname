import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	sp_ganning: {
		sex: "male",
		group: "qun",
		hp: 4,
		skills: ["yinling", "junwei"],
	},
};

export const skill = {
	junwei: {
		trigger: { player: "phaseJieshuBegin" },
		filter(event, player) {
			return player.countExpansions("yinling") >= 3;
		},
		async cost(event, trigger, player) {
			const cards = player.getExpansions("yinling");
			if (cards.length > 3) {
				event.result = await player
					.chooseButton({
						selectButton: 3,
						createDialog: [get.prompt("junwei"), "hidden", cards],
						ai: () => 1,
					})
					.forResult();
				event.result.cards = event.result.links;
			} else {
				event.result = await player
					.chooseBool({ choice: true })
					.set("createDialog", [get.prompt("junwei"), "hidden", cards])
					.set("dialogselectx", true)
					.forResult();
				event.result.cards = cards;
			}
		},
		async content(event, trigger, player) {
			const cards = event.cards;
			await player.loseToDiscardpile({ cards });
			const result = await player
				.chooseTarget({
					forced: true,
					filterTarget: (_card, player, target) => player !== target,
					ai: target => -get.attitude(_status.event.player, target) / Math.sqrt(1 + target.hp),
				})
				.forResult();
			if (!result.bool || !result.targets?.length) {
				return;
			}
			const target = result.targets[0];
			player.line(result.targets);
			const shan = _status.connectMode || target.hasCards("h", card => card.name === "shan");
			let result2 = { bool: false };
			if (shan) {
				result2 = await target
					.chooseCard({
						prompt: `交给${get.translation(player)}一张【闪】，或失去1点体力`,
						filterCard: card => card.name === "shan",
						ai: () => (get.event().target.hp < 3 ? 1 : 0),
					})
					.set("target", target)
					.forResult();
			}
			if (result2.bool) {
				await game.delay();
			}
			ui.clear();
			if (result2.bool) {
				const shanCards = result2.cards;
				target.$throw(shanCards);
				const recipientResult = await player
					.chooseTarget({
						prompt: `将${get.translation(shanCards)}交给一名角色`,
						forced: true,
						filterTarget: (_card, _player, current) => current !== target,
						ai: current => get.attitude(_status.event.player, current) / (current.countCards("h", "shan") + 1),
					})
					.forResult();
				player.line(recipientResult.targets, "green");
				await recipientResult.targets?.[0].gain({ cards: shanCards, animate: "gain2" }).set("giver", player);
				game.log(player, "将", shanCards, "交给", recipientResult.targets?.[0]);
				return;
			}
			await target.loseHp();
			if (!target.hasCards("e")) {
				return;
			}
			const equipmentResult = await player
				.choosePlayerCard({
					position: "e",
					prompt: `将${get.translation(target)}的一张装备牌移出游戏`,
					forced: true,
					target,
				})
				.forResult();
			if (!equipmentResult.bool) {
				return;
			}
			const expansionEvent = target.addToExpansion({
				cards: [equipmentResult.links?.[0]],
				source: target,
				animate: "give",
				gaintag: ["junwei2"],
			});
			target.addSkill("junwei2");
			await expansionEvent;
		},
		ai: {
			combo: "yinling",
		},
	},
	junwei2: {
		mark: true,
		intro: {
			content: "expansion",
			markcount: "expansion",
		},
		onremove(player, skill) {
			const cards = player.getExpansions(skill);
			if (cards.length) {
				player.loseToDiscardpile({ cards });
			}
		},
		trigger: { player: "phaseJieshuBegin" },
		forced: true,
		charlotte: true,
		sourceSkill: "junwei",
		async content(event, trigger, player) {
			const getEquippableCard = () => player.getExpansions("junwei2").find(card => player.canEquip(card, true));
			for (let card = getEquippableCard(); card != null; card = getEquippableCard()) {
				player.$give(card, player, false);
				await game.delay(0.5);
				await player.equip(card);
			}
			player.removeSkill("junwei2");
		},
	},
	yinling: {
		enable: "phaseUse",
		filterCard: { color: "black" },
		position: "he",
		marktext: "锦",
		intro: {
			content: "expansion",
			markcount: "expansion",
		},
		onremove(player, skill) {
			const cards = player.getExpansions(skill);
			if (cards.length) {
				player.loseToDiscardpile({ cards });
			}
		},
		filter(event, player) {
			return player.hasCards("he", { color: "black" }) && player.countExpansions("yinling") < 4;
		},
		filterTarget(card, player, target) {
			return target.hasCards("he") && target !== player;
		},
		check(card) {
			return 6 - get.value(card);
		},
		async content(event, trigger, player) {
			const { target } = event;
			const result = await player
				.choosePlayerCard({
					target,
					position: "hej",
					forced: true,
				})
				.forResult();
			if (!result.bool || !result.links?.length) {
				return;
			}
			await player.addToExpansion({
				cards: result.links,
				source: target,
				animate: "give",
				gaintag: ["yinling"],
			});
		},
		ai: {
			order: 10.1,
			expose: 0.1,
			result: {
				target(player, target) {
					if (target.hasSkill("tuntian")) {
						return 0;
					}
					const es = target.getCards("e");
					const nh = target.countCards("h");
					const noe = es.length === 0 || target.hasSkillTag("noe");
					const noe2 = es.length === 1 && es[0].name === "baiyin" && target.hp < target.maxHp;
					const noh = nh === 0 || target.hasSkillTag("noh");
					if (noh && noe) {
						return 0;
					}
					if (noh && noe2) {
						return 0.01;
					}
					if (get.attitude(player, target) <= 0) {
						return target.countCards("he") ? -1.5 : 1.5;
					}
					const js = target.getCards("j");
					if (js.length) {
						const jj = js[0].viewAs ? { name: js[0].viewAs } : js[0];
						if (jj.name === "guohe") {
							return 3;
						}
						if (js.length === 1 && get.effect(target, jj, target, player) >= 0) {
							return -1.5;
						}
						return 2;
					}
					return -1.5;
				},
			},
		},
	},
};

export const translate = {
	sp_ganning: "☆SP甘宁",
	sp_ganning_prefix: "☆SP",
	yinling: "银铃",
	yinling_bg: "锦",
	yinling_info: "出牌阶段，若你的“锦”小于四张，你可以弃置一张黑色牌并指定一名其他角色。若如此做，你将其的一张牌置于你的武将牌上，称为“锦”。",
	junwei: "军威",
	junwei2: "军威",
	junwei_info: "结束阶段开始时，你可以移去三张“锦”。若如此做，你须指定一名角色并令其选择一项：1.展示一张【闪】，然后你将此【闪】交给一名其他角色。2.该角色失去1点体力，然后你将其装备区内的一张牌移出游戏。该角色的回合结束后，将以此法移出游戏的装备牌移回原处。",
};

export const characterTitle = {
	sp_ganning: "怀铃的乌羽",
};

export const rank = "bm";

export const rarity = "rare";
