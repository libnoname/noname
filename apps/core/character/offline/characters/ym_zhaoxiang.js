import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	ym_zhaoxiang: {
		sex: "female",
		group: "shu",
		hp: 4,
		skills: ["ymqianling", "ymqueying"],
	},
};

export const skill = {
	//赵襄
	ymqianling: {
		audio: 2,
		enable: "phaseUse",
		usable: 2,
		filter(event, player) {
			return player.hasCards("h") && game.hasPlayer(current => get.info("ymqianling").filterTarget(null, player, current));
		},
		filterTarget(card, player, target) {
			return player !== target && target.hasCards("h");
		},
		selectTarget: [1, 3],
		multiline: true,
		multitarget: true,
		async content(event, trigger, player) {
			const targets = event.targets.concat(player).filter(i => i.hasCards("h"));
			targets.sortBySeat();
			const cards = targets.map(target => target.getCards("h")).flat();
			await player
				.showCards(cards, `${get.translation(player)}发动了【潜聆】`)
				.set("customButton", button => {
					const target = get.owner(button.link);
					if (target) {
						game.createButtonCardsetion(`${target.getName(true)}`, button);
					}
				})
				.set("delay_time", 4)
				.set("multipleShow", true);
			if (targets.some(target => target !== player && target.countCards("h", card => get.color(card) === "black") === player.countCards("h", card => get.color(card) === "black"))) {
				const result = await player
					.chooseTarget({
						prompt: "潜聆：你可以与一名黑色手牌数与你相同的其他角色交换手牌",
						filterTarget(card, player, target) {
							return target !== player && get.event().targets.includes(target) && target.countCards("h", card => get.color(card) === "black") === player.countCards("h", card => get.color(card) === "black");
						},
						ai(target) {
							const player = get.player();
							if (get.attitude(player, target) < 0) {
								return target.getCards("h").reduce((a, b) => a + get.value(b), 0) > player.getCards("h").reduce((a, b) => a + get.value(b), 0);
							}
							return 0;
						},
					})
					.set("targets", targets)
					.forResult();
				if (result?.bool && result.targets?.length) {
					await player.swapHandcards(result.targets[0]);
				}
			}
		},
		ai: {
			order: 1,
			result: {
				player: 1,
				target(player, target) {
					return target.countCards("h");
				},
			},
		},
	},
	ymqueying: {
		audio: 2,
		enable: ["chooseToUse"],
		filter(event, player) {
			if (player.countCards("h") >= player.maxHp) {
				return false;
			}
			return get.inpileVCardList(info => {
				if (!["sha", "shan"].includes(info[2])) {
					return false;
				}
				return event.filterCard(
					get.autoViewAs(
						{
							name: info[2],
							nature: info[3],
						},
						"unsure"
					),
					player,
					event
				);
			}).length;
		},
		chooseButton: {
			dialog(event, player) {
				const list = get.inpileVCardList(info => {
					if (!["sha", "shan"].includes(info[2])) {
						return false;
					}
					return event.filterCard(
						get.autoViewAs(
							{
								name: info[2],
								nature: info[3],
							},
							"unsure"
						),
						player,
						event
					);
				});
				return ui.create.dialog("雀影", [list, "vcard"]);
			},
			filter(button, player) {
				return _status.event.getParent().filterCard(
					{
						name: button.link[2],
					},
					player,
					_status.event.getParent()
				);
			},
			check(button) {
				if (get.event().getParent()?.type !== "phase") {
					return 1;
				}
				return get.player().getUseValue({
					name: button.link[2],
					nature: button.link[3],
				});
			},
			backup(links, player) {
				return {
					filterCard: () => false,
					selectCard: -1,
					audio: "ymqueying",
					popname: true,
					viewAs: {
						name: links[0][2],
						nature: links[0][3],
					},
					log: false,
					async precontent(event, trigger, player) {
						player.logSkill("ymqueying");
						await player.gain({ cards: lib.card.ying.getYing(1), animate: "gain2" });
					},
				};
			},
			prompt(links, player) {
				return `获得一张【影】然后视为使用一张${get.translation(links[0][3]) || ""}${get.translation(links[0][2])}`;
			},
		},
		hiddenCard(player, name) {
			if (!lib.inpile.includes(name)) {
				return false;
			}
			return ["sha", "shan"].includes(name) && player.countCards("h") < player.maxHp;
		},
		ai: {
			order: 7,
			fireAttack: true,
			respondSha: true,
			respondShan: true,
			skillTagFilter(player) {
				if (player.countCards("h") >= player.maxHp) {
					return false;
				}
			},
			result: {
				player: 1,
			},
		},
	},
};

export const translate = {
	ym_zhaoxiang: "春秋赵襄",
	ym_zhaoxiang_prefix: "春秋",
	ymqianling: "潜聆",
	ymqianling_info: "出牌阶段限两次，你可以令至多三名角色与你展示手牌，然后你可以与其中一名黑色手牌数与你相同的角色交换手牌。",
	ymqueying: "雀影",
	ymqueying_info: "若你的手牌数小于体力上限，你可以获得一张【影】，然后视为使用一张【杀】或【闪】。",
};

export const characterTitle = {
	ym_zhaoxiang: "暗香吟雪",
};

export const rank = "bm";

export const rarity = "rare";
