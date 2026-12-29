import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	sp_huaxin: {
		sex: "male",
		group: "wei",
		hp: 3,
		skills: ["yuanqing", "shuchen"],
	},
};

export const skill = {
	yuanqing: {
		audio: 2,
		trigger: { player: "phaseUseEnd" },
		forced: true,
		filter(event, player) {
			return player.hasHistory("useCard", evt => evt.getParent("phaseUse") === event);
		},
		async content(event, trigger, player) {
			const map = {};
			const cards = [];
			player.getHistory("useCard", evt => {
				let type = get.type2(evt.card, false);
				if (!map[type]) {
					map[type] = [];
				}
			});
			for (const card of ui.discardPile.childNodes) {
				let type = get.type2(card, false);
				if (map[type]) {
					map[type].push(card);
				}
			}
			for (const i in map) {
				if (map[i].length) {
					cards.push(map[i].randomGet());
				}
			}
			if (cards.length) {
				player.$gain2(cards, false);
				game.cardsGotoSpecial(cards, "toRenku");
				game.log(player, "将", cards, "置入了仁库");
				game.delayx();
			}
		},
		init(player) {
			player.storage.renku = true;
		},
		ai: {
			combo: "shuchen",
		},
	},
	shuchen: {
		audio: 2,
		init(player) {
			player.storage.renku = true;
		},
		trigger: { global: "dying" },
		forced: true,
		filter(event, player) {
			return _status.renku.length > 3;
		},
		logTarget: "player",
		async content(event, trigger, player) {
			await player.gain(_status.renku, "gain2", "fromRenku");
			await trigger.player.recover();
		},
		ai: {
			combo: "yuanqing",
		},
	},
	hxrenshi: {
		audio: 2,
		enable: "phaseUse",
		filter(event, player) {
			return player.countCards("h") > 0 && (!player.storage.hxrenshi2 || game.hasPlayer(current => !player.storage.hxrenshi2.includes(current)));
		},
		filterCard: true,
		filterTarget(card, player, target) {
			return !player.storage.hxrenshi2 || !player.storage.hxrenshi2.includes(target);
		},
		position: "h",
		discard: false,
		lose: false,
		delay: false,
		check(cardx) {
			let player = _status.event.player;
			if (player.getStorage("debao").length === 1 && (!game.hasPlayer(current => get.attitude(player, current) > 0 && current.hp * 1.5 + current.countCards("h") < 4) || game.hasPlayer(current => get.attitude(player, current) <= 0 && current.hp * 1.5 + current.countCards("h") < 4))) {
				return 0;
			}
			return 5 - get.value(cardx);
		},
		async content(event, trigger, player) {
			const cards = event.cards;
			const target = event.target;
			const targets = event.targets;
			player.addTempSkill("hxrenshi2", "phaseUseEnd");
			player.markAuto("hxrenshi2", targets);
			await player.give(cards, target);
		},
		ai: {
			order: 1,
			result: {
				target(player, target) {
					if (ui.selected.cards.length) {
						return get.value(ui.selected.cards[0], target) + 0.1;
					}
					return 0;
				},
			},
		},
	},
	hxrenshi2: {
		onremove: true,
	},
	debao: {
		audio: 2,
		trigger: { global: "gainAfter" },
		forced: true,
		filter(event, player) {
			if (player === event.player || player.getStorage("debao").length >= player.maxHp) {
				return false;
			}
			let evt = event.getl(player);
			return evt && evt.cards2 && evt.cards2.length > 0;
		},
		async content(event, trigger, player) {
			const cards = get.cards();
			player.markAuto("debao", cards);
			player.$gain2(cards[0], false);
			await game.cardsGotoSpecial(cards);
			game.log(player, "将", cards[0], "放在了武将牌上");
			await game.delayx();
		},
		marktext: "仁",
		intro: { content: "cards", onunmark: "throw" },
		group: "debao_gain",
		subSkill: {
			gain: {
				audio: "debao",
				trigger: { player: "phaseZhunbeiBegin" },
				forced: true,
				filter(event, player) {
					return player.getStorage("debao").length > 0;
				},
				async content(event, trigger, player) {
					const cards = player.storage.debao;
					await player.gain(cards, "gain2", "fromStorage");
					cards.length = 0;
					player.unmarkSkill("debao");
				},
			},
		},
	},
	buqi: {
		audio: 2,
		trigger: { global: "dying" },
		forced: true,
		filter(event, player) {
			return player.getStorage("debao").length > 1;
		},
		logTarget: "player",
		async content(event, trigger, player) {
			const storageCards = player.getStorage("debao");
			const result =
				storageCards.length === 2
					? { bool: true, links: storageCards.slice() }
					: await player
							.chooseButton({
								createDialog: ["不弃：请选择移去两张“仁”", storageCards],
								selectButton: 2,
								forced: true,
							})
							.forResult();
			if (!result.bool) {
				return;
			}
			const cards = result.links;
			player.unmarkAuto("debao", cards);
			player.$throw(cards, 1000);
			game.log(player, "将", cards, "置入了弃牌堆");
			await game.delayx();
			await game.cardsDiscard(cards);
			if (trigger.player.isIn() && trigger.player.isDamaged()) {
				await trigger.player.recover();
			}
		},
		group: "buqi_die",
		subSkill: {
			die: {
				audio: "buqi",
				trigger: { global: "dieAfter" },
				forced: true,
				filter(event, player) {
					return player.getStorage("debao").length > 0;
				},
				async content(event, trigger, player) {
					player.unmarkSkill("debao");
				},
			},
		},
		ai: {
			neg: true,
			combo: "debao",
		},
	},
};

export const translate = {
	sp_huaxin_prefix: "手杀",
	sp_huaxin: "手杀华歆",
	hxrenshi: "仁仕",
	hxrenshi_info: "出牌阶段每名角色限一次。你可以将一张手牌交给一名其他角色。",
	debao: "德保",
	debao_info: "锁定技，当其他角色获得你的牌后，若你的“仁”数小于你的体力上限，则你将牌堆顶的一张牌置于你的武将牌上，称为“仁”。准备阶段，你获得所有“仁”。",
	buqi: "不弃",
	buqi_info: "锁定技，当有角色进入濒死状态时，若你的“仁”数大于1，则你移去两张“仁”并令其回复1点体力。一名角色死亡后，你将所有“仁”置入弃牌堆。",
	yuanqing: "渊清",
	yuanqing_info: "锁定技，出牌阶段结束时，你随机将弃牌堆中你本回合使用过的牌类型的各一张牌置于仁库中。",
	shuchen: "疏陈",
	shuchen_info: "锁定技，当有角色进入濒死状态时，若仁库中的牌数大于三，则你获得仁库中的所有牌，然后其回复1点体力。",
	"#yuanqing1": "怀瑾瑜，握兰桂，而心若芷萱。",
	"#yuanqing2": "嘉言懿行，如渊之清，如玉之洁。",
	"#shuchen1": "陛下应先留心于治道，以征伐为后事也。",
	"#shuchen2": "陛下若修文德，察民疾苦，则天下幸甚。",
	"#sp_huaxin:die": "为虑国计，身损可矣……",
};

export const characterTitle = {
	sp_huaxin: "清素拂蚀",
};

export const rank = "b";

export const rarity = "rare";
