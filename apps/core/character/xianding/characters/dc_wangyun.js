import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	dc_wangyun: {
		sex: "male",
		group: "qun",
		hp: 4,
		skills: ["dclianji", "dcmoucheng"],
		dieAudios: ["wangyun"],
		clans: ["太原王氏"],
	},
};

export const skill = {
	//十周年王允
	dclianji: {
		enable: "phaseUse",
		audio: "wylianji",
		usable: 1,
		check(card) {
			return 5 - get.value(card);
		},
		filterTarget(card, player, target) {
			return target !== player;
		},
		filterCard: true,
		async content(event, trigger, player) {
			const target = event.targets[0];
			let card = get.cardPile2(card => get.subtype(card) === "equip1" && target.hasUseTarget(card), "random");
			if (card) {
				if (card.name === "qinggang" && !lib.inpile.includes("qibaodao")) {
					card.remove();
					card = game.createCard("qibaodao", card.suit, card.number);
				}
				await target.chooseUseTarget({
					card,
					forced: true,
					nopopup: true,
					throw: false,
				});
			} else {
				player.chat("没有装备牌了吗");
				game.log("但是牌堆里已经没有装备牌了！");
			}
			game.updateRoundNumber();
			const result = await target
				.chooseToUse({
					prompt: `${get.translation(player)}对你发动了【连计】`,
					filterCard: { name: "sha" },
					targetRequired: true,
					complexSelect: true,
					filterTarget: (card, current, target) => target !== player && lib.filter.filterTarget(card, current, target),
					addCount: false,
					source: player,
					prompt2: `对除${get.translation(player)}外的一名角色使用一张【杀】，并将装备区内的武器牌交给其中一名目标角色；或点击“取消”，令${get.translation(player)}视为对你使用一张【杀】，并获得你装备区内的武器牌`,
				})
				.forResult();
			const weaponCards = target.getEquips(1);
			if (result.bool) {
				player.addSkill("dclianji_1");
				const cardTargets = result.targets.filter(target => target.isIn());
				if (!weaponCards.length || !cardTargets.length) {
					return;
				}
				const giveResult = await target
					.chooseTarget({
						prompt: `将${get.translation(weaponCards)}交给一名目标角色`,
						forced: true,
						filterTarget: (_card, _player, candidate) => cardTargets.includes(candidate),
						ai: candidate => (candidate.hasSkillTag("nogain") ? 0 : get.attitude(target, candidate)) * Math.max(0.1, candidate.getUseValue(weaponCards[0])),
					})
					.forResult();
				await target.give(weaponCards, giveResult.targets[0], true);
				return;
			}

			player.addSkill("dclianji_2");
			await player.useCard({
				card: { name: "sha", isCard: true },
				targets: [target],
				addCount: false,
			});
			const remainingWeapons = target.getEquips(1);
			if (remainingWeapons.length) {
				await target.give(remainingWeapons, player, true);
			}
		},
		ai: {
			order: 4,
			result: {
				target(player, target) {
					if (game.countPlayer() === 2) {
						return -3;
					}
					let val = 0;
					const equipValues = target
						.getEquips(1)
						.map(card => get.value(card, target))
						.sort((a, b) => a - b);
					if (target.hasEquipableSlot(1) && !target.hasEmptySlot(1)) {
						// 要顶掉原来的武器
						val -= equipValues[0] || 0;
					}
					let nouse = get.effect(target, { name: "sha", isCard: true }, player, target);
					if (!player.hasSkillTag("nogain")) {
						nouse += get.sgnAttitude(target, player) * get.value({ name: "qinggang" }, player);
					}
					if (target.mayHaveSha(player, "use")) {
						const use =
							game
								.filterPlayer(current => current !== player && current !== target)
								.reduce((max, current) => {
									let eff = get.effect(current, { name: "sha" }, target, target);
									if (!current.hasSkillTag("nogain")) {
										eff += get.sgnAttitude(target, current) * get.value({ name: "qinggang" }, current);
									}
									return Math.max(max, eff);
								}, 0) - get.value({ name: "sha" }, target);
						return Math.max(use, nouse);
					}
					return nouse;
				},
			},
		},
		subSkill: {
			1: { charlotte: true, onremove: true },
			2: { charlotte: true, onremove: true },
		},
	},
	dcmoucheng: {
		trigger: { player: "phaseZhunbeiBegin" },
		audio: "moucheng",
		forced: true,
		juexingji: true,
		skillAnimation: true,
		animationColor: "gray",
		derivation: "xinjingong",
		filter(event, player) {
			return player.hasSkill("dclianji_1") && player.hasSkill("dclianji_2");
		},
		async content(event, trigger, player) {
			player.awakenSkill(event.name);
			player.changeSkills(["xinjingong"], ["dclianji"]);
		},
		ai: { combo: "dclianji" },
	},
};

export const translate = {
	dc_wangyun: "新杀王允",
	dc_wangyun_prefix: "新杀",
	dclianji: "连计",
	dclianji_info: "出牌阶段限一次。你可以弃置一张手牌并选择一名其他角色，其随机使用牌堆中的一张武器牌，然后其选择一项：1.对另一名其他角色使用一张【杀】，并将武器牌交给其中一个目标；2.令你视为对其使用一张【杀】，并将武器牌交给你。",
	dcmoucheng: "谋逞",
	dcmoucheng_info: `觉醒技，准备阶段，若你发动过${get.poptip("dclianji")}且两个选项均被选择过，你失去${get.poptip("dclianji")}，然后获得${get.poptip("xinjingong")}。`,
};

export const characterTitle = {
	dc_wangyun: "忠魂不泯",
};

export const rank = "b";

export const rarity = "rare";
