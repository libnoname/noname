import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	star_caoren: {
		sex: "male",
		group: "wei",
		hp: 4,
		skills: ["starsujun", "starlifeng"],
	},
};

export const skill = {
	//星曹仁
	starsujun: {
		audio: 2,
		trigger: { player: "useCard" },
		filter(event, player) {
			return player.countCards("h", { type: "basic" }) * 2 === player.countCards("h");
		},
		frequent: true,
		locked: false,
		async content(event, trigger, player) {
			await player.draw(2);
		},
		mod: {
			aiOrder(player, card, num) {
				const delta = player.countCards("h") - 2 * player.countCards("h", { type: "basic" });
				if (Math.abs(delta) !== 1) {
					return;
				}
				if (delta === 1 && get.type(card) !== "basic") {
					return delta + 10;
				}
				if (delta === -1 && get.type(card) === "basic") {
					return delta + 10;
				}
			},
		},
	},
	starlifeng: {
		audio: 2,
		enable: "chooseToUse",
		filter(event, player) {
			if (!event.filterCard(get.autoViewAs({ name: "sha", storage: { starlifeng: true } }, "unsure"), player, event) && !event.filterCard(get.autoViewAs({ name: "wuxie", storage: { starlifeng: true } }, "unsure"), player, event)) {
				return false;
			}
			return player.hasCard(card => !player.getStorage("starlifeng_count").includes(get.color(card, player)), "hs");
		},
		chooseButton: {
			dialog(event, player) {
				const list = [];
				if (event.filterCard(get.autoViewAs({ name: "sha", storage: { starlifeng: true } }, "unsure"), player, event)) {
					list.push(["基本", "", "sha"]);
				}
				if (event.filterCard(get.autoViewAs({ name: "wuxie", storage: { starlifeng: true } }, "unsure"), player, event)) {
					list.push(["锦囊", "", "wuxie"]);
				}
				const dialog = ui.create.dialog("砺锋", [list, "vcard"]);
				dialog.direct = true;
				return dialog;
			},
			check(button) {
				const player = _status.event.player;
				return _status.event.getParent().type === "phase" ? player.getUseValue({ name: button.link[2] }) : 1;
			},
			backup(links, player) {
				return {
					filterCard(card, player) {
						return !player.getStorage("starlifeng_count").includes(get.color(card, player));
					},
					async precontent(event, trigger, player) {
						player.logSkill("starlifeng");
						event.getParent().addCount = false;
					},
					log: false,
					popname: true,
					viewAs: {
						name: links[0][2],
						storage: {
							starlifeng: true,
						},
					},
					ai1(card) {
						const player = _status.event.player;
						const num = player.countCards("h") - 2 * player.countCards("h", { type: "basic" });
						if (player.hasSkill("starsujin") && Math.abs(num) === 1) {
							if (num === 1 && get.type(card) !== "basic") {
								return 15 - get.value(card);
							}
							if (num === -1 && get.type(card) === "basic") {
								return 15 - get.value(card);
							}
						}
						return 7 - get.value(card);
					},
				};
			},
			prompt(links) {
				return `将一张本回合未使用过的颜色的手牌当做【${get.translation(links[0][2])}】使用`;
			},
		},
		hiddenCard(player, name) {
			if (name === "wuxie") {
				return player.hasCards("hs", card => !player.getStorage("starlifeng_count").includes(get.color(card, player)) || _status.connectMode);
			}
		},
		ai: {
			respondSha: true,
			skillTagFilter(player, tag, arg) {
				if (arg === "respond") {
					return false;
				}
				if (!player.hasCards("hs", card => !player.getStorage("starlifeng_count").includes(get.color(card, player)) || _status.connectMode)) {
					return false;
				}
			},
			order: 10,
			result: { player: 1 },
		},
		locked: false,
		mod: {
			cardUsable(card, player) {
				if (card?.storage?.starlifeng) {
					return Infinity;
				}
			},
		},
		group: "starlifeng_mark",
		subSkill: {
			mark: {
				charlotte: true,
				trigger: { global: "useCard1" },
				filter(event, player) {
					return !player.getStorage("starlifeng_count").includes(get.color(event.card));
				},
				forced: true,
				popup: false,
				firstDo: true,
				async content(event, trigger, player) {
					player.addTempSkill("starlifeng_count");
					player.markAuto("starlifeng_count", [get.color(trigger.card)]);
				},
			},
			count: {
				charlotte: true,
				onremove: true,
			},
		},
	},
};

export const translate = {
	star_caoren: "星曹仁",
	star_caoren_prefix: "星",
	starsujun: "肃军",
	starsujun_info: "当你使用一张牌时，若你手牌中的基本牌和非基本牌的牌数相等，你可以摸两张牌。",
	starlifeng: "砺锋",
	starlifeng_info: "你可以将一张本回合未有角色使用过的颜色的手牌当做无次数限制且不计入次数的【杀】或【无懈可击】使用。",
	"#starsujun1": "将为军魂，需以身作则。",
	"#starsujun2": "整肃三军，可育虎贲。",
	"#starlifeng1": "锋出百砺，健卒亦如是。",
	"#starlifeng2": "强军者，必校之以三九，练之三伏。",
	"#star_caoren:die": "濡须之败，此生之耻……",
};

export const characterTitle = {
	//疑似被购卡雪藏起来的新杀嵇康，只能用皮肤称号了
	star_caoren: "伏波四方",
};

export const rank = "a";

export const rarity = "legend";
