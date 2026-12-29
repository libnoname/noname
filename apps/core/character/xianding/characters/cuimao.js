import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	cuimao: {
		sex: "male",
		group: "wei",
		hp: 3,
		skills: ["zhengbi", "fengying"],
		names: "崔|琰-毛|玠",
	},
};

export const skill = {
	//崔琰毛玠
	zhengbi: {
		audio: 2,
		trigger: { player: "phaseUseBegin" },
		filter(event, player) {
			return game.hasPlayer(target => target !== player);
		},
		direct: true,
		async content(event, trigger, player) {
			const { bool, targets } = await player
				.chooseTarget(get.prompt2("zhengbi"), lib.filter.notMe)
				.set("ai", target => {
					const player = get.event().player;
					return -get.attitude(player, target) * target.countCards("he");
				})
				.forResult();
			if (bool) {
				const target = targets[0];
				const str = get.translation(target);
				player.logSkill("zhengbi", target);
				const choiceList = [`此阶段结束时，若${str}本阶段获得过牌，则你获得其手牌区和装备区各一张牌`];
				if (player.countCards("h", { type: "basic" })) {
					choiceList.push(`交给${str}一张基本牌，然后其交给你一张非基本牌或两张基本牌`);
				}
				const { index } = await player
					.chooseControl()
					.set("choiceList", choiceList)
					.set("ai", () => get.event().controls.length - 1)
					.forResult();
				if (index === 0) {
					player.line(target);
					player
						.when("phaseUseEnd")
						.filter(evt => evt === trigger)
						.step(async (event, trigger, player) => {
							if (target.isIn() && target.getHistory("gain", evt => evt.getParent("phaseUse") === trigger).length) {
								player.line(target);
								const num = (target.countGainableCards(player, "h") > 0) + (target.countGainableCards(player, "e") > 0);
								if (num) {
									await player.gainPlayerCard(target, num, "he", true).set("filterButton", button => {
										return !ui.selected.buttons.some(but => get.position(button.link) === get.position(but.link));
									});
								}
							}
						});
				} else {
					const { bool } = await player.chooseToGive(target, { type: "basic" }, true).set("prompt", `征辟：交给${str}一张基本牌`).forResult();
					if (bool) {
						const choices = [];
						if (target.countCards("he", { type: ["trick", "delay", "equip"] })) {
							choices.push("一张非基本牌");
						}
						if (target.countCards("h", { type: "basic" }) > 1) {
							choices.push("两张基本牌");
						}
						if (choices.length) {
							const { control } = await target
								.chooseControl(choices)
								.set("ai", (event, player) => {
									if (choices.length > 1) {
										if (
											player.countCards("he", { type: ["trick", "delay", "equip"] }, card => {
												return get.value(card) < 7;
											})
										) {
											return 0;
										}
										return 1;
									}
									return 0;
								})
								.set("prompt", `征辟：交给${get.translation(player)}…</div>`)
								.forResult();
							const check = control === "一张非基本牌";
							await target.chooseToGive("he", check ? 1 : 2, { type: check ? ["trick", "delay", "equip"] : "basic" }, player, true).set("prompt", `征辟：交给${get.translation(player)}${control}`);
						} else if (target.countCards("h")) {
							await target.give(target.getCards("h"), player);
						}
					}
				}
			}
		},
	},
	fengying: {
		limited: true,
		audio: 2,
		enable: "phaseUse",
		filter(event, player) {
			if (!player.countCards("h")) {
				return true;
			}
			return player.countCards("h") && player.countCards("h") === player.countDiscardableCards(player, "h");
		},
		skillAnimation: true,
		animationColor: "thunder",
		manualConfirm: true,
		async content(event, trigger, player) {
			player.awakenSkill(event.name);
			if (player.countCards("h")) {
				await player.modedDiscard(player.getCards("h"));
			}
			const evt = player.insertPhase();
			player
				.when("phaseBegin")
				.filter(evtx => evtx === evt)
				.step(async () => {
					if (player.isMinHp() && player.maxHp > 0 && player.countCards("h") < player.maxHp) {
						await player.drawTo(player.maxHp);
					}
				});
		},
		ai: {
			order: 0.0001,
			result: {
				player(player) {
					return player.isMinHp() ? 1 : 0;
				},
			},
		},
	},
};

export const translate = {
	cuimao: "崔琰毛玠",
	zhengbi: "征辟",
	zhengbi_info: "出牌阶段开始时，你可以选择一名其他角色并选择一项：①本阶段结束时，若其本阶段得到过牌，则你获得其手牌区和装备区各一张牌；②将一张基本牌交给该角色，然后其交给你一张非基本牌或两张基本牌。",
	fengying: "奉迎",
	fengying_info: "限定技，出牌阶段，你可以弃置所有手牌（无牌则不弃）。若如此做，你于本回合结束后进行一个额外回合，此额外回合开始时，若你的体力值为全场最低，则你将手牌数摸至体力上限。",
	"#zhengbi1": "跅弛之士，在御之而已。",
	"#zhengbi2": "内不避亲，外不避仇。",
	"#fengying1": "二臣恭奉，以迎皇嗣。",
	"#fengying2": "奉旨典选，以迎忠良。",
	"#cuimao:die": "为世所痛惜，冤哉……",
};

export const characterTitle = {
	cuimao: "日出月盛",
};

export const characterIntro = {
	cuimao: "请分别查看「崔琰」和「毛玠」的武将介绍。",
};

export const rank = "b";

export const rarity = "rare";
