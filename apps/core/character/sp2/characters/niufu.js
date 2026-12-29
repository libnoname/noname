import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	niufu: {
		sex: "male",
		group: "qun",
		hp: 4,
		maxHp: 7,
		skills: ["dcxiaoxi", "xiongrao"],
	},
};

export const skill = {
	//牛辅
	dcxiaoxi: {
		audio: 2,
		trigger: { player: "phaseUseBegin" },
		forced: true,
		filter(event, player) {
			return player.maxHp > 1;
		},
		async content(event, trigger, player) {
			let index = 0;
			if (player.maxHp > 2) {
				const controlResult = await player
					.chooseControl({
						controls: ["1点", "2点"],
						prompt: "宵袭：减少1或2点体力上限",
						ai: () => {
							if (
								!game.hasPlayer(current => {
									if (!player.inRange(current) || get.attitude(player, current) >= 0) {
										return false;
									}
									if (get.effect(current, { name: "shunshou_copy2" }, player, player) > 0 && current.countCards("h") + current.countCards("e", card => get.value(card, current) > 0) > 1) {
										return true;
									}
									if (get.effect(current, { name: "sha" }, player, player) > 0 && current.countCards("hs", "shan") + current.hp > 1) {
										return true;
									}
								})
							) {
								return 0;
							}
							return 1;
						},
					})
					.forResult();
				index = controlResult.index;
			}
			const num = 1 + index;
			await player.loseMaxHp(num);
			if (!game.hasPlayer(current => player.inRange(current))) {
				return;
			}
			const targetResult = await player
				.chooseTarget({
					prompt: "请选择【宵袭】的目标",
					prompt2: `然后你选择一项：⒈获得该角色的${get.cnNumber(num)}张牌。⒉视为对其使用${get.cnNumber(num)}张【杀】。`,
					filterTarget: (_card, player, target) => player.inRange(target),
					forced: true,
					ai: target => {
						if (get.attitude(player, target) >= 0) {
							return 0;
						}
						let gainEffect = get.effect(target, { name: "shunshou_copy2" }, player, player);
						if (gainEffect > 0 && target.countCards("h") + target.countCards("e", card => get.value(card, target) > 0) > 1) {
							gainEffect *= 1.6;
						}
						let damageEffect = player.canUse("sha", target) ? get.effect(target, { name: "sha" }, player, player) : 0;
						if (damageEffect > 0 && target.countCards("hs", "shan") + target.hp > 1) {
							damageEffect *= 2;
						}
						return Math.max(gainEffect, damageEffect);
					},
				})
				.forResult();
			const target = targetResult.targets[0];
			player.line(target, "green");
			const canGain = target.countGainableCards(player, "he") > 0;
			const canUseSha = player.canUse("sha", target);
			if (!canGain && !canUseSha) {
				return;
			}
			let choiceIndex = canGain ? 0 : 1;
			if (canGain && canUseSha) {
				const targetName = get.translation(target);
				const countText = get.cnNumber(num);
				const choiceResult = await player
					.chooseControl({
						choiceList: [`获得${targetName}的${countText}张牌`, `视为对${targetName}使用${countText}张【杀】`],
						ai: () => {
							let gainEffect = get.effect(target, { name: "shunshou_copy2" }, player, player);
							if (gainEffect > 0 && target.countCards("h") + target.countCards("e", card => get.value(card, target) > 0) > 1) {
								gainEffect *= 1.6;
							}
							let damageEffect = player.canUse("sha", target) ? get.effect(target, { name: "sha" }, player, player) : 0;
							if (damageEffect > 0 && target.countCards("hs", "shan") + target.hp > 1) {
								damageEffect *= 2;
							}
							return gainEffect > damageEffect ? 0 : 1;
						},
					})
					.forResult();
				choiceIndex = choiceResult.index;
			}
			if (choiceIndex === 0) {
				await player.gainPlayerCard({
					target,
					forced: true,
					selectButton: num,
					position: "he",
				});
				return;
			}
			for (let i = 0; i < num; i++) {
				if (!player.canUse("sha", target, false)) {
					break;
				}
				await player.useCard({
					card: { name: "sha", isCard: true },
					targets: [target],
					addCount: false,
				});
			}
		},
		ai: {
			neg: true,
		},
	},
	xiongrao: {
		audio: 2,
		trigger: { player: "phaseZhunbeiBegin" },
		limited: true,
		skillAnimation: true,
		animationColor: "soil",
		prompt(event, player) {
			return `是否发动【熊扰】？（可摸${get.cnNumber(Math.max(0, 7 - player.maxHp))}张牌）`;
		},
		logTarget: (event, player) => game.filterPlayer(current => current !== player),
		check(event, player) {
			return player.maxHp <= 3;
		},
		async content(event, trigger, player) {
			player.awakenSkill(event.name);
			game.countPlayer(current => {
				if (current !== player) {
					current.addTempSkill("xiongrao_blocker");
				}
			});
			const num = 7 - player.maxHp;
			if (num > 0) {
				await player.gainMaxHp(num);
				await player.draw(num);
			}
		},
		subSkill: {
			blocker: {
				init(player, skill) {
					player.addSkillBlocker(skill);
				},
				onremove(player, skill) {
					player.removeSkillBlocker(skill);
				},
				charlotte: true,
				locked: true,
				skillBlocker(skill, player) {
					const info = get.info(skill);
					return info && !info.charlotte && !info.persevereSkill && !get.is.locked(skill) && !info.limited && !info.juexingji;
				},
				mark: true,
				marktext: "扰",
				intro: {
					content(list, player, skill) {
						const storage = player.getSkills(null, false, false).filter(i => lib.skill.xiongrao_blocker.skillBlocker(i, player));
						if (storage.length) {
							return `失效技能：${get.translation(storage)}`;
						}
						return "无失效技能";
					},
				},
			},
		},
	},
};

export const translate = {
	niufu: "牛辅",
	dcxiaoxi: "宵袭",
	dcxiaoxi_info: "锁定技，出牌阶段开始时，你声明X并减X点体力上限（X∈[1,2]）。然后你选择一名攻击范围内的其他角色并选择一项：⒈获得该角色的X张牌。⒉视为对其使用X张【杀】。",
	xiongrao: "熊扰",
	xiongrao_info: "限定技，准备阶段开始时，你可以选择所有其他角色。这些角色本回合内所有不为锁定技、限定技、觉醒技的普通技能失效。然后你将体力上限增加至7点并摸X张牌（X为你以此法增加的体力上限数）。",
	"#dcxiaoxi1": "夜深枭啼，亡命夺袭！",
	"#dcxiaoxi2": "以夜为幕，纵兵逞凶！",
	"#xiongrao1": "势如熊罴，威震四海！",
	"#xiongrao2": "啸聚熊虎，兔走狐惊！",
	"#niufu:die": "胡儿安敢杀我！",
};

export const characterTitle = {
	niufu: "魔郎",
};

export const characterIntro = {
	niufu: "牛辅，东汉末年武将，东汉相国董卓的女婿。曾任中郎将，征讨白波军，不能取胜。董卓被杀时，牛辅别屯于陕地。吕布派李肃前去征讨牛辅，被牛辅击败。后来，牛辅营中有士兵半夜背叛出逃，造成内乱，牛辅以为整营皆叛，于是带着金银珠宝，独与亲信胡赤儿等五六人逾城北渡河。赤儿等人以绳索系在牛辅腰间将其从城头放下，但赤儿等因为谋财而在离地面数丈高的地方就松开了绳子使得牛辅重重摔在地上腰部受伤，而后赤儿与诸胡人将牛辅斩首，将其首级送去长安。",
};

export const rank = "bp";

export const rarity = "epic";
