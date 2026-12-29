import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	jd_sb_huangyueying: {
		sex: "female",
		group: "shu",
		hp: 3,
		skills: ["jdjizhi", "jdqicai"],
		dieAudios: ["sb_huangyueying"],
	},
};

export const skill = {
	//九鼎-黄月英
	jdjizhi: {
		audio: "sbjizhi",
		trigger: { player: "useCard" },
		filter(event, player) {
			return get.type(event.card) === "trick";
		},
		forced: true,
		async content(event, trigger, player) {
			await player.draw("nodelay");
			player.addTempSkill("jdjizhi_mark");
			player.addMark("jdjizhi_mark", 1, false);
		},
		subSkill: {
			mark: {
				charlotte: true,
				onremove: true,
				intro: { content: "本回合手牌上限+#" },
				mod: {
					maxHandcard(player, num) {
						return num + player.countMark("jdjizhi_mark");
					},
				},
			},
		},
	},
	jdqicai: {
		audio: "sbqicai",
		enable: "phaseUse",
		filter(event, player) {
			return player.countCards("he", { type: "equip" });
		},
		filterCard(card) {
			return !ui.selected.cards.length && get.type(card) === "equip";
		},
		selectCard: [1, 2],
		filterTarget: lib.filter.notMe,
		position: "he",
		check(card) {
			return 8 - get.value(card);
		},
		complexCard: true,
		complexSelect: true,
		lose: false,
		discard: false,
		delay: false,
		usable: 1,
		get prompt() {
			return lib.translate.jdqicai_info.slice("①你使用锦囊牌无距离限制。②".length);
		},
		async content(event, trigger, player) {
			const target = event.target;
			const str = get.translation(player);
			await player.showCards(event.cards, `${get.translation(player)}发动了【奇才】`);
			await player.give(event.cards, target);
			const result = await target
				.chooseCard(2, "he", card => get.type(card) !== "equip", `奇才：交给${str}两张非装备牌，或令${str}获得两张普通锦囊牌`)
				.set("ai", card => {
					if (get.event().att >= 0) {
						return -1;
					}
					return 7 - get.value(card);
				})
				.set("att", get.attitude(target, player))
				.forResult();
			if (!result.bool) {
				const gains = [];
				while (gains.length < 2) {
					const card = get.cardPile(i => get.type(i) === "trick" && !gains.includes(i), false, "random");
					if (card) {
						gains.push(card);
					} else {
						break;
					}
				}
				if (gains.length) {
					await player.gain(gains, "gain2");
				} else {
					player.chat("无牌可得？！");
					game.log("但是牌堆和弃牌堆都没有普通锦囊牌了！");
				}
			} else {
				await target.showCards(result.cards);
				await target.give(result.cards, player);
			}
		},
		ai: {
			order: 7,
			result: {
				target(player, target) {
					const att = get.attitude(player, target);
					return get.sgn(att) * (2 + get.sgn(att));
				},
			},
		},
		mod: {
			targetInRange(card) {
				if (get.type2(card) === "trick") {
					return true;
				}
			},
		},
		locked: false,
	},
};

export const translate = {
	jd_sb_huangyueying: "九鼎黄月英",
	jd_sb_huangyueying_prefix: "九鼎",
	jdjizhi: "集智",
	jdjizhi_info: "锁定技，当你使用一张普通锦囊牌时，你摸一张牌，且你本回合手牌上限+1。",
	jdqicai: "奇才",
	jdqicai_info: "①你使用锦囊牌无距离限制。②出牌阶段限一次，你可以展示一张装备牌并交给一名其他角色，然后其选择一项：1.展示并交给你两张非装备牌；2.你从牌堆或弃牌堆随机获得两张普通锦囊牌。",
};

export const characterTitle = {
	jd_sb_huangyueying: "青云鸢飞",
};

export const rank = "bp";

export const rarity = "epic";
