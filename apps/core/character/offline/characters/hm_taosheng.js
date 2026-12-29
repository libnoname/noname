import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	hm_taosheng: {
		sex: "male",
		group: "qun",
		hp: 5,
		skills: ["hm_zhannei", "hm_qianwei"],
	},
};

export const skill = {
	//陶升
	hm_zhannei: {
		limited: true,
		enable: "phaseUse",
		filterTarget: lib.filter.notMe,
		async content(event, trigger, player) {
			player.awakenSkill(event.name);
			player.addTempSkill("hm_zhannei_distance", { player: "dying" });
			player.storage.hm_zhannei_distance = event.targets[0];
		},
		subSkill: {
			distance: {
				charlotte: true,
				onremove: true,
				mod: {
					globalFrom(from, to) {
						if (from.storage.hm_zhannei_distance === to) {
							return -Infinity;
						}
					},
				},
			},
		},
	},
	hm_qianwei: {
		enable: "phaseUse",
		usable: 1,
		discard: false,
		filter(event, player) {
			return player.countCards("he", card => !get.is.damageCard(card));
		},
		filterCard(card) {
			return !get.is.damageCard(card);
		},
		position: "he",
		selectCard: [1, Infinity],
		filterTarget(_, player, target) {
			return player.distanceTo(target) === 1;
		},
		allowChooseAll: true,
		async content(event, trigger, player) {
			const { cards, target } = event;
			await player.showCards(cards);
			await player.give(cards, target, true);
			await player.draw(cards.length);
			const list = [].concat(cards);
			while (true) {
				if (!list.some(card => target.hasUseTarget(card))) {
					break;
				}
				const next2 = target.chooseCardButton(list);
				next2.set("prompt", "选择一张牌使用之");
				next2.set("filterButton", button => get.player().hasUseTarget(button.link));
				const result2 = await next2.forResult();
				if (result2?.bool) {
					list.removeArray(result2.links);
					await target.chooseUseTarget(result2.links[0]);
				} else {
					break;
				}
			}
		},
	},
};

export const translate = {
	hm_taosheng: "陶升",
	hm_zhannei: "战内",
	hm_zhannei_info: "限定技，出牌阶段，你可以选择一名其他角色，令你与其的距离视为1，直到你进入濒死状态。",
	hm_qianwei: "扦卫",
	hm_qianwei_info: "出牌阶段限一次，你可以展示并交给一名与你距离为1的其他角色任意张非伤害牌并摸等量张牌，然后其可以使用你交给其的任意张牌。",
};

export const characterTitle = {
	hm_taosheng: "平汉将军",
};

export const characterIntro = {
	hm_taosheng: "原为内黄小吏，有善心，黑山贼于毒攻陷邺城时，独自率领部众逾西城入，闭守州门，不让其他人进来，用车载着袁绍的家人及诸衣冠在州内者，身自扞卫，送到斥丘还。袁绍到，遂屯斥丘，以陶升为建义中郎将。",
};

export const rank = "c";

export const rarity = "junk";
