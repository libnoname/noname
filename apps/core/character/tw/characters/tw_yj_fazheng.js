import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	tw_yj_fazheng: {
		sex: "male",
		group: "qun",
		hp: 3,
		skills: ["cangjia", "duohui", "yueyuan"],
		img: "image/character/yj_fazheng.jpg",
		dieAudios: ["yj_fazheng"],
	},
};

export const skill = {
	//TW☆法正
	cangjia: {
		audio: "youtan",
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
			return cards?.length && cards.some(card => !player.getStorage("cangjia").includes(get.suit(card)));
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
		group: "cangjia_defend",
		subSkill: {
			defend: {
				forced: true,
				trigger: {
					target: "useCardToTargeted",
				},
				filter(event, player) {
					if (!event.player || event.player === player) {
						return false;
					}
					return !player.getStorage("cangjia").includes(get.suit(event.card));
				},
				async content(event, trigger, player) {
					const source = trigger.player;
					if (!source?.isIn() || !source.hasDiscardableCards(source, "he")) {
						trigger.getParent()?.excluded.add(player);
						return;
					}
					const result = await source
						.chooseToDiscard({
							prompt: `藏铗：弃置一张牌，否则${get.translation(trigger.card)}对${get.translation(player)}无效`,
							position: "he",
							ai(card) {
								return 10 - get.value(card);
							},
						})
						.forResult();
					if (!result?.bool || !result.cards?.length) trigger.getParent()?.excluded.add(player);
				},
			},
		},
	},
	duohui: {
		audio: "ciren",
		global: "duohui_global",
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
						return current != player && current.hasSkill("duohui");
					});
				},
				async cost(event, trigger, player) {
					const targets = game.filterPlayer(current => current != player && current.hasSkill("duohui"));
					event.result = await player
						.chooseCardTarget({
							prompt: get.prompt("duohui"),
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
					await target.logSkill("duohui", player);
					await player.give(cards, target);
					const result = await target
						.chooseToGive(player, `堕洄：交给${get.translation(player)}另一张${get.translation(suit)}牌，否则其摸一张牌`, "he")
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
	yueyuan: {
		audio: "zhancai",
		enable: "phaseUse",
		usable: 4,
		filter(event, player) {
			return player.getStorage("cangjia").length;
		},
		prompt() {
			const num = get.player().getStorage("cangjia").length;
			return `摸${get.cnNumber(num)}张牌，然后移去一个记录的花色`;
		},
		manualConfirm: true,
		async content(event, trigger, player) {
			const skill = "cangjia";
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
			combo: "cangjia",
			result: {
				player(player) {
					return player.getStorage("cangjia").filter(suit => {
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
	tw_yj_fazheng: "TW☆法正",
	tw_yj_fazheng_prefix: "TW|☆",
	cangjia: "藏铗",
	cangjia_info: "锁定技，你于出牌阶段外获得牌时，记录此牌花色；当你成为其他角色使用未记录花色牌的目标后，除非其弃置一张牌，否则此牌对你无效。",
	duohui: "堕洄",
	duohui_info: "其他角色的准备阶段，其可以交给你一张牌，然后你须选择一项：1.交给其另一张同花色牌；2.令其摸一张牌。",
	yueyuan: "跃渊",
	yueyuan_info: `出牌阶段限四次，你可以摸${get.poptip("cangjia")}记录花色数张牌，然后清除一个花色记录。`,
	"#cangjia1": "满腹韬略，说与谁闻？",
	"#cangjia2": "明珠暗投，乃至于此。",
	"#cangjia3": "唉，空有经纬之才，却无施展之地。",
	"#cangjia4": "非吾才智不足，实乃时运不济。",
	"#duohui1": "为使须有辩才，正实非良选。",
	"#duohui2": "愿为益州守于内，不欲辩于外。",
	"#yueyuan1": "凤非梧不栖，士非主不依。",
	"#yueyuan2": "刘璋暗弱，士民不附，此将军之机也。",
	"#tw_yj_fazheng:die": "将军今若不取，必为他人所图。",
};

export const characterTitle = {
	tw_yj_fazheng: "弹铗待试",
};

export const rank = "am";

export const rarity = "epic";
