import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	tw_re_fazheng: {
		sex: "male",
		group: "shu",
		hp: 3,
		skills: ["twxuanhuo", "twenyuan"],
		dieAudios: ["fazheng"],
	},
};

export const skill = {
	//法正
	twxuanhuo: {
		audio: "xuanhuo",
		trigger: { player: "phaseDrawEnd" },
		filter(event, player) {
			return player.countCards("he") > 1 && game.countPlayer() > 2;
		},
		async cost(event, trigger, player) {
			const targetAi = target => {
				if (get.attitude(player, target) <= 0) {
					return 0;
				}
				const cardNames = ["sha", "juedou"];
				let num = Math.max(...cardNames.map(name => target.getUseValue({ name, isCard: true }, false)));
				if (target.hasSkillTag("nogain")) {
					num /= 4;
				}
				return num;
			};
			const shouldGive = game.hasPlayer(current => current !== player && targetAi(player, current) > 0);
			event.result = await player
				.chooseCardTarget({
					prompt: get.prompt2(event.skill),
					filterCard: true,
					selectCard: 2,
					position: "he",
					filterTarget: lib.filter.notMe,
					ai1: card => {
						if (!shouldGive) {
							return 0;
						}
						return 7 - get.value(card);
					},
					ai2: targetAi,
				})
				.forResult();
		},
		async content(event, trigger, player) {
			const target = event.targets[0];
			await player.give(event.cards, target);
			if (!game.hasPlayer(current => current !== player && current !== target)) {
				return;
			}
			const secondTargetResult = await player
				.chooseTarget({
					prompt: `选择${get.translation(target)}使用【杀】或【决斗】的目标`,
					forced: true,
					filterTarget: (card, player, current) => current !== player && current !== target,
					ai: current => {
						const cardNames = ["sha", "juedou"];
						return Math.max(
							...cardNames.map(name => {
								const card = { name, isCard: true };
								if (!target.canUse(card, current, false)) {
									return 0;
								}
								return get.effect(current, card, target, player);
							})
						);
					},
				})
				.forResult();
			const target2 = secondTargetResult.targets[0];
			player.line(target2);
			const vcards = [];
			if (target.canUse({ name: "sha", isCard: true }, target2, false)) {
				vcards.push(["基本", "", "sha"]);
			}
			if (target.canUse({ name: "juedou", isCard: true }, target2, false)) {
				vcards.push(["锦囊", "", "juedou"]);
			}
			if (!vcards.length && !target.hasCards("h")) {
				return;
			}

			let choiceIndex;
			if (!vcards.length) {
				choiceIndex = 1;
			} else if (!target.hasCards("h")) {
				choiceIndex = 0;
			} else {
				const choiceResult = await target
					.chooseControl({
						choiceList: [`视为对${get.translation(target2)}使用一张【杀】或【决斗】`, `令${get.translation(player)}获得你的两张牌`],
					})
					.forResult();
				choiceIndex = choiceResult.index;
			}
			if (choiceIndex === 1) {
				await player.gainPlayerCard({
					target,
					selectButton: 2,
					position: "he",
					forced: true,
				});
				return;
			}

			let selectedVCard;
			if (vcards.length === 1) {
				selectedVCard = vcards[0];
			} else {
				const buttonResult = await target
					.chooseButton({
						createDialog: [`请选择要对${get.translation(target2)}使用的牌`, [vcards, "vcard"]],
						forced: true,
						ai: button => get.effect(target2, { name: button.link[2], isCard: true }, target, target),
					})
					.forResult();
				if (!buttonResult.bool) {
					return;
				}
				selectedVCard = buttonResult.links[0];
			}
			await target.useCard({
				card: { name: selectedVCard[2], isCard: true },
				targets: [target2],
				addCount: false,
			});
		},
		ai: {
			expose: 0.15,
		},
	},
	twenyuan: {
		audio: "enyuan",
		group: ["twenyuan1", "twenyuan2"],
	},
	twenyuan1: {
		audio: ["enyuan1.mp3", "enyuan2.mp3"],
		trigger: { player: "gainAfter", global: "loseAsyncAfter" },
		sourceSkill: "twenyuan",
		filter(event, player, triggername, target) {
			return target?.isIn();
		},
		getIndex(event, player) {
			return game
				.filterPlayer(current => {
					if (current == player) {
						return false;
					}
					return event.getl?.(current)?.cards2?.filter(card => event.getg?.(player)?.includes(card)).length >= 2;
				})
				.sortBySeat();
		},
		async cost(event, trigger, player) {
			const { indexedData: target } = event;
			const list = ["摸一张牌"];
			let prompt2 = "令" + get.translation(target) + "摸一张牌";
			if ((!target.countCards("h") || !target.countCards("e")) && target.isDamaged()) {
				list.push("回复1点体力");
				prompt2 += "或回复1点体力";
			}
			list.push("cancel2");
			const { control } = await player
				.chooseControl(list)
				.set("prompt", get.prompt(event.skill, target))
				.set("prompt2", prompt2)
				.set("ai", () => get.event().choice)
				.set(
					"choice",
					(() => {
						if (get.attitude(player, target) > 0) {
							if (get.recoverEffect(target, player, player) >= get.effect(target, { name: "draw" }, player, player) && list.includes("回复1点体力")) {
								return "回复1点体力";
							}
							return 0;
						}
						return "cancel2";
					})()
				)
				.forResult();
			event.result = {
				bool: control !== "cancel2",
				cost_data: control,
				targets: [target],
			};
		},
		async content(event, trigger, player) {
			const {
				targets: [target],
				cost_data,
			} = event;
			await target[cost_data == "回复1点体力" ? "recover" : "draw"]();
		},
	},
	twenyuan2: {
		audio: ["enyuan3.mp3", "enyuan4.mp3"],
		inherit: "xinenyuan2",
		sourceSkill: "twenyuan",
		prompt2: event => `令${get.translation(event.source)}选择一项：1.失去1点体力；2.交给你一张手牌，若此牌的花色不为♥，你摸一张牌。`,
		async content(event, trigger, player) {
			const result = await trigger.source
				.chooseToGive(`恩怨：交给${get.translation(player)}一张手牌，或失去1点体力`, "h", player)
				.set("ai", card => {
					const { player, target } = get.event();
					if (get.attitude(player, target) > 0) {
						if (get.suit(card) != "heart") {
							return 15 - get.value(card);
						}
						return 11 - get.value(card);
					} else {
						let num = 12 - player.hp * 2;
						if (get.suit(card) != "heart") {
							num -= 2;
						}
						return num - get.value(card);
					}
				})
				.forResult();
			if (!result?.bool || !result?.cards?.length) {
				await trigger.source.loseHp();
			} else if (result?.cards?.length && get.suit(result.cards[0]) !== "heart") {
				await player.draw();
			}
		},
	},
};

export const translate = {
	tw_re_fazheng: "TW法正",
	tw_re_fazheng_prefix: "TW",
	twxuanhuo: "眩惑",
	twxuanhuo_info: "摸牌阶段结束时，你可以交给一名其他角色两张牌，然后其选择一项：1.视为对你选择的另一名其他角色使用一张【杀】或【决斗】，2.令你获得其两张牌。",
	twenyuan: "恩怨",
	twenyuan1: "恩怨",
	twenyuan2: "恩怨",
	twenyuan_info: "①当你获得一名其他角色的至少两张牌后，你可以令其摸一张牌，若其手牌区或装备区没有牌，则你可以改为令其回复1点体力。②当你受到1点伤害后，你可令伤害来源选择一项：1.失去1点体力；2.交给你一张手牌，若此牌的花色不为♥，你摸一张牌。",
};

export const characterTitle = {
	tw_re_fazheng: "上兵伐谋",
};

export const rank = "am";

export const rarity = "legend";
