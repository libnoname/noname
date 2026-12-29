import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	chengong: {
		sex: "male",
		group: "qun",
		hp: 3,
		skills: ["mingce", "zhichi"],
	},
};

export const skill = {
	mingce: {
		enable: "phaseUse",
		usable: 1,
		audio: 2,
		position: "he",
		filterCard(card) {
			return get.name(card) == "sha" || get.type(card) == "equip";
		},
		filter(event, player) {
			return player.countCards("h", "sha") > 0 || player.countCards("he", { type: "equip" }) > 0;
		},
		check(card) {
			return 8 - get.value(card);
		},
		selectTarget: 2,
		multitarget: true,
		discard: false,
		lose: false,
		targetprompt: ["得到牌", "出杀目标"],
		filterTarget(card, player, target) {
			if (ui.selected.targets.length == 0) {
				return player != target;
			} else {
				return ui.selected.targets[0].inRange(target);
			}
		},
		delay: false,
		async content(event, trigger, player) {
			const { cards, targets } = event;
			await player.give(cards, targets[0], true);
			let result;
			if (!lib.filter.filterTarget({ name: "sha", isCard: true }, targets[0], targets[1])) {
				result = { control: "draw_card" };
			} else {
				result = await targets[0]
					.chooseControl({
						prompt: "对" + get.translation(targets[1]) + "使用一张杀，或摸一张牌",
						controls: ["draw_card", "出杀"],
						ai() {
							const { player, target } = get.event();
							if (get.effect(_status.event.target, { name: "sha" }, player, player) > 0) {
								return 1;
							}
							return 0;
						},
					})
					.set("target", targets[1])
					.forResult();
			}
			if (result.control == "draw_card") {
				await targets[0].draw();
			} else {
				await targets[0].useCard({
					card: get.autoViewAs({ name: "sha", isCard: true }),
					targets: [targets[1]],
				});
			}
		},
		ai: {
			result: {
				player(player) {
					var players = game.filterPlayer();
					for (var i = 0; i < players.length; i++) {
						if (players[i] != player && get.attitude(player, players[i]) > 1 && get.attitude(players[i], player) > 1) {
							return 1;
						}
					}
					return 0;
				},
				target(player, target) {
					if (ui.selected.targets.length) {
						return -0.1;
					}
					return 1;
				},
			},
			order: 8.5,
			expose: 0.2,
		},
	},
	zhichi: {
		audio: 2,
		trigger: { player: "damageEnd" },
		audioname: ["re_chengong"],
		audioname2: { sxrm_caocao: "zhichi_sxrm_caocao", tw_sxrm_caocao: "zhichi_sxrm_caocao" },
		forced: true,
		filter(event, player) {
			return _status.currentPhase != player;
		},
		async content(event, trigger, player) {
			player.addTempSkill("zhichi2", ["phaseAfter", "phaseBefore"]);
		},
	},
	zhichi2: {
		audio: "zhichi",
		trigger: { target: "useCardToBefore" },
		audioname: ["re_chengong"],
		audioname2: { sxrm_caocao: "zhichi_sxrm_caocao", tw_sxrm_caocao: "zhichi_sxrm_caocao" },
		forced: true,
		charlotte: true,
		priority: 15,
		sourceSkill: "zhichi",
		filter(event, player) {
			return get.type(event.card) == "trick" || event.card.name == "sha";
		},
		async content(event, trigger, player) {
			game.log(player, "发动了智迟，", trigger.card, "对", trigger.target, "失效");
			trigger.cancel();
		},
		mark: true,
		intro: {
			content: "杀或普通锦囊牌对你无效",
		},
		ai: {
			effect: {
				target(card, player, target, current) {
					if (get.type(card) == "trick" || card.name == "sha") {
						return "zeroplayertarget";
					}
				},
			},
		},
	},
};

export const translate = {
	chengong: "陈宫",
	mingce: "明策",
	zhichi: "智迟",
	zhichi2: "智迟",
	mingce_info: "出牌阶段，你可以交给一名其他角色一张装备牌或【杀】，然后令该角色选择一项：1. 视为对其攻击范围内的另一名由你指定的角色使用一张【杀】。2. 摸一张牌。每回合限一次。",
	zhichi_info: "锁定技，当你于回合外受到伤害后，所有【杀】或普通锦囊牌对你无效直到回合结束。",
	"#mingce1": "如此，霸业可图也。",
	"#mingce2": "如此，一击可擒也。",
	"#zhichi1": "如今之计，唯有退守，再做决断。",
	"#zhichi2": "若吾，早知如此……",
	"#chengong:die": "请出就戮！",
};

export const characterTitle = {
	chengong: "明珠蒙尘",
};

export const characterIntro = {
	chengong: "字公台，东汉末年吕布帐下谋士，东郡东武阳人。性情刚直，足智多谋，年少时与海内知名之士相互结交。192年，陈宫等人主张曹操接任兖州牧。但此后陈宫因曹操杀害边让而与曹操反目，并游说张邈等人背叛曹操迎吕布入兖州，辅助吕布攻打曹操。吕布战败后，随吕布等一同被曹操所擒，决意赴死。",
};

export const rank = "bm";

export const rarity = "rare";
