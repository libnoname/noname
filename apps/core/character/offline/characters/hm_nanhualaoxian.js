import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	hm_nanhualaoxian: {
		sex: "male",
		group: "qun",
		hp: 3,
		skills: ["hm_yufeng", "hm_tianshu"],
		names: "庄|周",
	},
};

export const skill = {
	//南华老仙
	hm_tianshu: {
		audio: "tianshu",
		trigger: { player: "phaseUseBegin" },
		filter(event, player) {
			return player.countCards("he") && !game.hasPlayer(current => current.countCards("ej", "taipingyaoshu"));
		},
		async cost(event, trigger, player) {
			const next = player.chooseCardTarget({
				prompt: get.prompt2(event.skill),
				filterCard: true,
				filterTarget(card, player, target) {
					return target.canEquip("taipingyaoshu");
				},
				position: "he",
				ai1(card) {
					return 5 - get.value(card);
				},
				ai2(target) {
					const player = _status.event.player;
					if (get.attitude(player, target) > 0 && !target.hasEmptySlot(2)) {
						return 0;
					}
					return get.attitude(player, target);
				},
			});
			const result = await next.forResult();
			event.result = result;
		},
		async content(event, trigger, player) {
			const target = event.targets[0];
			let card;
			player.discard(event.cards);
			if (!lib.inpile.includes("taipingyaoshu")) {
				lib.inpile.push("taipingyaoshu");
				card = game.createCard2("taipingyaoshu", "heart", 3);
			} else {
				card = get.cardPile(card => card.name === "taipingyaoshu");
			}
			if (card) {
				target.equip(card);
			}
		},
	},
	hm_yufeng: {
		usable: 1,
		enable: "phaseUse",
		async content(event, trigger, player) {
			const next = player.judge(card => {
				if (["diamond", "club"].includes(get.suit(card))) {
					return 2;
				}
				return 0;
			});
			const { suit } = await next.forResult();
			switch (suit) {
				case "spade":
					{
						if (!game.hasPlayer(current => player !== current)) {
							return;
						}
						const result = await player
							.chooseTarget("【御风】：令一名其他角色跳过其下个回合的出牌阶段和弃牌阶段", lib.filter.notMe, true)
							.set("ai", target => {
								const player = get.player();
								const att = get.attitude(player, target);
								return att * lib.skill.yijin.getValue(player, "yijin_jinmi", target);
							})
							.forResult();
						if (result?.bool && result?.targets?.length) {
							const {
								targets: [target],
							} = result;
							target.skip("phaseUse");
							target.skip("phaseDiscard");
							target.addTempSkill(`${event.name}_skipUse`, { player: ["phaseUseSkipped", "phaseDiscardSkipped"] });
							game.log(target, "跳过其下个回合的出牌阶段和弃牌阶段");
						}
					}
					break;
				case "heart":
					{
						if (!game.hasPlayer(current => player !== current)) {
							return;
						}
						const result = await player
							.chooseTarget("【御风】：令一名其他角色跳过其下个回合的摸牌阶段", lib.filter.notMe, true)
							.set("ai", target => {
								const player = get.player();
								const att = get.attitude(player, target);
								return att * lib.skill.yijin.getValue(player, "yijin_yongbi", target);
							})
							.forResult();
						if (result?.bool && result?.targets?.length) {
							const {
								targets: [target],
							} = result;
							target.skip("phaseDraw");
							target.addTempSkill(`${event.name}_skipDraw`, { player: "phaseDrawSkipped" });
							game.log(target, "跳过其下个回合的摸牌阶段");
						}
					}
					break;
				case "diamond":
				case "club":
					await player.draw();
					if (!player.getStat().skill.hm_yufeng) {
						return;
					}
					delete player.getStat().skill.hm_yufeng;
					game.log(player, "重置了", "#g【御风】");
					break;
			}
		},
		ai: {
			order: 13,
			result: { player: 1 },
			threaten: 1.5,
		},
		subSkill: {
			skipDraw: {
				charlotte: true,
				mark: true,
				intro: { content: "跳过下回合的摸牌阶段" },
			},
			skipUse: {
				charlotte: true,
				mark: true,
				intro: { content: "跳过下回合的出牌和弃牌阶段" },
			},
		},
	},
};

export const translate = {
	hm_nanhualaoxian: "汉末南华老仙",
	hm_nanhualaoxian_prefix: "汉末",
	hm_tianshu: "天书",
	hm_tianshu_info: "出牌阶段开始时，若场上没有太平要术，你可以弃置一张牌，然后将太平要术置入一名角色的装备区。",
	hm_yufeng: "御风",
	hm_yufeng_info: `出牌阶段限一次，你可以进行判定，若结果为：黑桃，你令一名其他角色跳过其下个回合的出牌阶段和弃牌阶段；红桃，你令一名其他角色跳过其下个回合的摸牌阶段；梅花或方块，你摸一张牌并重置此技能发动次数。`,
};

export const characterTitle = {
	hm_nanhualaoxian: "冠绝天下",
};

export const rank = "c";

export const rarity = "junk";
