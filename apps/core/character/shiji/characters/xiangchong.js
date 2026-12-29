import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	xiangchong: {
		sex: "male",
		group: "shu",
		hp: 4,
		skills: ["guying", "muzhen"],
	},
};

export const skill = {
	guying: {
		audio: 2,
		trigger: {
			player: "loseAfter",
			global: ["loseAsyncAfter", "gainAfter"],
		},
		forced: true,
		usable: 1,
		filter(event, player) {
			const target = _status.currentPhase;
			const evt = event.getl?.(player);
			if (!evt?.cards2 || evt.cards2?.length !== 1 || !target || target === player || !target.isIn()) {
				return false;
			}
			return get.position(evt.cards2[0]) === "d" || target.getCards("h").includes(evt.cards2[0]) || target.hasCards("he");
		},
		logTarget() {
			return _status.currentPhase;
		},
		async content(event, trigger, player) {
			if (trigger.delay === false) {
				await game.delayx();
			}
			const target = _status.currentPhase;
			const card = trigger.getl(player).cards2[0];
			player.addMark(event.name, 1, false);
			const choiceList = [];
			const str = get.translation(player);
			let addIndex = 0;
			if (target.hasGainableCards(player, "he")) {
				choiceList.push(`随机交给${str}一张牌`);
			} else {
				addIndex++;
			}
			if (get.position(card) === "d" || target.getCards("h").includes(card)) {
				choiceList.push(`令${str}收回${get.translation(card)}`);
			}
			let result;
			if (choiceList.length === 1) {
				result = { index: 0 };
			} else {
				result = await target
					.chooseControl()
					.set("choiceList", choiceList)
					.set("sourcex", player)
					.set("card", card)
					.set("ai", () => {
						const player = get.player();
						const { sourcex, card } = get.event();
						if (get.value(card, sourcex) * get.attitude(player, sourcex) > 0) {
							return 0;
						}
						return Math.random() > get.value(card, sourcex) / 6 ? 1 : 0;
					})
					.forResult();
			}
			if (typeof result?.index !== "number") {
				return;
			}
			if (result.index + addIndex === 0) {
				await target.give(target.getGainableCards(player, "he").randomGet(), player);
			} else {
				if (get.position(card) === "d") {
					await player.gain({ cards: [card], animate: "gain2" });
				} else {
					await player.gain({ cards: [card], animate: "giveAuto", source: player, bySelf: true });
				}
				if (player.isIn() && player.getCards("h").includes(card) && get.type(card, null, player) === "equip") {
					await player.chooseUseTarget(card, true, "nopopup");
				}
			}
		},
		onremove: true,
		intro: { content: "已发动过#次" },
		group: "guying_discard",
		subSkill: {
			discard: {
				audio: "guying",
				trigger: { player: "phaseZhunbeiBegin" },
				forced: true,
				filter(event, player) {
					return player.countMark("guying") > 0;
				},
				async content(event, trigger, player) {
					const num = player.countMark("guying");
					player.clearMark("guying", false);
					if (num > 0) {
						await player.chooseToDiscard("he", num, true, "allowChooseAll");
					}
				},
			},
		},
	},
	muzhen: {
		audio: 2,
		enable: "phaseUse",
		filter(event, player) {
			const list = player.getStorage("muzhen_used");
			if (!list.includes("gain") && player.hasCard(i => get.type(i) === "equip", "he") && game.hasPlayer(current => current !== player)) {
				return true;
			}
			if (!list.includes("give") && player.hasCards("he") && game.hasPlayer(current => current !== player && current.hasCards("e"))) {
				return true;
			}
			return !list.includes("draw") && game.hasPlayer(current => current !== player);
		},
		chooseButton: {
			dialog(event, player) {
				const list = [
					["gain", "将一张装备牌置于其他角色的装备区内并获得其一张手牌"],
					["give", "将至多两张牌交给一名其他角色并获得其装备区内的一张牌"],
					["draw", "你可以选择任意名其他角色，这些角色手牌数和装备区牌数每有一项与你相同，其摸一张牌，若这些角色均摸了两张牌，你摸选择角色数张牌"],
				];
				return ui.create.dialog("睦阵：请选择一项", [list, "textbutton"], "hidden");
			},
			filter(button, player) {
				const list = player.getStorage("muzhen_used");
				if (list.includes(button.link)) {
					return false;
				}
				if (button.link === "gain") {
					return player.hasCard(i => get.type(i) === "equip", "he") && game.hasPlayer(current => current !== player && current.hasCards("h"));
				}
				if (button.link === "give") {
					return player.hasCards("he") && game.hasPlayer(current => current !== player && current.hasCards("e"));
				}
				return game.hasPlayer(current => current !== player);
			},
			backup(links) {
				const index = ["gain", "give", "draw"].indexOf(links[0]);
				return {
					audio: "muzhen",
					filterTarget: [
						(card, player, target) => {
							if (target === player) {
								return false;
							}
							return target.canEquip(ui.selected.cards[0]);
						},
						(card, player, target) => {
							if (target === player) {
								return false;
							}
							return target.hasCards("e");
						},
						lib.filter.notMe,
					][index],
					selectTarget: [1, 1, [1, Infinity]][index],
					filterCard: [
						(card, player) => {
							if (get.type(card) !== "equip") {
								return false;
							}
							if (ui.selected.targets.length) {
								return ui.selected.targets[0].canEquip(card);
							}
							return game.hasPlayer(current => current.canEquip(card));
						},
						true,
						() => false,
					][index],
					selectCard: [1, [1, 2], -1][index],
					ai1(card) {
						return 8 - get.value(card);
					},
					ai2: [
						target => {
							const player = get.player();
							return get.attitude(player, target);
						},
						target => {
							const player = get.player();
							return get.attitude(player, target);
						},
						target => {
							const player = get.player();
							let cache = _status.event.getTempCache("muzhen", "targets");
							if (!Array.isArray(cache)) {
								let extras = [];
								let draws = game.filterPlayer(current => {
									if (current === player || get.attitude(player, current) <= 0) {
										return false;
									}
									let num = 0;
									for (const pos of ["h", "e"]) {
										if (current.countCards(pos) === player.countCards(pos)) {
											num++;
										}
									}
									if (num === 2) {
										extras.add(current);
									}
									return num === 1;
								});
								if (draws.length > extras.length) {
									extras.addArray(draws);
								}
								_status.event.putTempCache("muzhen", "targets", extras);
								cache = extras;
							}
							if (cache.length) {
								return cache.includes(target) ? 2 : 0;
							}
							return get.attitude(player, target) > 0;
						},
					][index],
					position: "he",
					discard: false,
					lose: false,
					delay: false,
					link: links[0],
					multiline: true,
					multitarget: true,
					async content(event, trigger, player) {
						const { cards, targets } = event;
						const target = targets[0];
						const { link } = get.info(event.name);
						player.addTempSkill("muzhen_used", "phaseUseEnd");
						player.markAuto("muzhen_used", link);
						switch (link) {
							case "gain": {
								player.$giveAuto(cards[0], target);
								await game.delayx();
								await target.equip(cards[0]);
								if (target.hasGainableCards(player, "h")) {
									await player.gainPlayerCard(target, "h", true);
								}
								break;
							}
							case "give": {
								await player.give(cards, target);
								if (target.hasGainableCards(player, "e")) {
									await player.gainPlayerCard(target, "e", true);
								}
								break;
							}
							default: {
								targets.sortBySeat();
								let draw = true;
								await Promise.all(
									targets.map(target => {
										let num = 0;
										for (const pos of ["h", "e"]) {
											if (target.countCards(pos) === player.countCards(pos)) {
												num++;
											}
										}
										if (num !== 2) {
											draw = false;
										}
										if (num > 0) {
											target.draw(num, "nodelay");
										}
										return target;
									})
								);
								if (draw) {
									await player.draw(targets.length);
								}
								break;
							}
						}
					},
				};
			},
			prompt() {
				return "请选择【睦阵】的牌和目标";
			},
		},
		ai: {
			order: 6,
			result: {
				player: 1,
			},
		},
		subSkill: {
			used: {
				onremove: true,
				charlotte: true,
			},
		},
	},
};

export const translate = {
	xiangchong: "向宠",
	guying: "固营",
	guying_info: "锁定技，每回合限一次，当你于回合外失去牌后，若牌数为1，则你获得1枚“固”并令当前回合角色选择一项：①随机交给你一张牌。②令你获得本次失去的牌，若为装备牌，则你使用之。准备阶段开始时，你移去所有“固”并弃置等量的牌。",
	muzhen: "睦阵",
	muzhen_backup: "睦阵",
	muzhen_info: "出牌阶段各限一次。①你可以将至多两张牌交给一名装备区内有牌的其他角色，然后获得其装备区内的一张牌。②你可以将一张装备牌置于其他角色的装备区内，然后获得其一张手牌。③你可以选择任意名其他角色，这些角色手牌数和装备区牌数每有一项与你相同，其摸一张牌，若这些角色均摸了两张牌，你摸选择角色数张牌。",
	"#guying1": "我军之营，犹如磐石之固！",
	"#guying2": "深壁固垒，敌军莫敢来侵！",
	"#muzhen1": "行阵和睦，方可优劣得所。",
	"#muzhen2": "识时达务，才可上和下睦。",
	"#xiangchong:die": "蛮夷怀异，战乱难平……",
};

export const characterTitle = {
	xiangchong: "镇军之岳",
};

export const characterIntro = {
	xiangchong: "向宠（？～240年），左将军向朗之侄，蜀汉重要将领。具有谦和公允的性格品行，对军事通晓畅达，被汉昭烈帝刘备称赞。刘备时，历任牙门将（类似于主将帐下的偏将），诸葛亮北伐时，以向宠为中领军，封都亭侯。诸葛亮北行汉中前，特意在《出师表》中向刘禅推荐向宠。延熙三年（公元240年），南征汉嘉（今四川省雅安市）蛮夷时，遇害，尸体被其部下夺回，送回成都安葬。",
};

export const rank = "b";

export const rarity = "rare";
