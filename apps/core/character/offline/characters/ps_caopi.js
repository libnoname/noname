import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	ps_caopi: {
		sex: "male",
		group: "wei",
		hp: 3,
		skills: ["psjianwei", "fangzhu", "songwei"],
		isZhugong: true,
	},
};

export const skill = {
	//官盗S曹丕
	psjianwei: {
		trigger: { player: "phaseBegin" },
		skillAnimation: true,
		animationColor: "water",
		limited: true,
		filter(event, player) {
			return player.hp >= 1;
		},
		async cost(event, trigger, player) {
			event.result = await player
				.chooseTarget({
					prompt: get.prompt2("psjianwei"),
					filterTarget: lib.filter.notMe,
					ai(target) {
						const player = get.player();
						if (player.hp === 1 && !player.canSave(player)) {
							return 0;
						}
						const sgn = get.sgnAttitude(player, target);
						const valMine = [0, 0];
						const valHis = [0, 0];
						for (const card of player.iterableGetCards("hej")) {
							if (get.position(card) === "j") {
								valMine[0] += get.effect(player, card, player);
								valMine[1] += get.effect(target, card, player);
							} else {
								valMine[0] += get.value(card, player);
								valMine[1] += get.value(card, target) * sgn;
							}
						}
						for (const card of target.iterableGetCards("hej")) {
							if (get.position(card) === "j") {
								valHis[0] += get.effect(player, card, player);
								valHis[1] += get.effect(target, card, player);
							} else {
								valHis[0] += get.value(card, player);
								valHis[1] += get.value(card, target) * sgn;
							}
						}
						return valMine[1] - valMine[0] + valHis[0] - valHis[1] >= 60 ? 1 : 0;
					},
				})
				.forResult();
		},
		async content(event, trigger, player) {
			const target = event.targets[0];
			player.awakenSkill(event.name);
			await player.loseHp();
			if (!player.isIn() || !target.isIn()) {
				return;
			}
			const next = game.createEvent("psjianwei_swap");
			next.player = player;
			next.target = target;
			next.set("cards1", player.getCards("hej"));
			next.set("cards2", target.getCards("hej"));
			next.setContent(lib.skill.psjianwei.swapRegioncards);
			await next;
		},
		async swapRegioncards(event, trigger, player) {
			const { target, cards1, cards2 } = event;
			player.$giveAuto(cards1, target);
			target.$giveAuto(cards2, player);
			const h1 = cards1.filter(card => get.position(card) === "h");
			const e1 = cards1.filter(card => get.position(card) === "e");
			const j1 = cards1.filter(card => get.position(card) === "j");
			const h2 = cards2.filter(card => get.position(card) === "h");
			const e2 = cards2.filter(card => get.position(card) === "e");
			const j2 = cards2.filter(card => get.position(card) === "j");
			await game
				.loseAsync({
					lose_list: [
						[player, cards1],
						[target, cards2],
					],
				})
				.setContent("chooseToCompareLose");
			const toDiscard = [];
			for (const card of j1) {
				if (target.isDisabledJudge() || target.hasJudge(card.viewAs || card.name)) {
					toDiscard.push(card);
				}
			}
			for (const card of j2) {
				if (player.isDisabledJudge() || player.hasJudge(card.viewAs || card.name)) {
					toDiscard.push(card);
				}
			}
			if (toDiscard.length) {
				await game.cardsDiscard(toDiscard);
			}
			const nextEvents = [
				game
					.loseAsync({
						gain_list: [
							[player, h2.filter(card => get.position(card, true) === "o")],
							[target, h1.filter(card => get.position(card, true) === "o")],
						],
					})
					.setContent("gaincardMultiple"),
			];
			for (const card of e2) {
				if (get.position(card, true) !== "o") {
					continue;
				}
				nextEvents.push(player.equip(card));
			}
			for (const card of e1) {
				if (get.position(card, true) !== "o") {
					continue;
				}
				nextEvents.push(target.equip(card));
			}
			for (const card of j2) {
				if (get.position(card, true) !== "o") {
					continue;
				}
				nextEvents.push(player.addJudge(card));
			}
			for (const card of j1) {
				if (get.position(card, true) !== "o") {
					continue;
				}
				nextEvents.push(target.addJudge(card));
			}
			for (const next of nextEvents) {
				await next;
			}
			await game.delayx();
		},
	},
};

export const translate = {
	ps_caopi: "★曹丕",
	ps_caopi_prefix: "★",
	psjianwei: "僭位",
	psjianwei_info: "限定技，回合开始时，你可以失去1点体力，然后与一名其他角色交换区域里的所有牌。",
};

export const characterTitle = {
	ps_caopi: "帝业霸途",
};

export const rank = "a";

export const rarity = "legend";
