import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	sp_sunce: {
		sex: "male",
		group: "qun",
		hp: 4,
		skills: ["junkliantao"],
	},
};

export const skill = {
	//SP孙策
	olliantao: {
		audio: 2,
		trigger: { player: "phaseUseBegin" },
		filter(event, player) {
			return game.hasPlayer(target => target != player);
		},
		async cost(event, trigger, player) {
			event.result = await player
				.chooseTarget(get.prompt2(event.skill), lib.filter.notMe)
				.set("ai", target => {
					const player = get.event().player,
						att = get.attitude(player, target);
					const colors = Object.keys(lib.color).filter(i => i != "none");
					if (
						!colors.some(color =>
							player.hasCard(card => {
								const juedou = get.autoViewAs({ name: "juedou" }, [card]);
								return player.canUse(juedou, target, false);
							}, "h")
						)
					) {
						return 20 + (3 - get.sgn(att)) + Math.random();
					}
					const effs = colors.reduce((list, color) => {
						const cards = player.getCards("h", card => {
							const juedou = get.autoViewAs({ name: "juedou" }, [card]);
							return player.canUse(juedou, target, false);
						});
						if (cards.length) {
							list.push(
								cards.reduce((sum, card) => {
									const juedou = get.autoViewAs({ name: "juedou" }, [card]);
									return sum + get.effect(target, juedou, player, player);
								}, 0)
							);
						}
						return list;
					}, []);
					return Math[att > 0 ? "max" : "min"].apply(Math, effs);
				})
				.forResult();
		},
		async content(event, trigger, player) {
			const target = event.targets[0];
			const colors = Object.keys(lib.color).filter(i => i != "none");
			if (colors.length && player.countCards("h")) {
				const result = await target
					.chooseControl(colors)
					.set("prompt", "连讨：请选择一个颜色")
					.set("ai", () => {
						const player = get.event().player,
							source = get.event().getParent().player;
						let controls = get.event().controls.slice();
						if (controls.length == 1) {
							return controls[0];
						}
						const getSum = function (color, player, source) {
							return source
								.getCards("h", card => {
									if (get.color(card) != color) {
										return false;
									}
									const juedou = get.autoViewAs({ name: "juedou" }, [card]);
									return source.canUse(juedou, player, false);
								})
								.reduce((num, card) => {
									const juedou = get.autoViewAs({ name: "juedou" }, [card]);
									return num + get.effect(player, juedou, source, player);
								}, 0);
						};
						return controls.sort((a, b) => getSum(b, player, source) - getSum(a, player, source))[0];
					})
					.set("prompt2", get.translation(player) + "将对你依次使用由其手牌中所有此颜色的牌转化的【决斗】")
					.forResult();
				const color = result.control;
				game.broadcastAll(
					(color, target) => {
						lib.skill.olliantao_backup.filterCardx = [color, target];
						lib.skill.olliantao_backup.filterCard = function (card, player) {
							const list = lib.skill.olliantao_backup.filterCardx;
							if (get.color(card) != list[0]) {
								return false;
							}
							const juedou = get.autoViewAs({ name: "juedou" }, [card]);
							return player.canUse(juedou, list[1], false);
						};
					},
					color,
					target
				);
				await player.showHandcards();
				while (
					target.isIn() &&
					player.hasCard(card => lib.skill.olliantao_backup.filterCard(card, player)) &&
					!game.getGlobalHistory("everything", evt => {
						return evt.name == "dying" && [player, target].includes(evt.player) && evt.getParent(event.name) == event;
					}).length
				) {
					await player
						.chooseToUse()
						.set("forced", true)
						.set("openskilldialog", "连讨：将一张" + get.translation(color) + "手牌当作【决斗】对" + get.translation(target) + "使用")
						.set("norestore", true)
						.set("_backupevent", "olliantao_backup")
						.set("custom", {
							add: {},
							replace: { window() {} },
						})
						.backup("olliantao_backup")
						.set("targetRequired", true)
						.set("complexTarget", true)
						.set("complexSelect", true)
						.set("filterTarget", function (card, player, target) {
							if (target != _status.event.sourcex && !ui.selected.targets.includes(_status.event.sourcex)) {
								return false;
							}
							return lib.filter.targetEnabled.apply(this, arguments);
						})
						.set("sourcex", target)
						.set("addCount", false);
				}
			}
			const num = player
				.getHistory("sourceDamage", evt => {
					return evt.getParent(4) == event;
				})
				.reduce((sum, evt) => sum + evt.num, 0);
			if (num) {
				await player.draw(num);
			}
			if (
				event.name == "olliantao" &&
				!game.hasPlayer2(current => {
					return current.getHistory("damage", evt => {
						return evt.getParent(4) == event;
					}).length;
				})
			) {
				await player.draw(3);
				player.addTempSkill("olliantao_buff");
				player.addMark("olliantao_buff", 3, false);
			}
			if (
				event.name == "junkliantao" &&
				!target.getHistory("damage", evt => {
					return evt.getParent(4) == event;
				}).length
			) {
				await player.draw();
				player.addTempSkill("olliantao_buff");
				player.addMark("olliantao_buff", 1, false);
			}
		},
		subSkill: {
			backup: {
				viewAs: { name: "juedou" },
				position: "h",
				check: () => 1 + Math.random(),
				log: false,
			},
			buff: {
				charlotte: true,
				onremove: true,
				mod: {
					maxHandcard(player, num) {
						return num + player.countMark("olliantao_buff");
					},
					cardEnabled(card) {
						if (card.name == "sha") {
							return false;
						}
					},
				},
				intro: { content: "手牌上限+#，不能使用【杀】" },
			},
		},
	},
	//王战孙策，但是通渠
	junkliantao: {
		audio: "olliantao",
		inherit: "olliantao",
	},
};

export const translate = {
	sp_sunce: "SP孙策",
	sp_sunce_prefix: "SP",
	olliantao: "连讨",
	olliantao_info: "出牌阶段开始时，你可以令一名其他角色选择一个颜色，然后你展示所有手牌并依次将此颜色的手牌当作【决斗】对其使用直到有一方进入濒死状态，然后你摸X张牌（X为你本次以此法造成的伤害数）。若没有角色因本次技能结算受到伤害，你摸三张牌，本回合手牌上限+3且本回合你不能使用【杀】。",
	junkliantao: "连讨",
	junkliantao_info: "出牌阶段开始时，你可以令一名其他角色选择一个颜色，然后你展示所有手牌并依次将此颜色的手牌当作【决斗】对其使用直到有一方进入濒死状态，然后你摸X张牌（X为你本次以此法造成的伤害数）。若其未因本次技能结算受到伤害，你摸一张牌，本回合手牌上限+1且本回合你不能使用【杀】。",
	"#olliantao1": "沙场百战疾，争衡天下间。",
	"#olliantao2": "征战无休，决胜千里。",
	"#sp_sunce:die": "身受百创，力难从心……",
};

export const characterTitle = {
	sp_sunce: "壮武命世",
};

export const rank = "b";

export const rarity = "rare";
