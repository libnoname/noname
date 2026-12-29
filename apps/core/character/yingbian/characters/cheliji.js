import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	cheliji: {
		sex: "male",
		group: "qun",
		hp: 4,
		skills: ["chexuan", "qiangshou"],
		names: "null|null",
	},
};

export const skill = {
	//彻里吉
	chexuan: {
		audio: 2,
		enable: "phaseUse",
		derivation: ["cheliji_sichengliangyu", "cheliji_tiejixuanyu", "cheliji_feilunzhanyu"],
		filter(event, player) {
			return !player.getEquips(5).length && player.countCards("he", { color: "black" }) > 0;
		},
		filterCard: { color: "black" },
		position: "he",
		check(card) {
			return 5 - get.value(card);
		},
		async content(event, trigger, player) {
			const result = await player
				.chooseButton({
					createDialog: ["请选择要装备的宝物", [lib.skill.chexuan.derivation?.map(skillName => ["宝物", "", skillName]), "vcard"]],
					forced: true,
					ai(button) {
						if (button.link[2] === "cheliji_sichengliangyu" && player.countCards("h") < player.hp) {
							return 1;
						}
						return Math.random();
					},
				})
				.forResult();
			if (!result.bool || !result.links?.length) {
				return;
			}
			const name = result.links[0][2];
			const card = game.createCard(name, lib.card[name].cardcolor, 5);
			player.$gain2(card);
			await player.equip(card);
			await game.delay();
		},
		group: "chexuan_lose",
		subfrequent: ["lose"],
		ai: {
			order: 6,
			result: {
				player: 1,
			},
		},
		subSkill: {
			lose: {
				audio: "chexuan",
				trigger: {
					player: "loseAfter",
					global: ["equipAfter", "addJudgeAfter", "gainAfter", "loseAsyncAfter", "addToExpansionAfter"],
				},
				frequent: true,
				filter(event, player) {
					const evt = event.getl(player);
					if (!evt || !evt.es || !evt.es.length) {
						return false;
					}
					if (event.name === "equip" && event.player === player) {
						return false;
					}
					for (const card of evt.es) {
						if (get.subtype(card, false) === "equip5") {
							return true;
						}
					}
					return false;
				},
				async content(event, trigger, player) {
					const result = await player
						.judge(card => {
							if (get.color(card) === "black") {
								return 3;
							}
							return 0;
						})
						.forResult();
					if (!result.bool) {
						return;
					}
					const name = lib.skill.chexuan.derivation?.randomGet();
					const card = game.createCard(name, lib.card[name].cardcolor, 5);
					player.$gain2(card);
					await player.equip(card);
					await game.delay();
				},
			},
		},
	},
	qiangshou: {
		mod: {
			globalFrom(player, target, distance) {
				if (player.getEquips(5).length) {
					return distance - 1;
				}
			},
		},
		ai: {
			combo: "chexuan",
		},
	},
	cheliji_sichengliangyu: {
		trigger: { global: "phaseJieshuBegin" },
		equipSkill: true,
		cardcolor: "heart",
		filter(event, player) {
			return player.countCards("h") < player.hp && player.getEquip("cheliji_sichengliangyu") != null;
		},
		async content(event, trigger, player) {
			await player.draw(2);
			const card = player.getEquip("cheliji_sichengliangyu");
			if (card) {
				await player.discard({ cards: [card] });
			}
		},
	},
	cheliji_tiejixuanyu: {
		trigger: { global: "phaseJieshuBegin" },
		equipSkill: true,
		cardcolor: "club",
		filter(event, player) {
			return player !== event.player && !event.player.hasHistory("sourceDamage") && event.player.hasCards("he") && player.getEquip("cheliji_tiejixuanyu") != null;
		},
		logTarget: "player",
		check(event, player) {
			return get.attitude(player, event.player) < 0;
		},
		async content(event, trigger, player) {
			await trigger.player.chooseToDiscard({
				selectCard: 2,
				position: "he",
				forced: true,
			});
			const card = player.getEquip("cheliji_tiejixuanyu");
			if (card) {
				await player.discard({ cards: [card] });
			}
		},
	},
	cheliji_feilunzhanyu: {
		trigger: { global: "phaseJieshuBegin" },
		equipSkill: true,
		cardcolor: "spade",
		filter(event, player) {
			return player !== event.player && event.player.hasHistory("useCard", card => get.type(card.card) !== "basic") && event.player.hasCards("he") && player.getEquip("cheliji_feilunzhanyu") != null;
		},
		logTarget: "player",
		check(event, player) {
			return get.attitude(player, event.player) <= 0;
		},
		async content(event, trigger, player) {
			const result = await trigger.player
				.chooseCard({
					prompt: `将一张牌交给${get.translation(player)}`,
					position: "he",
					forced: true,
				})
				.forResult();
			if (result.bool && result.cards?.length) {
				await trigger.player.give(result.cards, player);
			}
			const card = player.getEquip("cheliji_feilunzhanyu");
			if (card) {
				await player.discard({ cards: [card] });
			}
		},
	},
};

export const translate = {
	cheliji: "彻里吉",
	chexuan: "车悬",
	chexuan_info: "出牌阶段，若你的装备区里没有宝物牌，你可弃置一张黑色牌，选择一张【舆】置入你的装备区；当你失去装备区里的宝物牌后，你可进行判定，若结果为黑色，将一张随机的【舆】置入你的装备区。",
	qiangshou: "羌首",
	qiangshou_info: "锁定技，若你的装备区内有宝物牌，你与其他角色的距离-1。",
	cheliji_sichengliangyu: "四乘粮舆",
	cheliji_sichengliangyu_bg: "粮",
	cheliji_sichengliangyu_info: "一名角色的回合结束时，若你的手牌数小于体力值，你可以摸两张牌，然后弃置此牌。",
	cheliji_tiejixuanyu: "铁蒺玄舆",
	cheliji_tiejixuanyu_bg: "蒺",
	cheliji_tiejixuanyu_info: "其他角色的回合结束时，若其本回合未造成过伤害，你可以令其弃置两张牌，然后弃置此牌。",
	cheliji_feilunzhanyu: "飞轮战舆",
	cheliji_feilunzhanyu_bg: "轮",
	cheliji_feilunzhanyu_info: "其他角色的回合结束时，若其本回合使用过非基本牌，你可以令其交给你一张牌，然后弃置此牌。",
	"#chexuan1": "兵车疾动，以悬敌首！",
	"#chexuan2": "层层布设，以多胜强！",
	"#cheliji:die": "元气已伤，不如归去……",
};

export const characterTitle = {
	cheliji: "高凉铁骨",
};

export const characterIntro = {
	cheliji: "彻里吉是历史小说《三国演义》中的虚构人物，西羌国王。蜀相诸葛亮伐魏，魏都督曹真驰书赴羌，国王彻里吉即命雅丹丞相与越吉元帅起羌兵一十五万、并战车直扣西平关。后军大败，越吉亡，雅丹被俘，亮将所获羌兵及车马器械，尽给还雅丹，俱放回国。彻里吉感蜀恩义，与之结盟。正史中没有关于彻里吉的记载。",
};

export const rank = "b";

export const rarity = "rare";
