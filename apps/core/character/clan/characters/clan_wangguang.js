import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	clan_wangguang: {
		sex: "male",
		group: "wei",
		hp: 3,
		skills: ["clanlilun", "clanjianji", "clanzhongliu"],
		clans: ["太原王氏"],
	},
};

export const skill = {
	//族贝斯塔[doge]
	clanlilun: {
		audio: 2,
		enable: "phaseUse",
		filter(event, player) {
			return player.hasCard(card => get.info("clanlilun").filterCard(card, player), "he");
		},
		filterCard(card, player) {
			if (player.getStorage("clanlilun").includes(card.name)) {
				return false;
			}
			if (ui.selected.cards.length && ui.selected.cards[0].name != card.name) {
				return false;
			}
			const cards = player.getCards("he", cardx => player.canRecast(cardx));
			return cards.includes(card) && cards.filter(i => i.name == card.name).length > 1;
		},
		selectCard: 2,
		position: "he",
		check(card) {
			const player = get.event().player;
			const value = function (card, player) {
				const num = player.getUseValue(card);
				return num > 0 ? num + 1 / (get.value(card) || 0.5) + 7 : 7 - get.value(card);
			};
			if (ui.selected.cards.length && value(card, player) < value(ui.selected.cards[0], player)) {
				return 20 - get.value(card);
			}
			return value(card, player);
		},
		complexCard: true,
		discard: false,
		lose: false,
		delay: 0,
		usable: 1,
		async content(event, trigger, player) {
			await player.recast(event.cards);
			if (!player.storage.clanlilun) {
				player.when({ global: "phaseAfter" }).step(async () => {
					player.unmarkSkill("clanlilun");
					delete player.storage.clanlilun;
				});
			}
			player.markAuto(
				"clanlilun",
				event.cards.slice().map(card => card.name)
			);
			const cards = event.cards.filterInD("d");
			if (cards.some(card => player.hasUseTarget(card))) {
				const { bool, links } = await player
					.chooseButton(["离论：是否使用其中的一张牌？", cards])
					.set("filterButton", button => {
						return get.event().player.hasUseTarget(button.link);
					})
					.set("ai", button => {
						return get.event().player.getUseValue(button.link);
					})
					.forResult();
				if (bool) {
					const card = links[0];
					player.$gain2(card, false);
					await game.delayx();
					await player.chooseUseTarget(true, card, false);
				}
			}
		},
		onremove: true,
		intro: { content: "本回合已重铸过$" },
		ai: {
			order(item, player) {
				let cards = player.getCards("h", card => get.info("clanlilun").filterCard(card, player) && player.getUseValue(card) > 0);
				cards = cards.filter(card => cards.filter(i => i.name == card.name).length > 1);
				if (!cards.length) {
					return 1;
				}
				cards.sort((a, b) => get.order(b) - get.order(a));
				return get.order(cards[0]) - 0.001;
			},
			result: { player: 1 },
		},
	},
	clanjianji: {
		getBool(event, player) {
			const card = new lib.element.VCard({ name: "sha", isCard: true });
			const targets = game.filterPlayer(target => {
				return event.player.getPrevious() == target || event.player.getNext() == target;
			});
			const bool = !targets.some(target => {
				return target.getHistory("useCard").length;
			});
			const goon =
				player.hasUseTarget(card) &&
				!game.getGlobalHistory("useCard", evt => {
					return evt.targets?.some(target => targets.includes(target));
				}).length;
			return [bool, goon];
		},
		limited: true,
		audio: 2,
		trigger: { global: "phaseJieshuBegin" },
		filter(event, player) {
			if (!event.player.isIn()) {
				return false;
			}
			const targets = game.filterPlayer(target => {
				return event.player.getPrevious() == target || event.player.getNext() == target;
			});
			if (!targets.length) {
				return false;
			}
			const [bool, goon] = get.info("clanjianji").getBool(event, player);
			return bool || goon;
		},
		skillAnimation: true,
		animationColor: "watar",
		prompt2(event, player) {
			let str = "";
			const [bool, goon] = get.info("clanjianji").getBool(event, player);
			if (bool) {
				if (goon) {
					str += "你可以";
				}
				str += "与" + get.translation(get.translation(event.player)) + "各摸一张牌";
			}
			if (goon) {
				if (bool) {
					str += "，然后你可以";
				}
				str += "视为使用一张【杀】";
			}
			return str;
		},
		check(event, player) {
			const card = new lib.element.VCard({ name: "sha", isCard: true });
			const [bool, goon] = get.info("clanjianji").getBool(event, player);
			if (player.hasSkill("clanzhongliu")) {
				return goon && player.hasValueTarget(card);
			}
			return (bool && (get.attitude(player, event.player) > 0 || event.player.countCards("h") > player.countCards("h"))) || (goon && player.hasValueTarget(card));
		},
		logTarget: "player",
		async content(event, trigger, player) {
			player.awakenSkill(event.name);
			const card = new lib.element.VCard({ name: "sha", isCard: true });
			const [boolx, goon] = get.info(event.name).getBool(trigger, player);
			if (boolx) {
				let draw = false;
				if (goon) {
					const result = await player
						.chooseBool("是否与" + get.translation(trigger.player) + "各摸一张牌？")
						.set("choice", get.attitude(player, trigger.player) > 0 || trigger.player.countCards("h") > player.countCards("h"))
						.forResult();
					if (result?.bool) {
						draw = true;
					}
				} else {
					draw = true;
				}
				if (draw) {
					await player.draw("nodelay");
					await trigger.player.draw();
				}
			}
			if (goon) {
				await player.chooseUseTarget(card, false, !boolx);
			}
		},
	},
};

export const translate = {
	clan_wangguang: "族王广",
	clan_wangguang_prefix: "族",
	clanlilun: "离论",
	clanlilun_info: "出牌阶段限一次，你可以重铸两张牌名相同的牌（不能是你本回合以此法重铸过的牌名的牌），然后使用其中的一张牌。",
	clanjianji: "见机",
	clanjianji_info: "限定技，一名角色的结束阶段，若其上下家均未于本回合：使用过牌，则你可以与其各摸一张牌；成为过牌的目标，则你可以视为使用一张【杀】。",
	"#clan_wangguang:die": "父过盈渊，子愿代父偿……",
	"#clanlilun1": "明胆异气，不能相生。",
	"#clanlilun2": "心之与声，明为二物。",
	"#clanjianji1": "夫谋大事者，非见利而行。",
	"#clanjianji2": "今爽咎由自取，民心自失尔。",
	"#clanzhongliu_clan_wangguang1": "潮有信，民有心，当依大势而为。",
	"#clanzhongliu_clan_wangguang2": "中流之水不可逆，唯顺尔。",
};

export const characterTitle = {
	clan_wangguang: "才性离异",
};

export const rank = "bp";

export const rarity = "rare";
