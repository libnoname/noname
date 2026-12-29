import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	taohuang: {
		sex: "male",
		group: "wu",
		hp: 4,
		skills: ["dczhijue", "dcweiwei"],
	},
};

export const skill = {
	//陶璜
	dczhijue: {
		audio: 2,
		mod: {
			globalFrom(from, to, distance) {
				return distance - 2;
			},
		},
		trigger: { source: "damageSource" },
		forced: true,
		filter(event, player) {
			return player.maxHp > player.countCards("h");
		},
		async content(event, trigger, player) {
			if (player.maxHp > player.countCards("h")) {
				await player.drawTo(player.maxHp);
			}
			player.tempBanSkill(event.name);
		},
	},
	dcweiwei: {
		audio: 2,
		trigger: { target: "useCardToTargeted" },
		usable: 1,
		filter(event, player) {
			return event.player !== player;
		},
		check(event, player) {
			return true;
		},
		logTarget: "player",
		async content(event, trigger, player) {
			const target = event.targets[0];
			const targets = [player, target];
			await game.asyncDraw(targets, 2);
			if (!target.countCards("h") || !player.countCards("h")) {
				return;
			}
			const map = await game.chooseAnyOL(targets, get.info(event.name).chooseCard, [targets, player]).forResult();
			let card1;
			let card2;
			for (const target of targets) {
				if (target === player) {
					card1 = map.get(target).cards[0];
				} else {
					card2 = map.get(target).cards[0];
				}
			}
			if (!card1 || !card2) {
				return;
			}
			await player.swapHandcards(target, [card1], [card2]);
			const effect = "dcweiwei_effect";
			const tag = `dcweiwei_${player.playerid}`;
			game.addTempTag(tag, `维卫·${get.translation(player)}`);
			if (target.getCards("h").includes(card1)) {
				target.addGaintag([card1], tag);
			}
			player.addTempSkill(effect);
			player.markAuto(effect, [target]);
			player
				.when({
					global: "useCardAfter",
				})
				.filter(evt => evt === trigger.getParent())
				.step(async (event, trigger, player) => {
					if (!player.getCards("h").includes(card2)) {
						return;
					}
					if (player.hasUseTarget(card2)) {
						await player.chooseUseTarget(card2);
					}
				});
		},
		chooseCard(player, targets, source, eventId) {
			const target = targets[0] === player ? targets[1] : targets[0];
			return player
				.chooseCard("h", true)
				.set("prompt", `维卫：请选择一张要与${get.translation(target)}交换的手牌`)
				.set("ai", card => {
					const { player, target, source, att } = get.event();
					const useValue = target.getUseValue(card);
					if (player === source) {
						if (att > 0) {
							return useValue;
						}
						return 6 - get.value(card);
					}
					if (att > 0) {
						return (8 - get.value(card)) * useValue;
					}
					if (useValue === 0) {
						return 114514;
					}
					return 6 - get.value(card);
				})
				.set("target", target)
				.set("source", source)
				.set("att", get.attitude(player, target))
				.set("id", eventId)
				.set("_global_waiting", true);
		},
		subSkill: {
			effect: {
				charlotte: true,
				onremove(player, skill) {
					for (const target of player.getStorage(skill)) {
						target.removeGaintag(`dcweiwei_${player.playerid}`);
					}
					delete player.storage[skill];
				},
				intro: { content: "本回合结束时，你可以对$中的手牌中仍有你因【维卫】交换给其的牌的角色造成1点伤害" },
				trigger: { global: "phaseEnd" },
				filter(event, player) {
					return player.getStorage("dcweiwei_effect").includes(event.player);
				},
				forced: true,
				popup: false,
				async content(event, trigger, player) {
					for (const target of player.getStorage(event.name).sortBySeat()) {
						if (!target.isIn()) {
							continue;
						}
						if (target.hasCards("h", card => card.hasGaintag(`dcweiwei_${player.playerid}`))) {
							const result = await player
								.chooseBool(`维卫：你可以对${get.translation(target)}造成1点伤害`)
								.set("choice", get.damageEffect(target, player, player) > 0)
								.forResult();
							if (result.bool) {
								await target.damage(player);
							}
						}
					}
					player.removeSkill(event.name);
				},
			},
		},
	},
};

export const translate = {
	taohuang: "陶璜",
	dczhijue: "制绝",
	dczhijue_info: "锁定技，你计算与其他角色的距离-2。当你造成伤害后，若你的手牌数小于体力上限，将手牌摸至体力上限且此技能失效直到回合结束。",
	dcweiwei: "维卫",
	dcweiwei_info: "每回合限一次，你成为其他角色使用牌A的目标后，你可与其各摸两张牌并交换一张手牌。若如此做：1.此牌A结算后，你可以使用其交换给你的牌；2.本回合结束时，若你交换给其的牌在其手牌中，则你可以对其造成1点伤害。",
	"#dcweiwei1": "交州虽远，亦在王土之滨。",
	"#dcweiwei2": "九州六合，缺一不可！",
	"#dczhijue1": "裂土而背德者，定斩不赦。",
	"#dczhijue2": "维军备患，拜受王命，永戍南疆!",
	"#taohuang:die": "不好！城中有伏兵！",
};

export const characterTitle = {
	taohuang: "威惠素著",
};

export const characterIntro = {
	taohuang: "陶璜（生卒年不详），西晋交州刺史。东吴灭亡后归降西晋，镇守交州，为政宽厚，深得民心，长期稳定南疆，为当地重要军政人物。",
};

export const rank = "b";

export const rarity = "rare";
