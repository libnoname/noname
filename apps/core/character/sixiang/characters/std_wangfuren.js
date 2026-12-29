import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	std_wangfuren: {
		sex: "female",
		group: "wu",
		hp: 3,
		skills: ["stdbizun", "stdhuangong"],
		names: "王|null",
	},
};

export const skill = {
	//王美人
	stdbizun: {
		enable: ["chooseToUse"],
		usable: 1,
		onChooseToUse(event) {
			const player = event.player;
			if (!event.stdbizun) {
				const list = get.inpileVCardList(info => {
					if (!["sha", "shan"].includes(info[2])) {
						return false;
					}
					return event.filterCard(get.autoViewAs({ name: info[2], nature: info[3] }, "unsure"), player, event);
				});
				event.set("stdbizun", list);
			}
		},
		hiddenCard(player, name) {
			return ["sha", "shan"].includes(name) && player.countCards("hes", card => get.type(card, player) == "equip");
		},
		filter(event, player) {
			return player.countCards("hes", card => get.type(card, player) == "equip") && event.stdbizun.length > 0;
		},
		chooseButton: {
			dialog(event, player) {
				return ui.create.dialog("避尊", [event.stdbizun, "vcard"]);
			},
			filter(button) {
				return get
					.event()
					.getParent()
					.filterCard(get.autoViewAs({ name: button.link[2], nature: button.link[3] }, "unsure"), get.player(), get.event().getParent());
			},
			check(button) {
				const player = get.player();
				return player.getUseValue(get.autoViewAs({ name: button.link[2], nature: button.link[3] }, "unsure"));
			},
			backup(links, player) {
				return {
					popname: true,
					filterCard(card, player) {
						return get.type(card, player) === "equip";
					},
					selectCard: 1,
					check(card) {
						return 7 - get.value(card);
					},
					position: "hes",
					viewAs: {
						name: links[0][2],
						nature: links[0][3],
					},
					log: false,
					async precontent(event, trigger, player) {
						player.logSkill("stdbizun");
						player
							.when({ player: "useCardAfter" })
							.filter(evt => evt.getParent() == event.getParent())
							.step(async (event, trigger, player) => {
								const target = game.findPlayer(targetx => targetx.canMoveCard() && targetx.isMaxHandcard(true));
								if (target) {
									await target.moveCard();
								}
							});
					},
				};
			},
			prompt(links, player) {
				return `将一张装备牌当做${get.translation(links[0][3]) || ""}${get.translation(links[0][2])}使用`;
			},
		},
		ai: {
			order: 1,
			result: {
				player: 0.5,
			},
		},
	},
	stdhuangong: {
		trigger: {
			player: "loseAfter",
			global: ["equipAfter", "addJudgeAfter", "gainAfter", "loseAsyncAfter", "addToExpansionAfter"],
		},
		filter(event, player) {
			if (player.countCards("ej")) {
				return false;
			}
			const evt = event.getl(player);
			return evt?.es?.length || evt.js?.length;
		},
		forced: true,
		async content(event, trigger, player) {
			await player.draw();
		},
	},
};

export const translate = {
	std_wangfuren: "标王夫人",
	std_wangfuren_prefix: "标",
	stdbizun: "避尊",
	stdhuangong: "还宫",
	stdbizun_info: "每回合限一次，你可以将一张装备牌当【杀】或【闪】使用，然后手牌数唯一最多的角色可以移动场上一张牌。",
	stdhuangong_info: "锁定技，当你失去场上的最后一张牌后，你摸一张牌。",
};

export const characterTitle = {
	std_wangfuren: "敬怀皇后",
};

export const rank = "bm";

export const rarity = "rare";
