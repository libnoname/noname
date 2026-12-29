import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	star_sunshangxiang: {
		sex: "female",
		group: "wu",
		hp: 3,
		skills: ["starsaying", "starjiaohao"],
	},
};

export const skill = {
	//星孙尚香
	starsaying: {
		audio: 2,
		enable: "chooseToUse",
		hiddenCard(player, name) {
			if (player.getStorage("starsaying").includes(name)) {
				return false;
			}
			if (["shan", "sha"].includes(name)) {
				return player.hasCards("hs", card => get.type(card) === "equip" && player.canEquip(card, true));
			}
			if (["tao", "jiu"].includes(name)) {
				return player.hasCards("e");
			}
		},
		filter(event, player) {
			for (const name of ["shan", "sha"]) {
				if (player.getStorage("starsaying").includes(name)) {
					continue;
				}
				if (!player.hasCards("hs", card => get.type(card) === "equip" && player.canEquip(card, true))) {
					continue;
				}
				if (event.filterCard({ name, isCard: true }, player, event)) {
					return true;
				}
			}
			for (const name of ["tao", "jiu"]) {
				if (player.getStorage("starsaying").includes(name)) {
					continue;
				}
				if (!player.hasCards("e")) {
					continue;
				}
				if (event.filterCard({ name, isCard: true }, player, event)) {
					return true;
				}
			}
			return false;
		},
		chooseButton: {
			dialog(event, player) {
				const list = [];
				for (const name of ["shan", "sha"]) {
					if (player.getStorage("starsaying").includes(name)) {
						continue;
					}
					if (!player.hasCards("hs", card => get.type(card) === "equip" && player.canEquip(card, true))) {
						continue;
					}
					if (event.filterCard({ name, isCard: true }, player, event)) {
						list.push(["基本", "", name]);
					}
				}
				for (const name of ["tao", "jiu"]) {
					if (player.getStorage("starsaying").includes(name)) {
						continue;
					}
					if (!player.hasCards("e")) {
						continue;
					}
					if (event.filterCard({ name, isCard: true }, player, event)) {
						list.push(["基本", "", name]);
					}
				}
				return ui.create.dialog("飒影", [list, "vcard"], "hidden");
			},
			check(button) {
				const player = _status.event.player;
				const card = { name: button.link[2], isCard: true };
				return player.getUseValue(card);
			},
			backup(links, player) {
				return {
					check(card) {
						return 1 / Math.max(0.1, get.value(card));
					},
					filterCard(card) {
						if (["sha", "shan"].includes(links[0][2])) {
							return get.position(card) !== "e" && get.type(card) === "equip" && player.canEquip(card, true);
						}
						return get.position(card) === "e";
					},
					position: "hes",
					viewAs: {
						name: links[0][2],
						nature: links[0][3],
						suit: "none",
						number: null,
						isCard: true,
					},
					popname: true,
					ignoreMod: true,
					async precontent(event, trigger, player) {
						player.logSkill("starsaying");
						const card = event.result.cards[0];
						player.$give(card, player, false);
						if (["sha", "shan"].includes(event.result.card.name)) {
							await player.equip(card);
						} else {
							await player.gain({ cards: [card], animate: "gain2" });
						}
						const viewAs = {
							name: event.result.card.name,
							nature: event.result.card.nature,
						};
						event.result.card = viewAs;
						event.result.cards = [];
						if (!player.storage.starsaying) {
							player.when({ global: "roundStart" }).step(async () => {
								delete player.storage.starsaying;
							});
						}
						player.markAuto("starsaying", viewAs.name);
					},
				};
			},
			prompt(links, player) {
				const str = ["sha", "shan"].includes(links[0][2]) ? "使用一张装备牌" : "获得装备区里的一张牌";
				return `${str}，视为使用${get.translation(links[0][3] || "")}${get.translation(links[0][2])}`;
			},
		},
		ai: {
			order() {
				const player = _status.event.player;
				const event = _status.event;
				if (event.filterCard({ name: "jiu" }, player, event) && get.effect(player, { name: "jiu" }) > 0) {
					return 6.3;
				}
				return 6.1;
			},
			skillTagFilter(player, tag, arg) {
				const name = tag === "respondSha" ? "sha" : "shan";
				if (player.getStorage("starsaying").includes(name)) {
					return false;
				}
				if (!player.hasCards("hs", card => get.type(card) === "equip" && player.canEquip(card, true))) {
					return false;
				}
			},
			result: {
				player: 1,
			},
			respondSha: true,
			respondShan: true,
		},
	},
	starjiaohao: {
		audio: 2,
		enable: "phaseUse",
		usable: 1,
		filter(event, player) {
			return player.countCards("h") && game.hasPlayer(current => lib.skill.starjiaohao.filterTarget(null, player, current));
		},
		filterTarget(card, player, target) {
			return player.canCompare(target) && player.countCards("e") >= target.countCards("e");
		},
		async content(event, trigger, player) {
			const target = event.target;
			const result = await player.chooseToCompare(target).forResult();
			if (result.winner) {
				const cards = [result.player, result.target].filterInD("d");
				const result2 = await player
					.chooseControl("cancel2")
					.set("choiceList", ["令" + get.translation(result.winner) + "获得" + (cards.length ? get.translation(cards) : "空气"), "令" + get.translation(result.winner) + "使用一张杀"])
					.set("ai", function () {
						return _status.event.check;
					})
					.set(
						"check",
						(function () {
							if (get.attitude(player, result.winner) <= 0) {
								return "cancel2";
							}
							if (
								!game.hasPlayer(current => {
									return result.winner.canUse({ name: "sha" }, current, false) && get.effect(current, { name: "sha" }, result.winner, result.winner) > 0;
								}) ||
								!cards.length
							) {
								return "选项一";
							}
							let eff1 = result.winner.getUseValue({ name: "sha" }),
								eff2 = 0;
							for (let card of cards) {
								eff2 += get.value(card, result.winner);
							}
							if (eff1 > eff2 * 2.5) {
								return "选项二";
							}
							return "选项一";
						})()
					)
					.forResult();
				switch (result2.control) {
					case "选项二": {
						const next = result.winner
							.chooseToUse("是否使用一张杀？", { name: "sha" })
							.set("filterTarget", function (card, player, target) {
								return lib.filter.filterTarget.apply(this, arguments);
							})
							.set("addCount", false);
						await next;
						break;
					}
					case "选项一": {
						await result.winner.gain(cards, "gain2");
						break;
					}
				}
			}
		},
		ai: {
			order: 5,
			result: {
				target(player, target) {
					var hs = player.getCards("h").sort(function (a, b) {
						return b.number - a.number;
					});
					var ts = target.getCards("h").sort(function (a, b) {
						return b.number - a.number;
					});
					if (!hs.length || !ts.length) {
						return 0;
					}
					if (hs[0].number <= ts[0].number) {
						return 2;
					}
					if (player.countCards("h") >= target.countCards("h")) {
						return -10;
					}
					return -1;
				},
			},
		},
	},
};

export const translate = {
	star_sunshangxiang: "星孙尚香",
	star_sunshangxiang_prefix: "星",
	starsaying: "飒影",
	starsaying_info: "每轮每种牌名限一次，你需要使用【杀】或【闪】时，你可以使用一张装备牌，视为使用之；你需要使用【桃】或【酒】时，你可以收回装备区里的一张牌，视为使用之。",
	starjiaohao: "骄豪",
	starjiaohao_info: "出牌阶段限一次，你可以与一名装备区牌数不大于你的角色拼点，然后你可令赢的角色获得拼点牌或令其使用一张【杀】。",
	"#starjiaohao1": "身虽为碧玉，手不怠锟铻！",
	"#starjiaohao2": "站住！且与本姑娘分个高下！",
	"#starsaying1": "倩影映江汀，巾帼犹飒爽！",
	"#starsaying2": "我有一袭红袖，欲揾英雄泪！",
	"#star_sunshangxiang:die": "秋风冷，江水寒……",
};

export const characterTitle = {
	star_sunshangxiang: "鸳袖衔剑珮",
};

export const rank = "b";

export const rarity = "epic";
