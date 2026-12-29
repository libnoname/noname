import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	tw_zongyu: {
		sex: "male",
		group: "shu",
		hp: 3,
		skills: ["twzhibian", "twyuyan"],
		dieAudios: ["sp_zongyu"],
	},
};

export const skill = {
	//宗预
	twzhibian: {
		audio: "zhibian",
		trigger: { player: "phaseUseBegin" },
		filter(event, player) {
			return game.hasPlayer(current => current !== player && player.canCompare(current));
		},
		async cost(event, trigger, player) {
			const canInitiate = player.hasCard(card => card.number >= 14 - player.hp && get.value(card) <= 5);
			event.result = await player
				.chooseTarget({
					prompt: get.prompt(event.skill),
					prompt2: "与一名其他角色拼点",
					filterTarget: (card, player, target) => target !== player && player.canCompare(target),
					ai: target => {
						if (!canInitiate) {
							return false;
						}
						const attitude = get.attitude(player, target);
						if (attitude < 0 && (target.countCards("h") > 1 || target.hasCards("e", card => player.canEquip(card) && get.effect(player, card, target, player) > 0))) {
							return -attitude / Math.sqrt(target.countCards("h"));
						}
						if (!player.isDamaged()) {
							return false;
						}
						if (attitude <= 0) {
							return (1 - attitude) / Math.sqrt(target.countCards("h"));
						}
						return Math.sqrt((2 / attitude) * Math.sqrt(target.countCards("h")));
					},
				})
				.forResult();
		},
		async content(event, trigger, player) {
			const target = event.targets[0];
			const compareResult = await player.chooseToCompare(target).forResult();
			if (!compareResult.bool) {
				await player.loseHp();
				return;
			}

			const controls = [];
			const choiceList = [`将${get.translation(target)}区域中的一张牌移动到你的区域内`, "回复1点体力", "背水！弃置一张非基本牌，并依次执行上述所有选项"];
			if (target.hasCards("h") || target.hasCard(card => player.canEquip(card), "e") || target.hasCard(card => player.canAddJudge(card), "j")) {
				controls.push("选项一");
			} else {
				choiceList[0] = `<span style="opacity:0.5">${choiceList[0]}</span>`;
			}
			if (player.isDamaged()) {
				controls.push("选项二");
			} else {
				choiceList[1] = `<span style="opacity:0.5">${choiceList[1]}</span>`;
			}
			if (!controls.length) {
				return;
			}
			if (controls.length > 1 && player.hasCards("he", card => get.type(card) !== "basic")) {
				controls.push("背水！");
			} else {
				choiceList[2] = `<span style="opacity:0.5">${choiceList[2]}</span>`;
			}
			controls.push("cancel2");
			const controlResult = await player
				.chooseControl({
					controls,
					prompt: "直辩：选择一项",
					choiceList,
					ai: event => {
						if (get.event().controls.includes("背水！") && player.isDamaged() && (target.hasCards("h") || target.hasCards("e", card => player.canEquip(card) && get.value(card, target) >= 4 + player.getDamagedHp()))) {
							return 2;
						}
						if (player.isDamaged() && (player.hp <= 2 || (!target.hasCards("h") && !target.hasCards("e", card => player.canEquip(card) && get.value(card, target) >= 4 + player.getDamagedHp())))) {
							return 1;
						}
						return 0;
					},
				})
				.forResult();
			const control = controlResult.control;
			if (control === "cancel2") {
				return;
			}
			if ((control === "选项一" || control === "背水！") && target.hasCards("hej")) {
				const cardResult = await player
					.choosePlayerCard({
						target,
						position: "hej",
						filterButton(button, player) {
							const card = button.link;
							switch (get.position(card)) {
								case "h":
									return true;
								case "e":
									return player.canEquip(card);
								case "j":
									return player.canAddJudge(card);
								default:
									return false;
							}
						},
						ai: get.buttonValue,
						forced: true,
					})
					.forResult();
				if (cardResult?.bool) {
					const card = cardResult.cards[0];
					switch (get.position(card)) {
						case "h":
							await player.gain({ cards: [card], source: target, animate: "giveAuto" });
							break;
						case "e":
							target.$give(card, player, false);
							await player.equip(card);
							break;
						case "j":
							target.$give(card, player, false);
							await player.addJudge(card);
							break;
					}
				}
			}
			if (control === "选项二" || control === "背水！") {
				await player.recover();
			}

			if (control === "背水！" && player.hasCards("he", card => get.type(card) !== "basic")) {
				await player
					.chooseToDiscard({
						position: "he",
						forced: true,
						filterCard: card => get.type(card) !== "basic",
					})
					.forResult();
			}
		},
	},
	twyuyan: {
		audio: "yuyan",
		trigger: { target: "useCardToTarget" },
		filter(event, player) {
			return event.card.name === "sha" && player.hp < event.player.hp;
		},
		forced: true,
		logTarget: "player",
		async content(event, trigger, player) {
			const num = get.number(trigger.card);
			const str = typeof num === "number" ? `点数大于${get.cnNumber(num)}的` : "非基本";
			const mayHaveCard = card => {
				if (_status.connectMode && get.position(card) === "h") {
					return true;
				}
				return typeof num === "number" ? get.number(card) > num : get.type(card) !== "basic";
			};
			let result;
			if ((typeof num === "number" && num >= 13) || !trigger.player.hasCard(mayHaveCard, "he")) {
				result = { bool: false };
			} else {
				result = await trigger.player
					.chooseCard({
						position: "he",
						filterCard(card) {
							const num = get.event()?.number;
							return typeof num === "number" ? get.number(card) > num : get.type(card) !== "basic";
						},
						prompt: `交给${get.translation(player)}一张${str}牌，或取消${get.translation(trigger.card)}对其的目标`,
						ai: card => {
							if (card.name === "shan" || card.name === "tao" || card.name === "jiu") {
								return 0;
							}
							return 6 - get.value(card);
						},
					})
					.set("number", num)
					.forResult();
			}
			if (result.bool) {
				await trigger.player.give(result.cards, player);
			} else {
				trigger.targets.remove(player);
				trigger.getParent().triggeredTargets2.remove(player);
				trigger.untrigger();
			}
		},
		ai: {
			effect: {
				target_use(card, player, target, current) {
					if (card.name === "sha" && player.hp > target.hp && get.attitude(player, target) < 0) {
						const num = get.number(card);
						const bs = player.getCards("he", cardx => (typeof num === "number" ? get.number(cardx) > num : get.type(cardx) !== "basic") && !["tao", "jiu", "shan"].includes(cardx.name));
						if (bs.length < 2) {
							return 0;
						}
						if (player.hasSkill("jiu") || player.hasSkill("tianxianjiu")) {
							return;
						}
						if (bs.length <= 2) {
							for (const cardx of bs) {
								if (get.value(cardx) < 6) {
									return [1, 0, 1, -0.5];
								}
							}
							return 0;
						}
						return [1, 0, 1, -0.5];
					}
				},
			},
		},
	},
};

export const translate = {
	tw_zongyu: "TW宗预",
	tw_zongyu_prefix: "TW",
	twzhibian: "直辩",
	twzhibian_info: `出牌阶段开始时，你可以与一名其他角色拼点。若你赢，你可以选择一项：{1.将其区域里的一张牌移动到你的对应区域；2.回复1点体力；3.${get.poptip("rule_beishui")}：弃置一张非基本牌}；若你没赢，你失去1点体力。`,
	twyuyan: "御严",
	twyuyan_info: "锁定技，当你成为体力值大于你的角色使用的【杀】的目标时，你令使用者选择一项：1.交给你一张点数大于此【杀】的牌（若此【杀】无点数则改为非基本牌）。2.取消此目标。",
};

export const characterTitle = {
	tw_zongyu: "养身去病",
};

export const rank = "bp";

export const rarity = "epic";
