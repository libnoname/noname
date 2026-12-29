import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	caoanmin: {
		sex: "male",
		group: "wei",
		hp: 4,
		skills: ["xianwei"],
	},
};

export const skill = {
	xianwei: {
		audio: 2,
		trigger: { player: "phaseZhunbeiBegin" },
		forced: true,
		filter(event, player) {
			return player.hasEnabledSlot();
		},
		async content(event, trigger, player) {
			const disableResult = await player
				.chooseToDisable({
					ai: (event, player, list) => {
						const getVal = num => {
							const card = player.getEquip(num);
							if (card) {
								const val = get.value(card);
								if (val > 0) {
									return 0;
								}
								return 5 - val;
							}
							switch (num) {
								case "equip3":
									return 4.5;
								case "equip4":
									return 4.4;
								case "equip5":
									return 4.3;
								case "equip2":
									return (3 - player.hp) * 1.5;
								case "equip1": {
									if (game.hasPlayer(current => (get.realAttitude || get.attitude)(player, current) < 0 && get.distance(player, current) > 1)) {
										return 0;
									}
									return 3.2;
								}
							}
						};
						list.sort((a, b) => getVal(b) - getVal(a));
						return list[0];
					},
				})
				.forResult();
			const cardType = disableResult.control;
			const num = player.countDisabledSlot();
			if (num < 5) {
				await player.draw(5 - num);
			}
			if (!game.hasPlayer(current => current !== player)) {
				return;
			}
			const targetResult = await player
				.chooseTarget({
					filterTarget: lib.filter.notMe,
					forced: true,
					prompt: `令一名其他角色从牌堆中使用一张${get.translation(cardType)}牌`,
					ai: target => {
						const card = get.cardPile2(card => get.subtype(card) === cardType && target.canUse(card, target));
						if (!card) {
							return 0;
						}
						return get.effect(target, card, target, player);
					},
				})
				.forResult();
			if (!targetResult.bool) {
				return;
			}
			const target = targetResult.targets[0];
			player.line(target, "green");
			const card = get.cardPile2(card => get.subtype(card) === cardType && target.canUse(card, target));
			if (card) {
				await target.chooseUseTarget({ card, nopopup: true, forced: true });
			} else {
				await target.draw();
			}
		},
		group: "xianwei_all",
		subSkill: {
			all: {
				audio: "xianwei",
				trigger: { player: "disableEquipAfter" },
				forced: true,
				filter(event, player) {
					return !player.hasEnabledSlot();
				},
				async content(event, trigger, player) {
					await player.gainMaxHp(2);
					player.addSkill("xianwei_effect");
				},
			},
			effect: {
				charlotte: true,
				mark: true,
				intro: { content: "和其他角色视为在彼此的攻击范围内" },
				mod: {
					inRange: () => true,
					inRangeOf: () => true,
				},
			},
		},
	},
};

export const translate = {
	caoanmin: "曹安民",
	xianwei: "险卫",
	xianwei_info: "锁定技，准备阶段，你废除一个装备栏并摸X张牌（X为你未废除的装备栏数），然后你令一名其他角色对其自己使用一张牌堆中的一张与此装备栏副类别相同的装备牌（没有可使用的牌则改为摸一张牌）。当你废除所有装备栏后，你加2点体力上限，然后你与所有其他角色视为在彼此的攻击范围内。",
	"#xianwei1": "曹家儿郎，何惧一死！",
	"#xianwei2": "此役当战，有死无生！",
	"#caoanmin:die": "伯父快走！",
};

export const characterTitle = {
	caoanmin: "履薄临深",
};

export const characterIntro = {
	caoanmin: "曹安民（？-197年），沛国谯县（今安徽亳州）人，字安民。东汉时期人物，曹德之子，曹操之侄，曹昂的堂兄弟，曹丕的堂兄，死于宛城之战。按曹丕《典论》记载的“亡兄孝廉子脩、从兄安民遇害。”等情况来看，安民应该是曹操侄子错不了，曹丕是他们属于兄弟关系肯定不会弄错。另外从典论的记载来看安民是和子脩并提的，子脩是曹昂的字，安民则肯定也是字不是名，至于三国志中记载则应取自曹丕之《典论》但陈寿又不知曹安民其名，故写为“长子昂、弟子安民”。",
};

export const rank = "b";

export const rarity = "rare";
