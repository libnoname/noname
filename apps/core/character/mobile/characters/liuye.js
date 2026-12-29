import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	liuye: {
		sex: "male",
		group: "wei",
		hp: 3,
		skills: ["polu", "choulve"],
	},
};

export const skill = {
	choulve: {
		init(player, skill) {
			player.addSkill(skill + "_mark");
		},
		onremove(player, skill) {
			player.removeSkill(skill + "_mark");
		},
		getCard(player) {
			let card;
			const history = player.getAllHistory("damage", evt => {
				return evt.card && get.type(evt.card) != "delay";
			});
			if (history.length) {
				const evt = history.at(-1);
				card = {
					name: evt.card.name,
					nature: evt.card.nature,
					isCard: true,
				};
			}
			return card;
		},
		audio: 2,
		trigger: { player: "phaseUseBegin" },
		filter(event, player) {
			return game.hasPlayer(current => {
				return current != player && current.hasCards("he");
			});
		},
		async cost(event, trigger, player) {
			let str = "令一名其他角色交给你一张牌";
			const card = get.info(event.skill).getCard(player);
			if (card) {
				str += `，若其如此做，视为你使用${get.translation(card)}`;
			}
			let goon = true;
			if (card) {
				goon = player.hasValueTarget(card);
			}
			event.result = await player
				.chooseTarget(get.prompt(event.skill), str, (card, player, target) => {
					return target != player && target.hasCards("he");
				})
				.set("ai", target => {
					const { goon, player } = get.event();
					if (!goon) {
						return 0;
					}
					if (!game.hasPlayer(current => current != player && current.hasCards("he") && get.attitude(player, current) >= 0 && get.attitude(current, player) >= 0)) {
						return get.threaten(target, player);
					}
					if (get.attitude(player, target) >= 0 && get.attitude(target, player) >= 0) {
						return Math.sqrt(target.countCards("he"));
					}
					return 0;
				})
				.set("goon", goon)
				.forResult();
		},
		async content(event, trigger, player) {
			const target = event.targets[0];
			const card = get.info(event.name).getCard(player);
			event.choulveCard = card;
			const result = await target
				.chooseToGive("he", player, `${get.translation(player)}对你发动了【筹略】`, `是否交给其一张牌${card ? `，然后其视为使用${get.translation(card)}` : ""}`)
				.set("ai", card => {
					const { player, target } = get.event();
					const att = get.attitude(player, target);
					if (att > 0) {
						return 7 - get.value(card);
					}
					return 0;
				})
				.forResult();
			target.addExpose(0.1);
			if (result?.bool) {
				if (card) {
					await player.chooseUseTarget(card, true, false);
				}
			}
		},
		subSkill: {
			mark: {
				init(player, skill) {
					const card = get.info("choulve").getCard(player);
					if (card) {
						player.storage[skill] = card;
						player.markSkill(skill);
						player.addTip(skill, `${get.translation(skill)} ${get.translation(card)}`);
					}
				},
				onremove(player, skill) {
					delete player.storage[skill];
					player.removeTip(skill);
				},
				trigger: { player: "damageEnd" },
				filter(event, player) {
					return event.card && get.type(event.card) != "delay";
				},
				firstDo: true,
				forced: true,
				popup: false,
				async content(event, trigger, player) {
					const card = {
						name: trigger.card.name,
						nature: trigger.card.nature,
						isCard: true,
					};
					player.storage[event.name] = card;
					player.markSkill(event.name);
					player.addTip(event.name, `${get.translation(event.name)} ${get.translation(card)}`);
				},
				intro: { content: "下次【筹略】可以视为使用$" },
			},
		},
	},
	polu: {
		audio: 2,
		trigger: { player: "phaseZhunbeiBegin" },
		forced: true,
		filter(event, player) {
			if (!lib.inpile.includes("ly_piliche")) {
				return true;
			}
			return get.cardPile(card => card.name == "ly_piliche");
		},
		async content(event, trigger, player) {
			let card;
			if (!lib.inpile.includes("ly_piliche")) {
				card = game.createCard2("ly_piliche", "diamond", 9);
				lib.inpile.push("ly_piliche");
			} else {
				card = get.cardPile(card => card.name == "ly_piliche");
			}
			if (card) {
				await player.gain(card, "gain2");
				if (player.hasUseTarget(card) && player.getCards("h").includes(card) && get.name(card, player) == "ly_piliche") {
					await player.chooseUseTarget(card, true, "nopopup");
				}
			}
		},
		group: "polu_damage",
		subSkill: {
			damage: {
				audio: "polu",
				trigger: { player: "damageEnd" },
				forced: true,
				filter(event, player) {
					return !player.getEquips("ly_piliche").length && event.num > 0;
				},
				getIndex: event => event.num,
				async content(event, trigger, player) {
					await player.draw();
					const card = get.cardPile2(card => get.subtypes(card).includes("equip1") && player.hasUseTarget(card));
					if (card) {
						await player.gain(card, "gain2");
						if (player.hasUseTarget(card) && player.getCards("h").includes(card) && get.name(card, player) == card.name) {
							await player.chooseUseTarget(card, true, "nopopup");
						}
					}
				},
			},
		},
	},
	ly_piliche: {
		equipSkill: true,
		trigger: { source: "damageSource" },
		check(event, player) {
			return get.attitude(player, event.player) * get.value(event.player.getDiscardableCards(player, "e"), event.player) <= 0;
		},
		filter(event, player) {
			return player != event.player && event.player.hasDiscardableCards(player, "he") && event.player.isIn();
		},
		logTarget: "player",
		async content(event, trigger, player) {
			await player.discardPlayerCard(trigger.player, "e", true, trigger.player.countCards("e"));
		},
	},
};

export const translate = {
	ly_piliche: "霹雳车",
	ly_piliche_info: "当你对其他角色造成伤害后，你可以弃置其装备区内的所有牌。",
	polu: "破橹",
	polu_info: `锁定技，回合开始时，若${get.poptip("ly_piliche")}未加入游戏或在牌堆/弃牌堆内，则你获得并使用之；当你受到1点伤害后，若你的装备区里没有${get.poptip("ly_piliche")}，你摸一张牌，然后你获得牌堆中的一张随机武器牌并使用之。`,
	choulve: "筹略",
	choulve_info: "出牌阶段开始时，你可以令一名其他角色交给你一张牌，若其如此做，视为你使用上一张对你造成过伤害且不为延时锦囊牌的牌。",
	liuye: "手杀刘晔",
	liuye_prefix: "手杀",
	"#polu1": "设此发石车，可破袁军高橹。",
	"#polu2": "霹雳之声，震丧敌胆。",
	"#choulve1": "依此计行，可安军心。",
	"#choulve2": "破袁之策，吾已有计。",
	"#liuye:die": "唉，于上不能佐君主，于下不能亲同僚，吾愧为佐世人臣……",
};

export const characterTitle = {
	liuye: "佐世之才",
};

export const rank = "b";

export const rarity = "legend";
