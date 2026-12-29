import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	clan_xunyu: {
		sex: "male",
		group: "qun",
		hp: 3,
		skills: ["clandingan", "clanfuning", "clandaojie"],
		clans: ["颍川荀氏"],
	},
};

export const skill = {
	//族荀彧
	clandingan: {
		audio: 2,
		trigger: { global: "useCardAfter" },
		filter(event, player) {
			return game.getGlobalHistory("useCard", evt => evt.card.name == event.card.name).indexOf(event) == 1 && game.hasPlayer(target => !event.targets.includes(target) && !player.getStorage("clandingan_used").includes(target)) && !game.getGlobalHistory("everything", evt => evt.name == "dying").length;
		},
		forced: true,
		async content(event, trigger, player) {
			const skill = `${event.name}_used`;
			const pre_targets = game.filterPlayer(target => {
				return !trigger.targets.includes(target) && !player.getStorage(skill).includes(target);
			});
			let result =
				pre_targets.length > 1
					? await player
							.chooseTarget(
								`定安：与一名不为此牌目标的角色各摸一张牌`,
								(card, player, target) => {
									return get.event().targetx.includes(target);
								},
								true
							)
							.set("targetx", pre_targets)
							.set("prompt2", "然后你令一名手牌最多的其他角色执行一项：1.受到你造成的1点伤害；2.弃置手牌中最多的同名牌。")
							.set("ai", target => {
								const { player, targetx } = get.event(),
									getD = current => get.effect(current, { name: "draw" }, player, player);
								const eff = getD(target);
								if (eff > 0) {
									return 2;
								}
								if (ui.selected.targets.every(current => getD(current) > 0 && current.countCards("h") < target.countCards("h"))) {
									return -eff;
								}
								return 0;
							})
							.forResult()
					: {
							bool: true,
							targets: pre_targets,
						};
			if (!result?.bool || !result.targets?.length) {
				return;
			}
			player.addTempSkill(skill);
			player.markAuto(skill, result.targets);
			const targets = [player, ...result.targets.sortBySeat()];
			await game.asyncDraw(targets);
			const currents = game.filterPlayer(target => target != player && target.isMaxHandcard(false, current => current != player));
			if (!currents?.length) {
				return;
			}
			result =
				currents.length == 1
					? { bool: true, targets: currents }
					: await player
							.chooseTarget("定安：选择一名手牌最多的其他角色", true, (card, player, target) => {
								return get.event().targetsx?.includes(target);
							})
							.set("targetsx", currents)
							.set("ai", target => {
								const player = get.player();
								const att = get.attitude(player, target);
								if (att > 0) {
									return 0;
								}
								if (target.countCards("h") > 2) {
									return get.sgnAttitude(player, target) * Math.sqrt(target.countCards("h"));
								}
								return get.damageEffect(target, player, player);
							})
							.forResult();
			if (!result?.bool || !result.targets?.length) {
				return;
			}
			const target = result.targets[0];
			result = await player
				.chooseButton(
					[
						`定安：选择一项令${get.translation(target)}执行`,
						[
							[
								["damage", "受到你造成的1点伤害"],
								["discard", "随机弃置手牌中最多的同名牌"],
							],
							"textbutton",
						],
					],
					true
				)
				.set("target", target)
				.set("ai", button => {
					const { player, target } = get.event();
					if (button.link == "damage") {
						return get.damageEffect(target, player, player);
					}
					return get.sgnAttitude(player, target) * Math.sqrt(target.countCards("h"));
				})
				.forResult();
			if (result?.bool && result.links?.length) {
				player.line(target);
				if (result.links[0] == "damage") {
					await target.damage(player);
				} else {
					const cards = target.getCards("h"),
						names = cards.map(card => get.name(card)),
						maxName = names.toUniqued().maxBy(name => get.numOf(names, name));
					const num = get.numOf(names, maxName);
					const name = names
						.toUniqued()
						.filter(name => get.numOf(names, name) == num)
						.randomGet();
					if (name) {
						const discards = cards.filter(card => get.name(card) == name);
						if (discards?.length) {
							await target.modedDiscard(discards);
						}
					}
				}
			}
		},
		subSkill: {
			used: {
				charlotte: true,
				onremove: true,
			},
		},
	},
	clanfuning: {
		audio: 2,
		trigger: { player: "changeHpAfter" },
		filter(event, player) {
			if (event.changedHp == 0) {
				return false;
			}
			const evts = game.getRoundHistory("changeHp", evt => evt.player == player && evt.changedHp != 0);
			if (evts.indexOf(event) !== 0) {
				return false;
			}
			if (!game.hasPlayer(current => current != player)) {
				return false;
			}
			const num = Math.max(1, player.getDamagedHp());
			return player.countCards("he") >= num;
		},
		async cost(event, trigger, player) {
			const num = Math.max(1, player.getDamagedHp()),
				count = game.countPlayer2(current => current.hasHistory("damage"), true);
			event.result = await player
				.chooseCardTarget({
					prompt: get.prompt2(event.skill),
					filterCard: true,
					position: "he",
					selectCard: [num, Infinity],
					filterTarget: lib.filter.notMe,
					complexCard: true,
					count: count,
					ai1(card) {
						const color = get.color(card),
							{ player, count } = get.event();
						if (!player.isDamaged() || ui.selected.cards.every(cardx => get.color(cardx) == color)) {
							const num = ui.selected.cards.length,
								num2 = player.countCards("h", cardx => !ui.selected.cards.includes(cardx));
							if (count <= num && num2 > player.maxHp) {
								return 15 - get.value(card);
							}
							return 10 - get.value(card);
						}
						return 3 - get.value(card);
					},
					ai2(target) {
						const player = get.player();
						return get.attitude(player, target);
					},
				})
				.forResult();
		},
		async content(event, trigger, player) {
			const {
				cards,
				targets: [target],
			} = event;
			const bool1 = cards.map(card => get.color(card)).toUniqued().length == 1,
				bool2 = cards.length > game.countPlayer2(current => current.hasHistory("damage"), true);
			await player.give(cards, target);
			if (bool1) {
				await player.recover();
			}
			if (bool2) {
				const num = player.countCards("h") - player.maxHp;
				if (num > 0) {
					const count = Math.min(num, player.countDiscardableCards(player, "h"));
					if (count > 0) {
						await player.chooseToDiscard("h", count, true, "allowChooseAll");
					}
				} else if (num < 0) {
					await player.draw(-num);
				}
			}
		},
	},
};

export const translate = {
	clan_xunyu: "族荀彧",
	clan_xunyu_prefix: "族",
	clandingan: "定安",
	clandingan_info: "锁定技，当一个牌名的牌每回合第二次被使用后，若本回合没有角色进入过濒死状态，你与一名非目标角色各摸一张牌（每回合每名角色限一次），然后你对一名手牌最多的其他角色造成1点伤害，或令其随机弃置手牌中最多的同名牌。",
	clanfuning: "抚宁",
	clanfuning_info: "每轮你的体力值首次变化后，可以将至少X张牌交给一名其他角色（X为你已损失体力值），若你交出的牌：颜色均相同，你回复1点体力；数量大于本回合受到过伤害的角色数，你将手牌调整至体力上限。",
	"#clandingan1": "今人心思动，非天子无以讨不臣。",
	"#clandingan2": "现大乱将起，非英杰无以定海内。",
	"#clanfuning1": "内外协一，方定天下社稷。",
	"#clanfuning2": "屯田养战，此为乱世良方。",
	"#clan_xunyu:die": "生无救于时，今唯死矣！",
	"#clandaojie_clan_xunyu1": "魏公之意，恕宁死不从！",
	"#clandaojie_clan_xunyu2": "荀氏家风，唯忠节二字。",
};

export const characterTitle = {
	clan_xunyu: "宏汉公衡",
};

export const rank = "am";

export const rarity = "epic";
