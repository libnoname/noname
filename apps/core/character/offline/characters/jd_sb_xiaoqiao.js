import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	jd_sb_xiaoqiao: {
		sex: "female",
		group: "wu",
		hp: 3,
		skills: ["jdsbtianxiang", "jdsbhongyan"],
		dieAudios: ["sb_xiaoqiao"],
		names: "桥|null",
	},
};

export const skill = {
	//九鼎-小乔
	jdsbtianxiang: {
		audio: "sbtianxiang",
		trigger: {
			player: "damageBegin4",
		},
		filter(event, player) {
			return player.countCards("h") > 1 && event.num > 0;
		},
		async cost(event, trigger, player) {
			event.result = await player
				.chooseCardTarget({
					filterCard: true,
					selectCard: 2,
					filterTarget: lib.filter.notMe,
					position: "h",
					ai1(card) {
						return 10 - get.value(card);
					},
					ai2(target) {
						const att = get.attitude(_status.event.player, target);
						const trigger = _status.event.getTrigger();
						let da = 0;
						if (_status.event.player.hp === 1) {
							da = 10;
						}
						const eff = get.damageEffect(target, trigger.source, target);
						if (att === 0) {
							return 0.1 + da;
						}
						if (eff >= 0 && att > 0) {
							return att + da;
						}
						if (att > 0 && target.hp > 1) {
							if (target.maxHp - target.hp >= 3) {
								return att * 1.1 + da;
							}
							if (target.maxHp - target.hp >= 2) {
								return att * 0.9 + da;
							}
						}
						return -att + da;
					},
					prompt: get.prompt(event.skill),
					prompt2: lib.translate[`${event.skill}_info`],
				})
				.forResult();
		},
		async content(event, trigger, player) {
			const cards = event.cards;
			const target = event.targets[0];
			await player.showCards(cards);
			const { links } = await target
				.chooseButton(["天香：获得其中一张牌", cards], true)
				.set("ai", button => {
					const player = get.player();
					const card = button.link;
					return get.value(card);
				})
				.forResult();
			if (!links || !links.length) {
				return;
			}
			const suit = get.suit(links[0], player);
			await target.gain(links, "gain2");
			if (suit === "heart") {
				trigger.cancel();
				await target
					.damage(trigger.source || "nosource", trigger.nature, trigger.num)
					.set("card", trigger.card)
					.set("cards", trigger.cards);
			} else {
				target.addTempSkill(`${event.name}_effect`);
				target.markAuto(`${event.name}_effect`, [get.type2(links[0])]);
			}
		},
		subSkill: {
			effect: {
				charlotte: true,
				onremove: true,
				mark: true,
				intro: {
					content: storage => `本回合不能使用${get.translation(storage)}牌`,
				},
				mod: {
					cardEnabled(card, player) {
						const hs = player.getCards("h");
						const cards = [card];
						if (Array.isArray(card.cards)) {
							cards.addArray(card.cards);
						}
						if (cards.containsSome(...hs) && player.getStorage("jdsbtianxiang_effect").includes(get.type2(card))) {
							return false;
						}
					},
					cardSavable(card, player) {
						const hs = player.getCards("h");
						const cards = [card];
						if (Array.isArray(card.cards)) {
							cards.addArray(card.cards);
						}
						if (cards.containsSome(...hs) && player.getStorage("jdsbtianxiang_effect").includes(get.type2(card))) {
							return false;
						}
					},
				},
			},
		},
	},
	jdsbhongyan: {
		audio: "xinhongyan",
		mod: {
			suit(card, suit) {
				if (suit === "spade") {
					return "heart";
				}
			},
		},
		trigger: {
			player: "loseAfter",
			global: ["equipAfter", "addJudgeAfter", "gainAfter", "loseAsyncAfter", "addToExpansionAfter"],
		},
		forced: true,
		filter(event, player) {
			if (player.hasHistory("gain", evt => evt.getParent().name === "draw" && evt.getParent(2).name === "jdsbhongyan")) {
				return false;
			}
			const evt = event.getl(player);
			return evt.cards2.some(i => get.suit(i, player) === "heart");
		},
		async content(event, trigger, player) {
			if (!trigger.visible) {
				const cards = trigger.getl(player).hs.filter(i => get.suit(i, player) === "heart");
				if (cards.length > 0) {
					await player.showCards(cards, `${get.translation(player)}发动了【红颜】`);
				}
			}
			await player.draw();
		},
	},
};

export const translate = {
	jd_sb_xiaoqiao: "九鼎小乔",
	jd_sb_xiaoqiao_prefix: "九鼎",
	jdsbtianxiang: "天香",
	jdsbtianxiang_info: "当你受到伤害时，你可以展示两张手牌，令一名其他角色选择并获得其中一张，若其以此法获得♥牌，你将此伤害转移给其；否则其本回合不能使用同类型的手牌。",
	jdsbhongyan: "红颜",
	jdsbhongyan_info: "锁定技。①你的♠牌和♠判定牌的花色视为♥。②当你失去牌后，若你本回合未以此法获得过牌，你展示这些牌中背面向上移动的牌，若这些牌中有花色为♥的牌，你摸一张牌。",
};

export const characterTitle = {
	jd_sb_xiaoqiao: "战场绝版",
};

export const rank = "bp";

export const rarity = "rare";
