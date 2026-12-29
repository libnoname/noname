import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	lx_simazhou: {
		sex: "male",
		group: "wei",
		hp: 3,
		skills: ["lxbifeng", "lxsuwang"],
		dieAudios: ["mb_simazhou"],
		names: "司马|伷",
	},
};

export const skill = {
	//司马伷
	lxbifeng: {
		audio: "mbbifeng",
		trigger: { target: "useCardToTarget" },
		filter(event, player) {
			return event.card.name == "sha" || get.type(event.card) == "trick";
		},
		check(event, player) {
			let cancel = get.effect(player, event.card, event.player, player),
				name = event.card.name;
			if (get.effect(player, { name: "losehp" }, player, player) - cancel > 0) {
				return true;
			}
			if (2 * get.effect(player, { name: "draw" }, player, player) - cancel <= 0) {
				return false;
			}
			const targets = event.targets.filter(current => {
				return player !== current && get.effect(current, event.card, event.player, current) < 0;
			});
			if (name === "sha") {
				return targets.some(target => {
					return target.mayHaveShan(player, "use");
				});
			}
			if (name === "juedou" || name === "nanman") {
				return targets.some(target => {
					return target.mayHaveSha(player, "respond");
				});
			}
			if (name === "wanjian") {
				return targets.some(target => {
					return target.mayHaveShan(player, "respond");
				});
			}
			if (name === "qizhengxiangsheng") {
				return targets.some(target => {
					return target.mayHaveSha(player, "respond") || target.mayHaveShan(player, "respond");
				});
			}
			return false;
		},
		async content(event, trigger, player) {
			const bool = player.isTurnedOver();
			await player.turnOver();
			trigger.targets.remove(player);
			trigger.getParent().triggeredTargets2.remove(player);
			trigger.untrigger();
			if (bool && !player.isTurnedOver()) {
				await player.loseHp();
			}
		},
	},
	lxsuwang: {
		audio: "mbsuwang",
		trigger: { player: "turnOverEnd" },
		filter(event, player) {
			return player.countCards("h") != 4;
		},
		async content(event, trigger, player) {
			if (player.countCards("h") < 4) {
				await player.drawTo(4);
			} else if (player.countCards("h") > 4) {
				await player.chooseToDiscard({ forced: true, position: "h", selectCard: player.countCards("h") - 4 });
			}
			if (!player.isTurnedOver() && player.hasCards("h")) {
				const num = Math.min(player.countCards("h"), game.players.length);
				const result = await player
					.chooseCardTarget({
						prompt: "宿望：将所有手牌分配给等量名角色各一张",
						forced: true,
						selectCard: [1, num],
						selectTarget: [1, num],
						complexSelect: true,
						complexCard: true,
						complexTarget: true,
						position: "h",
						filterOk() {
							const { num } = get.event();
							return ui.selected.cards.length == ui.selected.targets.length && num == ui.selected.cards.length;
						},
						ai1(card) {
							return -get.value(card);
						},
						ai2(target) {
							const card = ui.selected.cards[ui.selected.cards.length - 1];
							if (get.value(card) <= 0) {
								return -get.attitude(get.player(), target);
							}
							return get.attitude(get.player(), target);
						},
						targetprompt() {
							const links = ui.selected.cards;
							return ["获得", get.translation(links[ui.selected.targets.length - 1])].join("<br>");
						},
					})
					.set("num", num)
					.forResult();
				if (result?.bool && result.targets?.length && result.cards?.length) {
					const cards = result.cards,
						targets = result.targets;
					const gain_list = targets.map((target, i) => [target, [cards[i]]]);
					await game
						.loseAsync({
							gain_list: gain_list,
							player: player,
							cards: cards,
							giver: player,
							animate: "give",
						})
						.setContent("gaincardMultiple");
				}
			}
		},
	},
};

export const translate = {
	lx_simazhou: "PE司马伷",
	lx_simazhou_prefix: "PE",
	lxbifeng: "避锋",
	lxbifeng_info: "当你成为【杀】或普通锦囊牌的目标时，你可翻面并取消之。若你因此将武将牌翻至正面时，你失去1点体力。",
	lxsuwang: "宿望",
	lxsuwang_info: "当你翻面后，你可将手牌调整至4张，若此时你的武将牌正面朝上，你将所有手牌交给等量名角色各一张。",
};

export const characterTitle = {
	lx_simazhou: "恭温克己",
};

export const rank = "bp";

export const rarity = "rare";
