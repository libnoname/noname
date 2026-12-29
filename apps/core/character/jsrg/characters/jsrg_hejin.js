import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	jsrg_hejin: {
		sex: "male",
		group: "qun",
		hp: 4,
		skills: ["jsrgzhaobing", "jsrgzhuhuan", "jsrgyanhuo"],
	},
};

export const skill = {
	//何进
	jsrgzhaobing: {
		audio: 2,
		trigger: { player: "phaseJieshuBegin" },
		filter(event, player) {
			const hs = player.getCards("h");
			if (!hs.length) {
				return false;
			}
			return hs.every(card => lib.filter.cardDiscardable(card, player, "jsrgzhaobing"));
		},
		async cost(event, trigger, player) {
			const cards = player.getCards("h");
			const num = cards.length;
			event.result = await player
				.chooseTarget(get.prompt(event.skill), `弃置所有手牌，令至多${get.cnNumber(num)}名其他角色依次选择一项：1.正面向上交给你一张【杀】；2.失去1点体力`, [1, num], lib.filter.notMe)
				.set("ai", target => {
					const { player, goon } = get.event();
					if (!goon) {
						return 0;
					}
					return 2 - get.attitude(player, target);
				})
				.set(
					"goon",
					num / 2 <
						game.countPlayer(current => {
							return 2 - get.attitude(player, current) > 0;
						})
				)
				.forResult();
		},
		async content(event, trigger, player) {
			const { targets } = event;
			if (player.countCards("h")) {
				await player.discard(player.getCards("h"));
			}
			for (const target of targets.sortBySeat()) {
				if (!target.isIn()) {
					continue;
				}
				const { bool } = await target
					.chooseToGive(player, `诏兵：交给${get.translation(player)}一张【杀】，或失去1点体力`, card => get.name(card) == "sha")
					.set("ai", card => {
						if (get.event().goon) {
							return 0;
						}
						return 6 - get.value(card);
					})
					.set("goon", get.effect(target, { name: "losehp" }, target, target) >= 0)
					.forResult();
				if (!bool) {
					await target.loseHp();
				}
			}
		},
		ai: { expose: 0.2 },
	},
	jsrgzhuhuan: {
		audio: 2,
		trigger: { player: "phaseZhunbeiBegin" },
		filter(event, player) {
			if (!player.countCards("h")) {
				return false;
			}
			const hs = player.getCards("h", "sha");
			if (!hs.length) {
				return false;
			}
			return hs.every(card => lib.filter.cardDiscardable(card, player, "jsrgzhuhuan"));
		},
		async cost(event, trigger, player) {
			event.result = await player
				.chooseTarget(get.prompt2(event.skill), lib.filter.notMe)
				.set("ai", target => {
					const player = get.player();
					return get.damageEffect(target, player, player);
				})
				.forResult();
		},
		async content(event, trigger, player) {
			const {
				targets: [target],
			} = event;
			await player.showHandcards();
			const hs = player.getCards("h", "sha");
			await player.discard(hs);
			const num = hs.length;
			if (!num) {
				return;
			}
			const result =
				target.countCards("he") < num
					? { bool: false }
					: await target
							.chooseToDiscard(`${get.translation(player)}对你发动了【诛宦】`, `弃置${get.cnNumber(num)}张牌并受到1点伤害；或点击“取消”令其回复1点体力且其摸${get.cnNumber(num)}张牌`, num, "he")
							.set("ai", card => {
								if (get.event().goon) {
									return 0;
								}
								return 5.5 - get.value(card);
							})
							.set("goon", target.hp <= 2 || get.attitude(target, player) >= 0 || player.isHealthy())
							.forResult();
			if (result?.bool) {
				await target.damage();
			} else {
				await player.draw(num);
				await player.recover();
			}
		},
		ai: { expose: 0.2 },
	},
	jsrgyanhuo: {
		inherit: "spyanhuo",
		audio: 2,
		forced: true,
	},
};

export const translate = {
	jsrg_hejin: "起何进",
	jsrg_hejin_prefix: "起",
	jsrgzhaobing: "诏兵",
	jsrgzhaobing_info: "结束阶段，你可以弃置所有手牌，然后令至多X名其他角色依次选择一项：1.正面向上交给你一张【杀】；2.失去1点体力（X为你本次弃置的牌数）。",
	jsrgzhuhuan: "诛宦",
	jsrgzhuhuan_info: "准备阶段，你可以展示所有手牌并弃置所有【杀】，然后令一名其他角色选择一项：1.弃置等量的牌，然后受到1点伤害；2.令你摸等量的牌，然后你回复1点体力。",
	jsrgyanhuo: "延祸",
	jsrgyanhuo_info: "锁定技，当你死亡时，你增加如下全局技能：当有角色使用【杀】时，此【杀】的伤害值基数+1。",
	"#jsrgzhaobing1": "此事，便依本初之言。",
	"#jsrgzhaobing2": "诸侯兵马，皆听我调遣。",
	"#jsrgzhuhuan1": "杀了你们，天下都是我说了算！",
	"#jsrgzhuhuan2": "整顿天下，为国除害！",
	"#jsrgyanhuo1": "附肉之蛆，也想弑主？",
	"#jsrgyanhuo2": "陛下在哪儿？陛下在哪儿！",
	"#jsrg_hejin:die": "太后诏我入宫，汝等这是何意？！",
};

export const characterTitle = {
	jsrg_hejin: "独意误国谋",
};

export const rank = "bm";

export const rarity = "rare";
