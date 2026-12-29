import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	clan_xunchen: {
		sex: "male",
		group: "qun",
		hp: 3,
		skills: ["clansankuang", "clanbeishi", "clandaojie"],
		clans: ["颍川荀氏"],
	},
};

export const skill = {
	//族荀谌
	clansankuang: {
		audio: 2,
		trigger: { player: "useCardAfter" },
		locked: true,
		filter(event, player) {
			if (!game.hasPlayer(current => current != player)) {
				return false;
			}
			const type = get.type2(event.card);
			return player.getRoundHistory("useCard", evt => get.type2(evt.card) == type).indexOf(event) == 0;
		},
		getNum(player) {
			return (player.countCards("ej") > 0) + player.isDamaged() + (Math.max(0, player.hp) < player.countCards("h"));
		},
		async cost(event, trigger, player) {
			const func = (event, player) => {
				const name = event.skill;
				game.countPlayer(target => {
					if (target != player) {
						target.prompt(get.translation(name) + get.info(name).getNum(target));
					}
				});
			};
			if (event.player == game.me) {
				func(event, player);
			} else if (event.isOnline()) {
				player.send(func, event, player);
			}
			const cards = trigger.cards.filterInD("oe");
			event.result = await player
				.chooseTarget("三恇：选择一名其他角色", "令其交给你至少X张牌" + (cards.length ? "，然后其获得" + get.translation(cards) : "") + "（X为以下条件中其满足的项数：场上有牌、已受伤、体力值小于手牌数）", true, lib.filter.notMe)
				.set("ai", target => {
					const { player, goon } = get.event();
					const att = get.attitude(player, target),
						num = lib.skill.clansankuang.getNum(target);
					if (num == 0) {
						return att;
					}
					if (goon) {
						return -att;
					}
					return -Math.sqrt(Math.abs(att)) - lib.skill.clansankuang.getNum(target);
				})
				.set(
					"goon",
					Math.max.apply(
						Math,
						trigger.cards.map(i => get.value(i))
					) <= 5 || trigger.cards.filterInD("oe").length == 0
				)
				.forResult();
		},
		async content(event, trigger, player) {
			const {
				targets: [target],
			} = event;
			const num = lib.skill.clansankuang.getNum(target),
				num2 = target.countCards("he");
			const cards = trigger.cards.filterInD("oe");
			const result =
				num2 == 0
					? { bool: false }
					: await target
							.chooseToGive(player, "he", num > 0, [Math.min(num2, num), Infinity], "allowChooseAll")
							.set("ai", get.unuseful)
							.set("prompt", num > 0 ? "是否交给" + get.translation(player) + "任意张牌" + (cards.length ? "并获得" + get.translation(cards) : "") + "？" : "交给" + get.translation(player) + "至少" + get.cnNumber(num) + "张牌")
							.forResult();
			if (!result?.bool || !result.cards?.length || !cards.length) {
				return;
			}
			await game.delayx();
			if (trigger.cards.filterInD().length) {
				await target.gain(trigger.cards.filterInD(), "gain2", "bySelf");
			} else if (trigger.cards.filterInD("e").length) {
				await target.gain(trigger.cards.filterInD("e"), get.owner(trigger.cards.filterInD("e")[0]), "give");
			}
		},
		ai: {
			reverseOrder: true,
			skillTagFilter(player) {
				if (player.getHistory("useCard", evt => get.type(evt.card) == "equip").length > 0) {
					return false;
				}
			},
			effect: {
				target_use(card, player, target) {
					if (player == target && get.type(card) == "equip" && !player.getHistory("useCard", evt => get.type(evt.card) == "equip").length == 0) {
						return [1, 3];
					}
				},
			},
			threaten: 1.6,
		},
	},
	clanbeishi: {
		init(player, skill) {
			if (player.getStorage(skill).length > 0) return;
			player.addSkill(skill + "_mark");
			const history = player.getAllHistory("useSkill", evt => evt.skill == "clansankuang");
			if (history.length) {
				const { targets } = history[0];
				player.markAuto(skill, targets);
			}
		},
		onremove: true,
		audio: 2,
		trigger: { global: ["loseAfter", "equipAfter", "addJudgeAfter", "gainAfter", "loseAsyncAfter", "addToExpansionAfter"] },
		forced: true,
		filter(event, player) {
			if (player.isHealthy()) {
				return false;
			}
			const history = player.getAllHistory("useSkill", evt => evt.skill == "clansankuang");
			if (!history.length) {
				return false;
			}
			const target = history[0].targets[0];
			if (target.countCards("h")) {
				return false;
			}
			const evt = event.getl(target);
			return evt?.hs?.length;
		},
		async content(event, trigger, player) {
			await player.recover();
		},
		derivation: "clansankuang",
		ai: { combo: "clansankuang" },
		intro: { content: ["每当$失去最后的手牌，你回复1点体力", '<span style="font-family:yuanli">“唉，我本袁氏故吏，又能做些什么呢……”</span>'].join("<br><br>") },
		subSkill: {
			mark: {
				trigger: { player: "logSkillBegin" },
				silent: true,
				firstDo: true,
				filter(event, player) {
					const history = player.getAllHistory("useSkill", evt => evt.skill == "clansankuang");
					return history.map(evt => evt.event).indexOf(event.getParent()) == 0;
				},
				async content(event, trigger, player) {
					player.markAuto("clanbeishi", trigger.targets);
				},
			},
		},
	},
};

export const translate = {
	clan_xunchen_prefix: "族",
	clan_xunchen: "族荀谌",
	clansankuang: "三恇",
	clansankuang_info: "锁定技，当你每轮第一次使用一种类别的牌后，你令一名其他角色交给你至少X张牌，然后于装备区或处理区内获得你使用的牌对应的所有实体牌（X为以下条件中其满足的项数：场上有牌、已受伤、体力值小于手牌数）。",
	clanbeishi: "卑势",
	clanbeishi_info: `锁定技，当一名角色失去最后的手牌后，若其是你首次发动${get.poptip("clansankuang")}的目标角色，你回复1点体力。`,
	"#clansankuang1": "人言可畏，宜常辟之。",
	"#clansankuang2": "天地可敬，可常惧之。",
	"#clanbeishi1": "虎卑其势，将有所逮。",
	"#clanbeishi2": "至山穷水尽，复柳暗花明。",
	"#clan_xunchen:die": "行二臣之为，羞见列祖……",
	"#clandaojie_clan_xunchen1": "此生所重者，慷慨之节也。",
	"#clandaojie_clan_xunchen2": "愿以此身，全清尚之节。",
};

export const characterTitle = {
	clan_xunchen: "挚怯恇恇",
};

export const rank = "am";

export const rarity = "epic";
