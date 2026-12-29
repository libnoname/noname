import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	xiahoushi: {
		sex: "female",
		group: "shu",
		hp: 3,
		skills: ["qiaoshi", "yanyu"],
		names: "夏侯|null",
	},
};

export const skill = {
	qiaoshi: {
		audio: 2,
		trigger: { global: "phaseJieshuBegin" },
		filter(event, player) {
			return event.player != player && event.player.countCards("h") == player.countCards("h") && event.player.isIn();
		},
		check(event, player) {
			return get.attitude(player, event.player) >= 0;
		},
		logTarget: "player",
		async content(event, trigger, player) {
			game.asyncDraw([trigger.player, player]);
		},
	},
	yanyu: {
		audio: 2,
		enable: "phaseUse",
		filter(event, player) {
			return player.hasCard(card => lib.skill.yanyu.filterCard(card, player), "h");
		},
		filterCard: (card, player) => get.name(card) == "sha" && player.canRecast(card),
		discard: false,
		lose: false,
		delay: false,
		async content(event, trigger, player) {
			const { cards } = event;
			player.recast(cards);
		},
		ai: {
			basic: {
				order: 1,
			},
			result: {
				player: 1,
			},
		},
		group: "yanyu2",
	},
	yanyu2: {
		trigger: { player: "phaseUseEnd" },
		filter(event, player) {
			return (
				player.getHistory("useSkill", function (evt) {
					return evt.event.getParent("phaseUse") == event && evt.skill == "yanyu";
				}).length >= 2
			);
		},
		sourceSkill: "yanyu",
		async cost(event, trigger, player) {
			event.result = await player
				.chooseTarget({
					prompt: get.prompt("yanyu"),
					prompt2: "令一名男性角色摸两张牌",
					filterTarget(card, player, target) {
						return target.hasSex("male") && target !== player;
					},
					ai(target) {
						return get.attitude(_status.event.player, target);
					},
				})
				.forResult();
		},
		logTarget: "targets",
		async content(event, trigger, player) {
			await event.targets[0].draw(2);
		},
	},
	youdi: {
		audio: 2,
		trigger: { player: "phaseJieshuBegin" },
		filter(event, player) {
			return player.countCards("he") > 0;
		},
		async cost(event, trigger, player) {
			event.result = await player
				.chooseTarget({
					prompt: get.prompt("youdi"),
					filterTarget: lib.filter.notMe,
					ai(target) {
						if (!_status.event.goon) {
							return 0;
						}
						if (target.countCards("he") == 0) {
							return 0;
						}
						return -get.attitude(_status.event.player, target);
					},
				})
				.set("goon", player.countCards("h", "sha") <= player.countCards("h") / 3)
				.forResult();
		},
		async content(event, trigger, player) {
			await game.delay();
			const target = event.targets[0];

			const result = await target
				.discardPlayerCard({
					target: player,
					position: "he",
					forced: true,
				})
				.forResult();
			if (result.links?.length && result.links[0].name != "sha" && target.countGainableCards(player, "he")) {
				await player.gainPlayerCard({
					target,
					position: "he",
					forced: true,
				});
			}
		},
		ai: {
			expose: 0.2,
		},
	},
};

export const translate = {
	xiahoushi: "夏侯氏",
	qiaoshi: "樵拾",
	qiaoshi_info: "其他角色的结束阶段开始时，若你的手牌数与其相等，则你可以与其各摸一张牌。",
	yanyu: "燕语",
	yanyu2: "燕语",
	yanyu_info: "出牌阶段，你可以重铸【杀】。出牌阶段结束时，若你于此阶段以此法重铸了至少两张【杀】，则你可以令一名男性角色摸两张牌。",
	youdi: "诱敌",
	youdi_info: "结束阶段开始时，你可以令一名其他角色弃置你的一张牌，若此牌不为【杀】，你获得该角色的一张牌。",
	"#qiaoshi1": "樵心遇郎君，妾心涟漪生。",
	"#qiaoshi2": "樵前情窦开，君后寻迹来。",
	"#yanyu1": "感君一回顾，思君朝与暮。",
	"#yanyu2": "伴君一生不寂寞。",
	"#xiahoushi:die": "愿有来世，不负前缘……",
};

export const characterTitle = {
	xiahoushi: "采缘撷睦",
};

export const characterIntro = {
	xiahoushi: "夏侯渊从女，夏侯霸从妹，出城拾柴时被张飞所得，取其为妻。后生有二女，其中一人为星彩。",
};

export const rank = "b";

export const rarity = "rare";
