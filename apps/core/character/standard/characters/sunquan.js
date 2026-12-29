import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	sunquan: {
		sex: "male",
		group: "wu",
		hp: 4,
		skills: ["zhiheng", "jiuyuan"],
		isZhugong: true,
	},
};

export const skill = {
	zhiheng: {
		audio: 2,
		audioname: ["gz_jun_sunquan"],
		audioname2: {
			new_simayi: "rezhiheng_new_simayi",
		},
		mod: {
			aiOrder(player, card, num) {
				if (num <= 0 || get.itemtype(card) !== "card" || get.type(card) !== "equip") {
					return num;
				}
				const eq = player.getEquip(get.subtype(card));
				if (eq != null && get.equipValue(card) - get.equipValue(eq) < Math.max(1.2, 6 - player.hp)) {
					return 0;
				}
			},
		},
		locked: false,
		enable: "phaseUse",
		usable: 1,
		position: "he",
		filterCard: true,
		selectCard: [1, Infinity],
		allowChooseAll: true,
		prompt: "弃置任意张牌并摸等量的牌",
		check(card) {
			let player = get.player();
			if (get.position(card) === "e") {
				let subs = get.subtypes(card);
				if (subs.includes("equip2") || subs.includes("equip3")) {
					return player.getHp() - get.value(card);
				}
			}
			return 6 - get.value(card);
		},
		async content(event, trigger, player) {
			await player.draw(event.cards.length);
		},
		ai: {
			order: 1,
			result: {
				player: 1,
			},
			threaten: 1.5,
		},
	},
	jiuyuan: {
		audio: 2,
		trigger: { target: "taoBegin" },
		zhuSkill: true,
		forced: true,
		filter(event, player) {
			if (event.player === player) {
				return false;
			}
			if (!player.hasZhuSkill("jiuyuan")) {
				return false;
			}
			if (event.player.group !== "wu") {
				return false;
			}
			return true;
		},
		async content(event, trigger, player) {
			trigger.baseDamage++;
		},
	},
};

export const translate = {
	sunquan: "孙权",
	zhiheng: "制衡",
	jiuyuan: "救援",
	zhiheng_info: "出牌阶段限一次，你可以弃置任意张牌，然后摸等量的牌。",
	jiuyuan_info: "主公技，锁定技，其他吴势力角色对你使用的【桃】的回复值+1。",
	"#zhiheng1": "容我三思。",
	"#zhiheng2": "且慢。",
	"#jiuyuan1": "有汝辅佐，甚好！",
	"#jiuyuan2": "好舒服啊。",
	"#sunquan:die": "父亲，大哥，仲谋愧矣……",
};

export const characterTitle = {
	sunquan: "年轻的贤君",
};

export const characterIntro = {
	sunquan: "吴大帝，字仲谋，吴郡富春县人。统领吴与蜀魏三足鼎立，制衡天下。",
};

export const rank = "c";

export const rarity = "junk";
