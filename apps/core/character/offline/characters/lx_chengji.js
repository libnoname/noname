import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	lx_chengji: {
		sex: "male",
		group: "wei",
		hp: 4,
		skills: ["lxkuangli", "lxxiongsi"],
		groupBorder: "jin",
		dieAudios: ["chengji"],
	},
};

export const skill = {
	//成济
	lxkuangli: {
		derivation: ["lxkuangli_faq"],
		audio: "mbkuangli",
		forced: true,
		trigger: { player: "useCardToPlayered" },
		filter(event, player) {
			return get.is.damageCard(event.card) && player != event.target && (player.hasCards("he") || event.target.hasCards("he"));
		},
		logTarget: "target",
		async content(event, trigger, player) {
			const target = event.targets[0];
			let result;
			const cardsList = [];
			if (player.hasDiscardableCards(player, "he")) {
				result = await player.chooseToDiscard({ forced: true, position: "he" }).forResult();
				if (result?.bool && result.cards?.length) {
					cardsList.push(result.cards);
				}
			}
			let num = player == _status.currentPhase ? 1 : 2;
			if (target.hasCards("he")) {
				result = await player.discardPlayerCard({ forced: true, target, position: "he", selectButton: num }).forResult();
				if (result?.bool && result.links?.length) {
					cardsList.push(result.links);
				}
			}
			if (cardsList.length > 1) {
				const typesList = cardsList.map(cards => cards.map(card => get.type2(card)));
				const [big, small] = typesList[0].length > typesList[1].length ? typesList : typesList.reverse();
				if (big.some(type => small.includes(type))) {
					trigger.getParent().baseDamage ??= 1;
					trigger.getParent().baseDamage++;
				}
				if (big.some(type => !small.includes(type))) {
					await player.draw(2);
				}
			}
		},
	},
	lxxiongsi: {
		audio: "mbxiongsi",
		limited: true,
		skillAnimation: true,
		animationColor: "wood",
		enable: "phaseUse",
		manualConfirm: true,
		filter(event, player) {
			return player.getAllHistory("sourceDamage").reduce((a, b) => a + b.num, 0) >= 3 && player.hasDiscardableCards(player, "he");
		},
		filterCard: lib.filter.cardDiscardable,
		selectCard: -1,
		position: "h",
		filterTarget: lib.filter.notMe,
		selectTarget: -1,
		multiline: true,
		multitarget: true,
		lose: false,
		discard: false,
		delay: 0,
		async content(event, trigger, player) {
			player.awakenSkill(event.name);
			const { cards, targets } = event;
			await player.modedDiscard({ cards });
			await game.doAsyncInOrder(targets, async target => {
				await target.loseHp();
			});
		},
	},
};

export const translate = {
	lx_chengji: "PE成济",
	lx_chengji_prefix: "PE",
	lxkuangli: "狂戾",
	lxkuangli_info: "锁定技，当你使用伤害牌指定其他角色为目标后，你弃置你和目标角色各一张牌，若你与其弃置的牌的类别：相同，此牌伤害+1；不同，你摸两张牌。你于回合外使用伤害牌时，额外弃置目标角色一张牌。",
	lxkuangli_faq: "关于弃牌的判断",
	lxkuangli_faq_info: "需要双方都有弃置牌；弃置多张牌时，只要存在符合条件的两张牌就可以触发对应分支效果，只比较双方各自弃置的牌，不比较同一方的牌。",
	lxxiongsi: "凶肆",
	lxxiongsi_info: "限定技，出牌阶段，若你已累计造成3点伤害，你可弃置所有手牌，然后令所有其他角色依次失去1点体力。",
};

export const characterTitle = {
	lx_chengji: "劣犬良弓",
};

export const rank = "bp";

export const rarity = "rare";
