import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	xiahoumao: {
		sex: "male",
		group: "wei",
		hp: 4,
		skills: ["tongwei", "cuguo"],
		names: "夏侯|楙",
	},
};

export const skill = {
	//夏侯楙
	tongwei: {
		audio: 2,
		enable: "phaseUse",
		usable: 1,
		filter(event, player) {
			return player.countCards("he", card => lib.skill.tongwei.filterCard(card, player)) > 1 && game.hasPlayer(i => i !== player);
		},
		filterTarget: lib.filter.notMe,
		filterCard: lib.filter.cardRecastable,
		selectCard: 2,
		position: "he",
		discard: false,
		lose: false,
		delay: false,
		popname: true,
		check(card) {
			let num = 6.5;
			if (ui.selected.cards.length) {
				const cardx = ui.selected.cards[0];
				num = get.number(cardx);
			}
			const del = Math.abs(get.number(card) - num);
			return 5 + del / 5 - get.value(card);
		},
		async content(event, trigger, player) {
			const { cards, target } = event;
			await player.recast(cards);
			const numbers = cards.map(c => get.number(c, player)).sort((a, b) => a - b);
			target.when("useCard1").step(async (event, trigger, player) => {
				trigger._tongwei_checked = true;
			});
			const playerx = player;
			target
				.when("useCardAfter")
				.assign({
					mod: {
						aiOrder(player, card, num) {
							const number = get.number(card);
							if (typeof number !== "number" || number < numbers[0] || number > numbers[1]) {
								return num + 10;
							}
						},
					},
				})
				.filter((event, player) => event._tongwei_checked)
				.step(async (event, trigger, player) => {
					const number = get.number(trigger.card);
					if (typeof number !== "number" || number < numbers[0] || number > numbers[1]) {
						return;
					}
					const names = ["sha", "guohe"].filter(name => playerx.canUse({ name, isCard: true }, player, false));
					let result;
					if (!names.length) {
						return;
					}
					if (names.length === 1) {
						result = { links: [[null, null, names[0]]] };
					} else {
						const choice = names.map(name => [name, get.effect(player, { name, isCard: true }, playerx, playerx)]).sort((a, b) => b[1] - a[1])[0][0];
						result = await playerx
							.chooseButton({
								createDialog: [`请选择要视为对${get.translation(player)}使用的牌`, [names, "vcard"]],
								forced: true,
								ai(button) {
									return button.link[0][2] === _status.event.choice;
								},
							})
							.set("choice", choice)
							.forResult();
					}
					const name = result.links[0][2];
					const card = { name, isCard: true };
					if (playerx.canUse(card, player, false)) {
						await playerx.useCard(card, player, "tongwei");
					}
				});
		},
		ai: {
			expose: 0.2,
			order: 7,
			threaten: 2.2,
			result: {
				target: -1,
			},
		},
	},
	cuguo: {
		audio: 2,
		trigger: { player: ["shaMiss", "eventNeutralized"] },
		filter(event, player) {
			if (event.type != "card" && event.name != "_wuxie") {
				return false;
			}
			if (
				!event.target ||
				!event.target.isIn() ||
				!player.canUse(
					{
						name: event.card.name,
						nature: event.card.nature,
						isCard: true,
					},
					event.target,
					false
				)
			) {
				return false;
			}
			if (!player.hasCard(card => lib.filter.cardDiscardable(card, player), "he")) {
				return false;
			}
			const history = game.getGlobalHistory("everything", evt => {
				if (evt._neutralized || (evt.responded && (!evt.result || !evt.result.bool))) {
					var evtx = evt.getParent();
					return evtx.name == "useCard" && evtx.player == player;
				}
			});
			return history.length == 1;
		},
		locked: true,
		async cost(event, trigger, player) {
			const card = {
				name: trigger.card.name,
				nature: trigger.card.nature,
				isCard: true,
				storage: { cuguo: true },
			};
			event.result = await player
				.chooseToDiscard("蹙国：请弃置一张牌", `视为你对${get.translation(trigger.target)}使用一张${get.translation(card.nature || "")}【${get.translation(card.name)}】`, "he", true)
				.set("logSkill", [event.skill, trigger.target])
				.forResult();
		},
		async content(event, trigger, player) {
			const card = {
				name: trigger.card.name,
				nature: trigger.card.nature,
				isCard: true,
				storage: { cuguo: true },
			};
			if (player.canUse(card, trigger.target, false)) {
				const next = player.useCard(card, trigger.target);
				player
					.when("useCardAfter")
					.filter(event => {
						return event.card.storage?.cuguo && event == next;
					})
					.step(async (event, trigger, player) => {
						if (
							game.hasGlobalHistory("everything", evt => {
								if (evt._neutralized || (evt.responded && (!evt.result || !evt.result.bool))) {
									if (evt.getParent() == trigger) {
										return true;
									}
								}
								return false;
							})
						) {
							await player.loseHp();
						}
					});
				await next;
			}
		},
	},
};

export const translate = {
	xiahoumao: "夏侯楙",
	tongwei: "统围",
	tongwei_info: "出牌阶段限一次。你可以重铸两张牌并指定一名其他角色，当其使用的下一张牌结算结束后，若此牌点数在你上次以此法重铸的牌的点数之间，你视为对其使用一张【杀】或【过河拆桥】。",
	cuguo: "蹙国",
	cuguo_info: "锁定技，当你于一回合使用牌首次被抵消后，你弃置一张牌，视为对此牌的目标角色使用一张该被抵消的牌。此牌结算结束后，若此牌被抵消，你失去1点体力。",
	"#tongwei1": "今统虎贲十万，必困金龙于斯。",
	"#tongwei2": "昔年将军七出长坂，今尚能饭否？",
	"#cuguo1": "本欲开疆拓土，奈何丧师辱国。",
	"#cuguo2": "千里锦绣之地，皆亡逆贼之手。",
	"#xiahoumao:die": "志大才疏，以致今日之祸。",
};

export const characterTitle = {
	xiahoumao: "束甲之鸟",
};

export const characterIntro = {
	xiahoumao: "夏侯楙，字子林，沛国谯县（今安徽省亳州市）人，曹魏名将夏侯惇之子，三国时期魏国官员、将领，其妻为曹操之女清河公主。在魏国历任侍中、尚书、安西将军、镇东将军，假节，封列侯。曾一度驻守曹魏都城长安，但蜀汉北伐后就被调离。",
};

export const rank = "b";

export const rarity = "rare";
