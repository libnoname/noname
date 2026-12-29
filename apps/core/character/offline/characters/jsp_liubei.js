import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	jsp_liubei: {
		sex: "male",
		group: "qun",
		hp: 4,
		skills: ["jsprende"],
	},
};

export const skill = {
	//群刘备
	jsprende: {
		audio: "rerende",
		enable: "phaseUse",
		filterCard: true,
		selectCard: [1, Infinity],
		allowChooseAll: true,
		discard: false,
		lose: false,
		delay: false,
		filterTarget(card, player, target) {
			return player !== target;
		},
		onremove: true,
		check(card) {
			if (ui.selected.cards.length && ui.selected.cards[0].name === "du") {
				return 0;
			}
			if (!ui.selected.cards.length && card.name === "du") {
				return 20;
			}
			const player = get.owner(card);
			if (player == null) {
				return 0;
			}
			if (ui.selected.cards.length >= Math.max(2, player.countCards("h") - player.hp)) {
				return 0;
			}
			if (player.hp === player.maxHp || player.storage.jsprende < 0 || player.countCards("h") <= 1) {
				const players = game.filterPlayer();
				for (const current of players) {
					if (current.hasSkill("haoshi") && !current.isTurnedOver() && !current.hasJudge("lebu") && get.attitude(player, current) >= 3 && get.attitude(current, player) >= 3) {
						return 11 - get.value(card);
					}
				}
				if (player.countCards("h") > player.hp) {
					return 10 - get.value(card);
				}
				if (player.countCards("h") > 2) {
					return 6 - get.value(card);
				}
				return -1;
			}
			return 10 - get.value(card);
		},
		async content(event, trigger, player) {
			const { cards, target } = event;
			const phaseUseEvent = event.getParent("phaseUse");
			if (phaseUseEvent?.name === "phaseUse" && !phaseUseEvent.jsprende) {
				const clearEvent = game.createEvent("jsprende_clear");
				event.next.remove(clearEvent);
				phaseUseEvent.after.push(clearEvent);
				phaseUseEvent.jsprende = true;
				clearEvent.player = player;
				clearEvent.setContent(async ({ player }) => {
					delete player.storage.jsprende;
				});
			}
			const giveEvent = player.give(cards, target);
			if (typeof player.storage.jsprende !== "number") {
				player.storage.jsprende = 0;
			}
			if (player.storage.jsprende < 0) {
				await giveEvent;
				return;
			}
			player.storage.jsprende += cards.length;
			if (player.storage.jsprende < 2) {
				await giveEvent;
				return;
			}

			const list = [];
			const chooseToUseEvent = event.getParent("chooseToUse");
			if (lib.filter.cardUsable({ name: "sha", isCard: true }, player, chooseToUseEvent) && game.hasPlayer(current => player.canUse("sha", current))) {
				list.push(["基本", "", "sha"]);
			}
			for (const nature of lib.inpile_nature) {
				const sha = { name: "sha", nature, isCard: true };
				if (lib.filter.cardUsable(sha, player, chooseToUseEvent) && game.hasPlayer(current => player.canUse(sha, current))) {
					list.push(["基本", "", "sha", nature]);
				}
			}
			if (lib.filter.cardUsable({ name: "tao", isCard: true }, player, chooseToUseEvent) && game.hasPlayer(current => player.canUse("tao", current))) {
				list.push(["基本", "", "tao"]);
			}
			if (lib.filter.cardUsable({ name: "jiu", isCard: true }, player, chooseToUseEvent) && game.hasPlayer(current => player.canUse("jiu", current))) {
				list.push(["基本", "", "jiu"]);
			}
			player.storage.jsprende = -1;
			await giveEvent;
			if (!list.length) {
				return;
			}

			const result = await player
				.chooseButton({
					createDialog: ["是否视为使用一张基本牌？", [list, "vcard"]],
					ai: button => {
						const player = _status.event.player;
						const card = {
							name: button.link[2],
							nature: button.link[3],
							isCard: true,
						};
						if (card.name === "tao") {
							if (player.hp === 1 || (player.hp === 2 && !player.hasShan("all")) || player.needsToDiscard()) {
								return 5;
							}
							return 1;
						}
						if (card.name === "sha") {
							if (!game.hasPlayer(current => player.canUse(card, current) && get.effect(current, card, player, player) > 0)) {
								return 0;
							}
							if (card.nature === "fire") {
								return 2.95;
							}
							if (card.nature === "thunder" || card.nature === "ice") {
								return 2.92;
							}
							return 2.9;
						}
						if (card.name === "jiu") {
							return 0.5;
						}
						return 0;
					},
				})
				.forResult();
			if (!result?.bool || !result.links?.[0]) {
				return;
			}
			const card = get.autoViewAs({ name: result.links[0][2], nature: result.links[0][3], isCard: true });
			await player.chooseUseTarget({
				card,
				forced: true,
			});
		},
		ai: {
			fireAttack: true,
			order(skill, player) {
				if (player == null) {
					return 0;
				}
				if (player.hp < player.maxHp && player.storage.jsprende < 2 && player.countCards("h") > 1) {
					return 10;
				}
				return 4;
			},
			result: {
				target(player, target) {
					if (target.hasSkillTag("nogain")) {
						return 0;
					}
					if (ui.selected.cards.length && ui.selected.cards[0].name === "du") {
						if (target.hasSkillTag("nodu")) {
							return 0;
						}
						return -10;
					}
					if (target.hasJudge("lebu")) {
						return 0;
					}
					const nh = target.countCards("h");
					const np = player.countCards("h");
					if (player.hp === player.maxHp || player.storage.jsprende < 0 || player.countCards("h") <= 1) {
						if (nh >= np - 1 && np <= player.hp && !target.hasSkill("haoshi")) {
							return 0;
						}
					}
					return Math.max(1, 5 - nh);
				},
			},
			effect: {
				target_use(card, player, target) {
					if (player !== target || get.type(card) !== "equip") {
						return;
					}
					if (!player.hasCards("e", { subtype: get.subtype(card) })) {
						return;
					}
					if (game.hasPlayer(current => current !== player && get.attitude(player, current) > 0)) {
						return 0;
					}
				},
			},
			threaten: 0.8,
		},
	},
};

export const translate = {
	jsp_liubei: "★刘备",
	jsp_liubei_prefix: "★",
	jsprende: "仁德",
	jsprende_info: "出牌阶段，你可以将至少一张手牌交给其他角色；若你于此阶段内给出的牌首次达到两张，你可以视为使用一张基本牌。",
};

export const characterTitle = {
	jsp_liubei: "乱世的枭雄",
};

export const rank = "d";

export const rarity = "junk";
