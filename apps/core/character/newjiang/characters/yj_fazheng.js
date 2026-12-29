import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	yj_fazheng: {
		sex: "male",
		group: "qun",
		hp: 3,
		skills: ["youtan", "ciren", "zhancai"],
	},
};

export const skill = {
	//☆法正
	youtan: {
		audio: 4,
		trigger: {
			player: "gainAfter",
			global: "loseAsyncAfter",
		},
		filter(event, player, name) {
			const evt = event.getParent("phaseUse", true);
			if (evt && evt.player == player) {
				return false;
			}
			const cards = event.getg(player);
			return cards?.length && cards.some(card => !player.getStorage("youtan").includes(get.suit(card)));
		},
		intro: { content: "已记录花色：$" },
		forced: true,
		onremove(player, skill) {
			player.removeTip(skill);
			player.setStorage(skill, []);
		},
		async content(event, trigger, player) {
			const suits = trigger
				.getg(player)
				.map(card => get.suit(card))
				.removeArray(player.getStorage(event.name));
			if (suits?.length) {
				player.markAuto(event.name, suits);
				player.addTip(
					event.name,
					`藏铗${player
						.getStorage(event.name)
						.sort((a, b) => lib.suit.indexOf(b) - lib.suit.indexOf(a))
						.map(i => get.translation(i))
						.join("")}`
				);
			}
		},
		mod: {
			cardEnabled(card, player) {
				if (!player.isPhaseUsing() || get.suit(card) == "unsure") {
					return;
				}
				if (!player.getStorage("youtan").includes(get.suit(card))) {
					return false;
				}
			},
			cardSavable(card, player) {
				if (!player.isPhaseUsing() || get.suit(card) == "unsure") {
					return;
				}
				if (!player.getStorage("youtan").includes(get.suit(card))) {
					return false;
				}
			},
		},
	},
	ciren: {
		audio: 2,
		global: "ciren_global",
		subSkill: {
			global: {
				trigger: {
					player: "phaseZhunbeiBegin",
				},
				filter(event, player) {
					if (!player.countCards("he")) {
						return false;
					}
					return game.hasPlayer(current => {
						return current != player && current.hasSkill("ciren");
					});
				},
				async cost(event, trigger, player) {
					const targets = game.filterPlayer(current => current != player && current.hasSkill("ciren"));
					event.result = await player
						.chooseCardTarget({
							prompt: get.prompt("ciren"),
							prompt2: `将一张牌交给${get.translation(targets)}${targets.length > 1 ? "中的一人" : ""}，令其交给你另一张同花色牌，或你摸一张牌`,
							position: "he",
							filterCard: true,
							filterTarget(card, player, target) {
								return get.event().targetx.includes(target);
							},
							targetx: targets,
							ai1(card) {
								return 6 - get.value(card);
							},
							ai2(target) {
								const player = get.player();
								return get.attitude(player, target);
							},
						})
						.forResult();
					event.result.skill_popup = false;
				},
				async content(event, trigger, player) {
					const {
							cards,
							targets: [target],
						} = event,
						suit = get.suit(cards[0]);
					await target.logSkill("ciren", player);
					await player.give(cards, target);
					const result = await target
						.chooseToGive(player, `交给${get.translation(player)}另一张${get.translation(suit)}牌，否则其摸一张牌`, "he")
						.set("filterCard", card => {
							const { player, preCards, suit } = get.event();
							return !preCards.includes(card) && get.suit(card) == suit;
						})
						.set("ai", card => {
							const { player, att } = get.event(),
								value = get.value(card);
							if (value <= 0 && att <= 0) {
								return 10;
							}
							if (value > 15 && att > 0) {
								return 10;
							}
							return 0;
						})
						.set("att", get.attitude(target, player))
						.set("preCards", cards)
						.set("suit", suit)
						.forResult();
					if (!result?.bool) {
						await player.draw();
					}
				},
			},
		},
	},
	zhancai: {
		audio: 2,
		enable: "phaseUse",
		usable: 1,
		filter(event, player) {
			return player.getStorage("youtan").length;
		},
		prompt() {
			const num = get.player().getStorage("youtan").length;
			return `摸${get.cnNumber(num)}张牌，然后移去一个记录的花色`;
		},
		manualConfirm: true,
		async content(event, trigger, player) {
			const skill = "youtan";
			await player.draw(player.getStorage(skill).length);
			const list = player.getStorage(skill);
			if (!list?.length) {
				return;
			}
			const result = await player
				.chooseButton(["跃渊：移去一个花色", [list.map(suit => ["", "", `lukai_${suit}`]), "vcard"]], true)
				.set("ai", button => {
					const player = get.player(),
						suit = button.link[2].slice(6);
					const num = player.countCards("hs", card => {
						return get.suit(card) == suit && player.hasValueTarget(card);
					});
					if (num > 0) {
						return 1 / num;
					}
					return 2;
				})
				.forResult();
			if (result?.bool && result.links?.length) {
				player.unmarkAuto(
					skill,
					result.links.map(i => i[2].slice(6))
				);
				player.addTip(
					skill,
					`藏铗${player
						.getStorage(skill)
						.map(i => get.translation(i))
						.join("")}`
				);
			}
		},
		ai: {
			order: 9,
			combo: "youtan",
			result: {
				player(player) {
					return player.getStorage("youtan").filter(suit => {
						return (
							player.countCards("hs", card => {
								return get.suit(card) == suit && player.hasValueTarget(card);
							}) === 0
						);
					}).length;
				},
			},
		},
	},
};

export const translate = {
	yj_fazheng: "☆法正",
	yj_fazheng_prefix: "☆",
	youtan: "藏铗",
	youtan_info: "锁定技，你于出牌阶段外获得牌时，记录此牌花色；你于出牌阶段内不能使用此技能未记录的花色的牌。",
	ciren: "堕洄",
	ciren_info: "其他角色的准备阶段，其可以交给你一张牌，然后你须选择一项：1.交给其另一张同花色牌；2.令其摸一张牌。",
	zhancai: "跃渊",
	zhancai_info: `出牌阶段限一次，你可以摸${get.poptip("youtan")}记录花色数张牌，然后清除一个记录的花色。`,
	"#youtan1": "满腹韬略，说与谁闻？",
	"#youtan2": "明珠暗投，乃至于此。",
	"#youtan3": "唉，空有经纬之才，却无施展之地。",
	"#youtan4": "非吾才智不足，实乃时运不济。",
	"#ciren1": "为使须有辩才，正实非良选。",
	"#ciren2": "愿为益州守于内，不欲辩于外。",
	"#zhancai1": "凤非梧不栖，士非主不依。",
	"#zhancai2": "刘璋暗弱，士民不附，此将军之机也。",
	"#yj_fazheng:die": "将军今若不取，必为他人所图。",
};

export const characterTitle = {
	//yj_puyuan: "",
	//yao_yuanshu: "",
	yj_fazheng: "弹铗待试",
};

export const rank = "am";

export const rarity = "epic";
