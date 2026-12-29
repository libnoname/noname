import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	re_heqi: {
		sex: "male",
		group: "wu",
		hp: 4,
		skills: ["reqizhou", "reshanxi"],
		tempname: ["heqi"],
		dieAudios: ["heqi"],
	},
};

export const skill = {
	reshanxi: {
		audio: "shanxi",
		enable: "phaseUse",
		usable: 1,
		filter(event, player) {
			return player.hasCards("h", card => get.info("reshanxi").filterCard(card, player)) && game.hasPlayer(current => get.info("reshanxi").filterTarget(null, player, current));
		},
		filterCard(card, player) {
			return get.type(card) == "basic" && lib.filter.cardDiscardable(card, player);
		},
		filterTarget(card, player, target) {
			return target !== player && target.hasCards("h");
		},
		check(card) {
			return 7 - get.value(card);
		},
		async content(event, trigger, player) {
			const target = event.target;
			const discardCard = event.cards[0];
			const discardColor = get.color(discardCard, player);
			const result = await player
				.discardPlayerCard({
					target: target,
					position: "h",
					forced: true,
					prompt: "闪袭：请选择弃置对方一张手牌",
				})
				.forResult();
			if (result?.cards?.length) {
				const targetCard = result.cards[0];
				const targetCardName = get.name(targetCard, target);
				if (discardColor === "red" && result.cards.someInD("d")) {
					await player.gain(result.cards.filterInD("d"), "gain2");
				}
				if (!player.getStorage(event.name).includes(targetCardName)) {
					player.markAuto(event.name, [targetCardName]);
					await target.damage();
				}
			}
		},
		ai: {
			order: 9,
			result: { target: -2 },
		},
		onremove: true,
		intro: { content: "已弃置牌名：$" },
	},
	reqizhou: {
		audio: 2,
		trigger: { player: "useCard" },
		forced: true,
		filter(event, player) {
			return get.type(event.card) == "equip";
		},
		derivation: ["yingzi", "jiang", "xinpojun", "dbchongjian", "fenwei"],
		async content(event, trigger, player) {
			player.markAuto(event.name, [trigger.card.name]);
			const count = player.getStorage(event.name).length;
			const skills = get.info(event.name).derivation.slice(0, Math.min(count, 5));
			player.removeAdditionalSkill("dchqxinqizhou");
			if (skills.length > 0) {
				player.addAdditionalSkill("dchqxinqizhou", skills);
			}
		},
		onremove: true,
		intro: { content: "已使用过装备牌名：$" },
	},
};

export const translate = {
	re_heqi: "手杀贺齐",
	re_heqi_prefix: "手杀",
	reqizhou: "绮胄",
	reqizhou_info: `锁定技，当你使用装备时，你根据使用过的装备牌名数获得以下技能：1种或以上：${get.poptip("yingzi")}；2种或以上：${get.poptip("jiang")}；3种或以上：${get.poptip("xinpojun")}；4种或以上：${get.poptip("dbchongjian")}；5种或以上：${get.poptip("fenwei")}。`,
	reshanxi: "闪袭",
	reshanxi_info: "出牌阶段限一次，你可以弃置一张基本牌，然后弃置一名其他角色的一张手牌。若你弃置的牌为红色，你获得其弃置的牌；若其因此弃置的牌名未因此技能弃置过，你对其造成1点伤害。",
};

export const characterTitle = {
	re_heqi: "马踏群峦",
};

export const rank = "a";

export const rarity = "epic";
