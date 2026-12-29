import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	ps_hankui: {
		sex: "male",
		group: "qun",
		hp: 4,
		skills: ["psxiaolu", "pschangshi"],
		dieAudios: ["shichangshi"],
	},
};

export const skill = {
	// 韩悝
	psxiaolu: {
		audio: "scsxiaolu",
		global: "psxiaolu_give",
		subSkill: {
			give: {
				enable: "phaseUse",
				prompt() {
					const player = get.player();
					const list = game.filterPlayer(current => current != player && current.hasSkill("psxiaolu"));
					let str = "将一张牌交给" + get.translation(list);
					if (list.length > 1) {
						str += "中的一人";
					}
					return str;
				},
				filter(event, player) {
					if (!player.countCards("he") || player.hasSkill("psxiaolu_used", null, null, false)) {
						return false;
					}
					return game.hasPlayer(current => current != player && current.hasSkill("psxiaolu"));
				},
				filterTarget(card, player, target) {
					return target != player && target.hasSkill("psxiaolu");
				},
				selectTarget() {
					const player = get.player();
					const count = game.countPlayer(current => current != player && current.hasSkill("psxiaolu"));
					return count > 1 ? 1 : -1;
				},
				chessForceAll: true,
				check(card) {
					const player = get.player();
					const hasFriend = game.hasPlayer(current => {
						return current != player && current.hasSkill("psxiaolu") && get.attitude(player, current) > 0;
					});
					return (hasFriend ? 7 : 1) - get.value(card);
				},
				filterCard: true,
				position: "he",
				discard: false,
				lose: false,
				delay: false,
				line: true,
				log: false,
				async content(event, trigger, player) {
					const { target } = event;
					player.logSkill("psxiaolu", target);
					player.addTempSkill("psxiaolu_used", "phaseUseEnd");
					await player.give(event.cards, target);
					const targets = game.filterPlayer(current => current != player && current != target);
					if (!targets.length) {
						return;
					}
					const result =
						targets.length == 1
							? { bool: true, targets }
							: await player
									.chooseTarget("请选择你要使用牌的目标", true, (card, player, target) => {
										return get.event().targetsx.includes(target);
									})
									.set("ai", target => {
										const player = get.player();
										return Math.max.apply(
											Math,
											lib.inpile
												.filter(name => get.type(name) == "trick")
												.map(name => {
													const card = { name, isCard: true };
													if (!player.canUse(card, target, false)) {
														return 0;
													}
													return get.effect(target, card, player, player);
												})
										);
									})
									.set("targetsx", targets)
									.forResult();
					if (result?.bool && result?.targets?.length) {
						const [target1] = result.targets;
						player.line(target1);
						game.log(player, "选择了", target1);
						const list = get.inpileVCardList(info => {
							return info[0] == "trick" && player.canUse({ name: info[2], nature: info[3], isCard: true }, target1, false);
						});
						if (list.length) {
							const result =
								list.length == 1
									? { bool: true, links: list }
									: await player
											.chooseButton([`请选择你要${get.translation(target1)}使用的牌`, [list, "vcard"]], true)
											.set("ai", button => {
												const { player, target1 } = get.event();
												return get.effect(target1, { name: button.link[2], nature: button.link[3], isCard: true }, player, player);
											})
											.set("target1", target1)
											.forResult();
							if (result?.bool && result?.links?.length) {
								const card = get.autoViewAs({ name: result.links[0][2], isCard: true, nature: result.links[0][3] });
								await player.useCard(card, false, target1);
							}
						}
					}
				},
				ai: {
					expose: 0.3,
					order: 10,
					result: { target: 5 },
				},
			},
			used: { charlotte: true },
		},
	},
};

export const translate = {
	ps_hankui: "蛇韩悝",
	ps_hankui_prefix: "蛇",
	psxiaolu: "宵赂",
	psxiaolu_info: "其他角色的出牌阶段限一次。其可以交给你一张牌，然后其视为对另一名角色使用一张仅指定其为目标的普通锦囊牌。",
};

export const characterTitle = {
	ps_hankui: "嘲嬉弄权",
};

export const rank = "c";

export const rarity = "rare";
