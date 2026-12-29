import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	dc_feiyi: {
		sex: "male",
		group: "shu",
		hp: 3,
		skills: ["dcqiansu", "dcxingbang", "dcfanhuo"],
	},
};

export const skill = {
	//费祎
	dcqiansu: {
		audio: 2,
		trigger: { global: "phaseJieshuBegin" },
		filter(event, player) {
			return player != event.player && event.player.countCards("h") > player.countCards("h");
		},
		logTarget: "player",
		async content(event, trigger, player) {
			const result = await player.draw({ num: 3 }).forResult();
			const target = trigger.player;
			if (result?.cards?.length) {
				const cards = result.cards.filter(card => player.getCards("h").includes(card));
				if (!cards?.length) {
					return;
				}
				await player.chooseToGive({
					target,
					position: "h",
					forced: true,
					filterCard(card) {
						return get.event().cards?.includes(card);
					},
					cards,
				});
			}
		},
	},
	dcxingbang: {
		audio: 2,
		enable: "phaseUse",
		usable(skill, player) {
			return player.hasSkill("dcfanhuo_mark") ? 3 : 1;
		},
		filterTarget: lib.filter.notMe,
		async content(event, trigger, player) {
			const target = event.targets[0];
			await player.draw();
			if (!target?.isIn() || !player.hasGainableCards(target, "he")) {
				return;
			}
			let result;
			result = await player.chooseToGive({ forced: true, position: "he", target }).forResult();
			if (result?.bool && result.cards?.length) {
				const card = result.cards[0];
				for (let i = 0; i < 3; i++) {
					if (!target?.isIn() || !target.hasGainableCards(player, "h")) {
						return;
					}
					result = await player.gainPlayerCard({ target, forced: true, position: "h" }).forResult();
					if (result?.bool && result.links?.length) {
						const cardx = result.links[0];
						const sha = get.autoViewAs({ name: "sha", isCard: true }, "unsure");
						if (card == cardx) {
							if (player.canUse(sha, target, false, false)) {
								await player.useCard({ card: sha, targets: [target], addCount: false });
								return;
							}
						}
					}
				}
			}
		},
		ai: {
			order: 5,
			result: {
				player: 1,
				target: -1,
			},
		},
	},
	dcfanhuo: {
		audio: 2,
		enable: "phaseUse",
		manualConfirm: true,
		limited: true,
		skillAnimation: true,
		animationColor: "wood",
		filter(event, player) {
			return player.hasSkill("dcxingbang", null, false, false);
		},
		async content(event, trigger, player) {
			player.awakenSkill(event.name);
			player.addTempSkill(event.name + "_mark");
		},
		subSkill: {
			mark: {
				mark: true,
				charlotte: true,
				intro: {
					content: "本回合兴邦改为出牌阶段限三次，然后此回合结束时你失去3点体力",
				},
				forced: true,
				trigger: { global: "phaseEnd" },
				async content(event, trigger, player) {
					await player.loseHp(3);
				},
			},
		},
		ai: {
			combo: "dcxingbang",
			order: 13,
			result: {
				player(player) {
					if (!player.hasSkill("dcxingbang") || (player.getStat().skill?.dcxingbang ?? 0) >= 3) return 0;
					if (player.hp + player.countCards("hs", card => player.canSaveCard(card, player)) < 3) return 0;
					return !player.hasUnknown() && game.hasPlayer(target => target !== player && get.effect(target, "dcxingbang", player, player) > 0) ? 1 : -1;
				},
			},
		},
	},
};

export const translate = {
	dc_feiyi: "新杀费祎",
	dc_feiyi_prefix: "新杀",
	dcqiansu: "谦素",
	dcqiansu_info: "其他角色的结束阶段，若其手牌数比你多，你可以摸三张牌，然后交给该角色其中一张。",
	dcxingbang: "兴邦",
	dcxingbang_info: "出牌阶段限一次，你可以摸一张牌并交给一名其他角色一张牌。然后你获得其一张手牌，若此牌：是你交给该角色的牌，视为对其使用一张【杀】；不是你交给该角色的牌，重复获得牌的流程（至多获得三张）。",
	dcfanhuo: "泛祸",
	dcfanhuo_info: `限定技，出牌阶段，你可令${get.poptip("dcxingbang")}改为“出牌阶段限三次”直到回合结束，然后你于此回合结束时失去3点体力。`,
	"#dcqiansu1": "但使案牍无冤、仓廪有粟，此心可鉴青天。",
	"#dcqiansu2": "吾本寒素，蒙国厚恩，敢不竭肱股之力！",
	"#dcxingbang1": "凤凰来翔，麒麟吐哺，唯驴骡伏食如故。",
	"#dcxingbang2": "文长、威公，不闻廉颇、蔺相如旧事乎？",
	"#dcfanhuo1": "祎不疑人，人却以不疑杀我。",
	"#dcfanhuo2": "君以刺客戒我，我岂不知白刃可畏？",
	"#dc_feiyi:die": "岁首之酒未冷，刃已入怀。",
};

export const characterTitle = {
	dc_feiyi: "宽济尽忠",
};

export const rank = "ap";

export const rarity = "legend";
