import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	sp_xujing: {
		sex: "male",
		group: "shu",
		hp: 3,
		skills: ["boming", "ejian"],
	},
};

export const skill = {
	boming: {
		audio: 2,
		enable: "phaseUse",
		usable: 2,
		filter(event, player) {
			return player.countCards("he") > 0;
		},
		filterCard: true,
		position: "he",
		filterTarget: lib.filter.notMe,
		discard: false,
		lose: false,
		delay: false,
		async content(event, trigger, player) {
			const cards = event.cards;
			const target = event.target;
			await player.give(cards, target);
		},
		check(card) {
			return 5 - get.value(card);
		},
		ai: {
			order: 10,
			result: {
				target(player, target) {
					if (!ui.selected.cards.length) {
						return 0;
					}
					let card = ui.selected.cards[0];
					if (player.hasSkill("ejian") && !player.getStorage("ejian").includes(target)) {
						let dam = get.damageEffect(target, player, target);
						if (dam > 0) {
							return dam;
						}
						let type = get.type(card, null, target);
						let ts = target.getCards("he", card => get.type(card) === type);
						if (ts.length) {
							let val = get.value(ts, target);
							if (val > get.value(card)) {
								return -Math.max(1, val);
							}
							return 0;
						}
					}
					return get.value(card, target) / 1.5;
				},
			},
		},
		group: "boming_draw",
		subSkill: {
			draw: {
				audio: "boming",
				trigger: { player: "phaseJieshuBegin" },
				forced: true,
				locked: false,
				filter(event, player) {
					return player.getHistory("lose", evt => evt.getParent(2).name === "boming").length > 1;
				},
				async content(event, trigger, player) {
					await player.draw();
				},
			},
		},
	},
	ejian: {
		audio: 2,
		trigger: { global: "gainAfter" },
		forced: true,
		filter(event, player) {
			const evt = event.getParent();
			const target = event.player;
			if (evt.name !== "boming" || evt.player !== player || player.getStorage("ejian").includes(target) || !target.isIn()) {
				return false;
			}
			const he = target.getCards("he");
			const card = event.cards[0];
			if (!he.includes(card)) {
				return false;
			}
			const type = get.type2(card);
			for (const current of he) {
				if (current !== card && get.type2(current) === type) {
					return true;
				}
			}
			return false;
		},
		logTarget: "player",
		async content(event, trigger, player) {
			const cardType = get.type2(trigger.cards[0]);
			const target = trigger.player;
			player.markAuto("ejian", [target]);
			const result = await target
				.chooseControl({
					choiceList: ["受到1点伤害", `展示手牌并弃置所有${get.translation(cardType)}牌`],
					ai(evt, current) {
						if (get.damageEffect(current, evt.player, current) >= 0) {
							return 0;
						}
						const type = get.event().cardType;
						const cards = current.getCards("he", card => get.type2(card) === type);
						if (cards.length === 1) {
							return 1;
						}
						if (cards.length >= 2) {
							for (const card of cards) {
								if (get.tag(card, "save")) {
									return 0;
								}
							}
						}
						if (current.hp === 1) {
							return 1;
						}
						for (const card of cards) {
							if (get.value(card) >= 8) {
								return 0;
							}
						}
						if (cards.length > 2 && current.hp > 2) {
							return 0;
						}
						if (cards.length > 3) {
							return 0;
						}
						return 1;
					},
				})
				.set("cardType", cardType)
				.forResult();
			if (result.index !== 1) {
				await target.damage();
				return;
			}
			if (target.hasCards("h")) {
				await target.showHandcards();
			}
			await target.discard({
				cards: target.getCards("he", card => get.type2(card) === cardType),
			});
		},
		ai: { combo: "boming", halfneg: true },
		onremove: true,
		intro: { content: "已对$发动过此技能" },
	},
};

export const translate = {
	sp_xujing_prefix: "手杀",
	sp_xujing: "手杀许靖",
	boming: "博名",
	boming_info: "出牌阶段限两次，你可以将一张牌交给一名其他角色。结束阶段，若你本回合以此法失去了至少两张牌，则你摸一张牌。",
	ejian: "恶荐",
	ejian_info: `锁定技，每名角色限一次。当有其他角色因${get.poptip("boming")}而得到了你的牌后，若其拥有与此牌类型相同的其他牌，则你令其选择一项：①受到1点伤害。②展示所有手牌，并弃置所有与此牌类别相同的牌。`,
	"#boming1": "先载附从，吾后行即可。",
	"#boming2": "诸位速速上船，靖随后便至。",
	"#ejian1": "为政者当沙汰秽浊，显拔幽滞，以顺民心。",
	"#ejian2": "此所谓寡助之至，天下叛之矣。",
	"#sp_xujing:die": "吾……必秉德无怠，以称帝心……",
};

export const characterTitle = {
	sp_xujing: "篡贤取良",
};

export const rank = "c";

export const rarity = "junk";
