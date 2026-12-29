import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	dc_sb_luotong: {
		sex: "male",
		group: "wu",
		hp: 3,
		skills: ["dcsbjuce", "dcsbkangming"],
	},
};

export const skill = {
	dcsbjuce: {
		audio: 2,
		trigger: {
			player: "useCardToPlayer",
		},
		filter(event, player) {
			if (!event.isFirstTarget || !["basic", "trick"].includes(get.type(event.card)) || _status.currentPhase !== player) {
				return false;
			}
			if (
				player
					.getHistory("useCard", evt => {
						if (!evt?.targets?.length) {
							return false;
						}
						return ["basic", "trick"].includes(get.type(evt.card));
					})
					.indexOf(event.getParent()) !== 0
			) {
				return false;
			}
			return game.hasPlayer(current => lib.filter.targetEnabled2(event.card, player, current) && !event.targets.includes(current));
		},
		async cost(event, trigger, player) {
			event.result = await player
				.chooseTarget(get.prompt(event.skill), `是否为${get.translation(trigger.card)}额外指定一名目标？该角色下回合使用基本或普通锦囊牌须额外指定你为目标`, (card, player, target) => {
					const trigger = get.event().getTrigger();
					if (trigger.targets.includes(target)) {
						return false;
					}
					return lib.filter.targetEnabled2(trigger.card, player, target);
				})
				.set("ai", target => {
					const card = get.event().card;
					const player = get.player();
					return get.effect(target, card, player, player);
				})
				.set("targets", trigger.targets)
				.set("card", trigger.card)
				.forResult();
		},
		async content(event, trigger, player) {
			const [target] = event.targets;
			game.log(target, "成为了", trigger.card, "的额外目标");
			trigger.getParent().targets.push(target);
			target.markAuto(`${event.name}_effect`, [player]);
			target.addTempSkill(`${event.name}_effect`, { player: "phaseEnd" });
		},
		subSkill: {
			effect: {
				mark: true,
				onremove: true,
				marktext: "举",
				intro: {
					content: "下回合使用的首张基本牌或普通锦囊牌额外指定$为目标",
				},
				trigger: {
					player: "useCard",
				},
				charlotte: true,
				forced: true,
				filter(event, player) {
					if (!["basic", "trick"].includes(get.type(event.card)) || _status.currentPhase !== player) {
						return false;
					}
					return get.info("dcsbjuce_effect")?.logTarget(event, player)?.length;
				},
				logTarget(event, player) {
					return player.getStorage("dcsbjuce_effect").filter(target => {
						return target?.isIn();
					});
				},
				async content(event, trigger, player) {
					player.removeSkill(event.name);
					const targets = event.targets.filter(target => {
						if (!target?.isIn() || trigger.targets.includes(target)) {
							return false;
						}
						return lib.filter.targetEnabled2(trigger.card, player, target);
					});
					trigger.targets.addArray(targets);
					game.log(targets, "成为了", trigger.card, "的额外目标");
				},
			},
		},
	},
	dcsbkangming: {
		audio: 2,
		trigger: {
			global: "useCardAfter",
		},
		filter(event, player) {
			return event.targets?.includes(player);
		},
		forced: true,
		locked: false,
		async content(event, trigger, player) {
			await player.draw();
			const triggerName = player === _status.currentPhase ? "回合结束" : "下个回合开始";
			const prompt = `展示一张【杀】或普通锦囊牌，视为对${get.translation(trigger.player)}使用之，或点取消摸三张牌且本技能失效直到你的${triggerName}`;
			const shown = game
				.getGlobalHistory("everything", evt => {
					return evt.name === "showCards" && evt.cards?.length > 0;
				})
				.map(evt => evt.cards)
				.flat();
			const viewAs = card => get.autoViewAs({ name: get.name(card), nature: get.nature(card), suit: get.suit(card), number: get.number(card), isCard: true });
			const canUse = player.getCards("h", card => {
				if (shown.includes(card) || (get.name(card) !== "sha" && get.type(card) !== "trick")) {
					return false;
				}
				const vcard = viewAs(card);
				return player.canUse(vcard, trigger.player, false);
			});
			const result =
				canUse.length > 0
					? await player
							.chooseCard(get.translation(event.name), prompt, "h", card => {
								return get.event().canUse.includes(card);
							})
							.set("canUse", canUse)
							.set("target", trigger.player)
							.set("ai", card => {
								const vcard = new lib.element.VCard({ name: card.name, nature: card.nature, isCard: true });
								const { player, target } = get.event();
								return get.effect(target, vcard, player, player);
							})
							.forResult()
					: {
							bool: false,
						};
			if (result?.bool && result.cards?.length) {
				const cards = result.cards;
				await player.showCards(cards, `${get.translation(player)}发动了【抗明】`);
				const vcard = viewAs(cards[0]);
				if (player.canUse(vcard, trigger.player, false)) {
					await player.useCard(vcard, trigger.player, false);
				}
			} else {
				await player.draw(3);
				const expire = player === _status.currentPhase ? "phaseEnd" : "phaseBegin";
				player.tempBanSkill("dcsbkangming", { player: expire });
			}
		},
	},
};

export const translate = {
	dc_sb_luotong: "新杀谋骆统",
	dc_sb_luotong_prefix: "新杀谋",
	dcsbjuce: "举策",
	dcsbjuce_info: "你于回合内首次使用基本或普通锦囊牌指定目标时，可额外选择一个目标。若如此做，该角色下回合使用的首张基本或普通锦囊牌须额外指定你为目标。",
	dcsbkangming: "抗明",
	dcsbkangming_info: "以你为目标的牌结算结束后，你摸一张牌并选择一项：1.展示一张本回合未展示过的【杀】或普通锦囊牌，视为对使用者使用之；2.再摸三张牌且此技能失效至你的回合开始（若此时在你的回合内，改为失效至你的回合结束）。",
	"#dcsbjuce1": "敌势凶猛，然分兵袭扰可破之。",
	"#dcsbjuce2": "均兵而战，曹军必乱。",
	"#dcsbkangming1": "备者，失翼之虎，丕者，怀匕之狼。",
	"#dcsbkangming2": "三足即可久立，何故二虎相争? ",
	"#dc_sb_luotong:die": "此身当为柱石，奈何徒膏野革。",
};

export const characterTitle = {
	dc_sb_luotong: "知寒始北",
};

export const rank = "b";

export const rarity = "rare";
