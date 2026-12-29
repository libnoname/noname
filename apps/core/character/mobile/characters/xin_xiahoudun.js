import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	xin_xiahoudun: {
		sex: "male",
		group: "wei",
		hp: 4,
		skills: ["reganglie", "xinqingjian"],
		names: "夏侯|惇",
		dieAudios: ["re_xiahoudun"],
	},
};

export const skill = {
	xinqingjian: {
		audio: "qingjian",
		trigger: {
			player: "gainAfter",
			global: "loseAsyncAfter",
		},
		usable: 1,
		filter(event, player) {
			return event.getg(player).length && event.getParent("phaseDraw").player != player && player.hasCards("h");
		},
		async cost(event, trigger, player) {
			event.result = await player
				.chooseCard(get.prompt2(event.name.slice(0, -5)), "h", [1, player.countCards("h")], "allowChooseAll")
				.set("ai", card => {
					const player = get.player();
					if (!game.hasPlayer(target => player != target && get.attitude(player, target) > 0)) {
						return 0;
					}
					return 4 - get.value(card);
				})
				.forResult();
		},
		async content(event, trigger, player) {
			player.addSkill(event.name + "_effect");
			const next = player.addToExpansion(event.cards, "giveAuto", player);
			next.gaintag.add(event.name + "_effect");
			await next;
		},
		subSkill: {
			effect: {
				charlotte: true,
				audio: "xinqingjian",
				trigger: { global: "phaseAfter" },
				filter(event, player) {
					return player.hasExpansions("xinqingjian_effect") && game.hasPlayer(current => current != player);
				},
				forced: true,
				async content(event, trigger, player) {
					const cards = player.getExpansions(event.name);
					if (_status.connectMode) {
						game.broadcastAll(function () {
							_status.noclearcountdown = true;
						});
					}
					const goon = cards.length > 1;
					const given_map = new Map();
					while (cards.length > 0 && game.hasPlayer(current => current != player)) {
						const result =
							cards.length > 1
								? await player
										.chooseButtonTarget({
											createDialog: [`清俭：请选择要分配的牌`, cards],
											selectButton: [1, Infinity],
											forced: true,
											filterTarget: lib.filter.notMe,
											ai1(button) {
												return get.value(button.link);
											},
											canHidden: true,
											ai2(target) {
												const player = get.player();
												const card = ui.selected.buttons[0].link;
												if (card) {
													return get.value(card, target) * get.attitude(player, target);
												}
												return 1;
											},
										})
										.set("allowChooseAll", true)
										.forResult()
								: await player
										.chooseTarget(`清俭：令一名其他角色获得${get.translation(cards)}`, true, lib.filter.notMe)
										.set("ai", target => {
											const { player, enemy } = get.event();
											const att = get.attitude(player, target);
											if (enemy) {
												return -att;
											} else if (att > 0) {
												return att / (1 + target.countCards("h"));
											} else {
												return att / 100;
											}
										})
										.set("enemy", get.value(cards[0], player, "raw") < 0)
										.forResult();
						if (result?.bool) {
							let links;
							if (!result.links?.length) {
								links = cards.slice();
							} else {
								links = result.links;
							}
							cards.removeArray(links);
							const [target] = result.targets;
							if (!given_map.has(target)) {
								given_map.set(target, links);
							} else {
								given_map.get(target).addArray(links);
							}
						} else {
							break;
						}
					}
					if (_status.connectMode) {
						game.broadcastAll(() => {
							delete _status.noclearcountdown;
							game.stopCountChoose();
						});
					}
					if (given_map.size) {
						await game
							.loseAsync({
								gain_list: Array.from(given_map),
								giver: player,
								animate: "gain2",
							})
							.setContent("gaincardMultiple");
						if (goon) {
							await player.draw();
						}
					}
					player.removeSkill(event.name);
				},
				onremove(player, skill) {
					const cards = player.getExpansions(skill);
					if (cards.length) {
						player.loseToDiscardpile(cards);
					}
				},
				intro: {
					markcount: "expansion",
					mark(dialog, storage, player) {
						var cards = player.getExpansions("xinqingjian_effect");
						if (player.isUnderControl(true)) {
							dialog.addAuto(cards);
						} else {
							return "共有" + get.cnNumber(cards.length) + "张牌";
						}
					},
				},
			},
		},
	},
	zhongzuo: {
		audio: 2,
		trigger: { global: "phaseJieshuBegin" },
		direct: true,
		filter(event, player) {
			return player.getHistory("damage").length > 0 || player.getHistory("sourceDamage").length > 0;
		},
		async content(event, trigger, player) {
			const result = await player
				.chooseTarget(get.prompt("zhongzuo"), "令一名角色摸两张牌。若其已受伤，则你摸一张牌。")
				.set("ai", function (target) {
					if (target.hasSkillTag("nogain")) {
						return target.isDamaged() ? 0 : 1;
					}
					let att = get.attitude(_status.event.player, target);
					if (att <= 0) {
						return 0;
					}
					if (target.isDamaged()) {
						return 1 + att / 5;
					}
					return att / 5;
				})
				.forResult();
			if (result.bool) {
				const target = result.targets[0];
				player.logSkill("zhongzuo", target);
				await target.draw(2);
				if (target.isDamaged()) {
					await player.draw();
				}
			}
		},
	},
};

export const translate = {
	xin_xiahoudun: "手杀界夏侯惇",
	xin_xiahoudun_prefix: "手杀界",
	xinqingjian: "清俭",
	xinqingjian_info: "每回合限一次。当你不因摸牌阶段的额定摸牌而得到牌后，你可以将任意张手牌扣置于武将牌上。一名角色的回合结束后，你将这些牌交给任意名其他角色。若你此次交出牌的数量大于1，你摸一张牌。",
	zhongzuo: "忠佐",
	zhongzuo_info: "一名角色的结束阶段开始时，若你于此回合内造成或受到过伤害，则你可以令一名角色摸两张牌。若该角色已受伤，则你摸一张牌。",
	"#zhongzuo1": "历经磨难，不改佐国之志。",
	"#zhongzuo2": "建功立业，唯愿天下早定。",
};

export const characterTitle = {
	xin_xiahoudun: "开疆烈血",
};

export const rank = "am";

export const rarity = "epic";
