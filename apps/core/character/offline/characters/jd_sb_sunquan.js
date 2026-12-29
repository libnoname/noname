import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	jd_sb_sunquan: {
		sex: "male",
		group: "wu",
		hp: 4,
		skills: ["jdsbzhiheng", "jdsbtongye", "jdsbjiuyuan"],
		isZhugong: true,
		dieAudios: ["sb_sunquan"],
	},
};

export const skill = {
	//九鼎-孙权
	jdsbzhiheng: {
		audio: "sbzhiheng",
		locked: false,
		mod: {
			aiOrder(player, card, num) {
				if (num <= 0 || get.itemtype(card) !== "card" || get.type(card) !== "equip") {
					return num;
				}
				const eq = player.getEquip(get.subtype(card));
				if (eq && get.equipValue(card) - get.equipValue(eq) < Math.max(1.2, 6 - player.hp)) {
					return 0;
				}
			},
		},
		enable: "phaseUse",
		usable: 1,
		position: "he",
		filterCard: lib.filter.cardDiscardable,
		discard: false,
		lose: false,
		delay: false,
		selectCard: [1, Infinity],
		check(card) {
			const player = _status.event.player;
			if (get.position(card) === "e") {
				if (ui.selected.cards.some(i => get.position(i) === "e")) {
					return 0;
				}
				const subs = get.subtypes(card);
				if (subs.includes("equip2") || subs.includes("equip3")) {
					return 2 * player.getHp() - get.value(card);
				}
				return 12 - get.value(card);
			}
			return 6 - get.value(card);
		},
		prompt() {
			return "出牌阶段限一次。你可以弃置任意张牌并摸等量的牌，若你以此法弃置的牌包括你装备区的牌，则你多摸一张牌";
		},
		allowChooseAll: true,
		async content(event, trigger, player) {
			const cards = event.cards;
			const num = cards.some(card => player.getCards("e").includes(card)) ? 1 : 0;
			await player.discard(cards);
			await player.draw(cards.length + num);
		},
		ai: {
			order(item, player) {
				if (player.hasCard(i => get.value(i) > Math.max(6, 9 - player.hp), "he")) {
					return 1;
				}
				return 10;
			},
			result: {
				player: 1,
			},
			nokeep: true,
			skillTagFilter(player, tag, arg) {
				if (tag === "nokeep") {
					return (!arg || (arg && arg.card && get.name(arg.card) === "tao")) && player.isPhaseUsing() && !player.getStat().skill.sbzhiheng && player.hasCard(card => get.name(card) !== "tao", "h");
				}
			},
			threaten: 1.56,
		},
	},
	jdsbtongye: {
		init(player) {
			if (game.shuffleNumber === 0) {
				player.addAdditionalSkill("jdsbtongye", get.info("jdsbtongye").derivation);
				lib.onwash.push(() => {
					player.removeAdditionalSkill("jdsbtongye");
				});
			}
		},
		onremove(player) {
			player.removeAdditionalSkill("jdsbtongye");
		},
		derivation: ["jdsbyingzi", "olguzheng"],
		locked: true,
	},
	jdsbyingzi: {
		audio: "sbyingzi",
		trigger: { player: "phaseDrawBegin2" },
		forced: true,
		getNum(player) {
			return (player.countCards("h") >= 2) + (player.hp >= 2) + (player.countCards("e") >= 1);
		},
		filter(event, player) {
			return !event.numFixed && get.info("jdsbyingzi").getNum(player) > 0;
		},
		async content(event, trigger, player) {
			const num = get.info("jdsbyingzi").getNum(player);
			trigger.num += num;
			player.addTempSkill("jdsbyingzi_limit");
			player.addMark("jdsbyingzi_limit", num, false);
		},
		ai: {
			threaten: 2,
		},
		subSkill: {
			limit: {
				charlotte: true,
				forced: true,
				onremove: true,
				marktext: "英",
				intro: {
					content: "本回合手牌上限+#",
				},
				mod: {
					maxHandcard(player, num) {
						return num + player.countMark("jdsbyingzi_limit");
					},
				},
			},
		},
	},
	jdsbjiuyuan: {
		audio: "sbjiuyuan",
		enable: "phaseUse",
		usable: 1,
		zhuSkill: true,
		filter(event, player) {
			return game.hasPlayer(current => get.info("jdsbjiuyuan").filterTarget(null, player, current));
		},
		filterTarget(card, player, target) {
			return target !== player && target.group === "wu" && target.countGainableCards(player, "e") && player.hasZhuSkill("jdsbjiuyuan", target);
		},
		async content(event, trigger, player) {
			const target = event.targets[0];
			await player.gain(target.getCards("e"), target, "giveAuto", "bySelf");
			await player.recover();
		},
		ai: {
			order: 10,
			result: {
				target(player, target) {
					return get.effect(target, { name: "shunshou_copy2" }, player, target) * target.countGainableCards(player, "e");
				},
			},
		},
	},
};

export const translate = {
	jd_sb_sunquan: "九鼎孙权",
	jd_sb_sunquan_prefix: "九鼎",
	jdsbzhiheng: "制衡",
	jdsbzhiheng_info: "出牌阶段限一次。你可以弃置任意张牌并摸等量的牌，若你以此法弃置的牌包括你装备区的牌，则你多摸一张牌。",
	jdsbtongye: "统业",
	jdsbtongye_info: `锁定技，若牌堆未洗过牌，你视为拥有${get.poptip("jdsbyingzi")}和${get.poptip("olguzheng")}。`,
	jdsbyingzi: "英姿",
	jdsbyingzi_info: "锁定技，摸牌阶段，你多摸X张牌，且令你本回合手牌上限+X（X为以下条件中你满足的项数：手牌数不小于2、体力值不小于2、装备区里的牌数不小于1）。",
	jdsbjiuyuan: "救援",
	jdsbjiuyuan_info: "主公技，出牌阶段限一次，你可以获得一名其他吴势力角色装备区的所有牌，然后你回复1点体力。",
};

export const characterTitle = {
	jd_sb_sunquan: "永开吴祚",
};

export const rank = "bp";

export const rarity = "rare";
