import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	huanfan: {
		sex: "male",
		group: "wei",
		hp: 3,
		skills: ["dcjianzheng", "dcfumou"],
	},
};

export const skill = {
	//桓范
	dcjianzheng: {
		audio: 2,
		enable: "phaseUse",
		usable: 1,
		filterTarget(card, player, target) {
			return target.hasCards("h") && target !== player;
		},
		async content(event, trigger, player) {
			const target = event.target;
			const forced = target.hasCard(card => player.hasUseTarget(card), "h");
			const result = await player
				.choosePlayerCard({
					target,
					position: "h",
					visible: true,
					forced,
					prompt: "获得并使用其中一张牌",
					filterButton: button => get.player().hasUseTarget(button.link),
					ai: button => get.player().getUseValue(button.link),
				})
				.forResult();
			if (result.bool) {
				const card = result.links[0];
				await player.gain({
					cards: [card],
					animate: "giveAuto",
				});
				if (get.position(card) === "h" && get.owner(card) === player && player.hasUseTarget(card)) {
					if (get.name(card, player) === "sha") {
						await player.chooseUseTarget({
							card,
							forced: true,
							addCount: false,
						});
					} else {
						await player.chooseUseTarget({
							card,
							forced: true,
						});
					}
				}
			}

			const usedOnTarget = player.hasHistory("useCard", evt => evt.getParent(2).name === "dcjianzheng" && evt.targets.includes(target));
			if (!usedOnTarget) {
				return;
			}
			await player.link(true);
			await target.link(true);
			await target.viewHandcards(player);
		},
		ai: {
			order: 10,
			expose: 0.2,
			result: {
				target(player, target) {
					return -Math.sqrt(target.countCards("h"));
				},
			},
		},
	},
	//fumo!
	dcfumou: {
		audio: 2,
		trigger: { player: "damageEnd" },
		filter(event, player) {
			return player.getDamagedHp() > 0;
		},
		async cost(event, trigger, player) {
			event.result = await player
				.chooseTarget({
					prompt: get.prompt2(event.skill),
					selectTarget: [1, player.getDamagedHp()],
					ai: target => {
						const attitude = get.attitude(player, target);
						if (target.countCards("h") >= 3 && (!target.isDamaged() || !target.hasCards("e")) && !target.canMoveCard(true)) {
							return -attitude / 5;
						}
						return attitude;
					},
				})
				.forResult();
		},
		async content(event, trigger, player) {
			const targets = event.targets;
			targets.sortBySeat(player);
			for (const target of targets) {
				const choices = [];
				const choiceList = ["移动场上的一张牌", "弃置所有手牌并摸两张牌", "弃置装备区里的所有牌并回复1点体力"];
				if (target.canMoveCard()) {
					choices.push("选项一");
				} else {
					choiceList[0] = `<span style="opacity:0.5">${choiceList[0]}</span>`;
				}
				if (target.hasCards("h") && !target.hasCard(card => !lib.filter.cardDiscardable(card, target, "dcfumou"), "h")) {
					choices.push("选项二");
				} else {
					choiceList[1] = `<span style="opacity:0.5">${choiceList[1]}</span>`;
				}
				if (target.hasCards("e") && !target.hasCard(card => !lib.filter.cardDiscardable(card, target, "dcfumou"), "h")) {
					choices.push("选项三");
				} else {
					choiceList[2] = `<span style="opacity:0.5">${choiceList[2]}</span>`;
				}
				if (!choices.length) {
					continue;
				}

				const getChoiceValue = choice => {
					switch (choice) {
						case "选项一":
							return target.canMoveCard(true) ? 5 : 0;
						case "选项二":
							return 4 - target.getCards("h").reduce((value, card) => value + get.value(card), 0) / 3;
						case "选项三": {
							const armor = target.getEquip(2);
							if (target.isHealthy()) {
								return -1.8 * target.countCards("e") - (armor ? 1 : 0);
							}
							if (!armor && target.hp + target.countCards("hs", ["tao", "jiu"]) < 2) {
								return 6;
							}
							let recoverValue = get.recoverEffect(target, target, target) / 4 - target.getCards("e").reduce((value, card) => value + get.value(card), 0) / 3;
							if (!armor) {
								recoverValue += 2;
							}
							return recoverValue;
						}
					}
				};
				const preferredChoice = choices.length === 1 ? choices[0] : choices.map(choice => [choice, getChoiceValue(choice)]).sort((a, b) => b[1] - a[1])[0][0];
				const { control } = await target
					.chooseControl({
						controls: choices,
						prompt: "腹谋：请选择一项",
						choiceList,
						ai: () => preferredChoice,
					})
					.forResult();
				game.log(target, "选择了", `#y${control}`);
				if (control === "选项一") {
					await target.moveCard({ forced: true });
				} else if (control === "选项二") {
					await target.chooseToDiscard({
						forced: true,
						position: "h",
						selectCard: target.countCards("h"),
					});
					await target.draw(2);
				} else {
					await target.chooseToDiscard({
						forced: true,
						position: "e",
						selectCard: target.countCards("e"),
					});
					await target.recover();
				}
			}
		},
		ai: {
			maixie: true,
			maixie_hp: true,
			effect: {
				target(card, player, target) {
					if (get.tag(card, "damage")) {
						if (player.hasSkillTag("jueqing", false, target)) {
							return [1, -2];
						}
						if (!target.hasFriend()) {
							return;
						}
						let num = 1;
						if (get.attitude(player, target) > 0) {
							if (player.needsToDiscard()) {
								num = 0.7;
							} else {
								num = 0.5;
							}
						}
						if (target.hp === 2 && target.hasFriend()) {
							return [1, num * 1.5];
						}
						if (target.hp >= 2) {
							return [1, num];
						}
					}
				},
			},
		},
	},
};

export const translate = {
	huanfan: "桓范",
	dcjianzheng: "谏诤",
	dcjianzheng_info: "出牌阶段限一次。你可以观看一名其他角色的手牌，然后若其中有你可以使用的手牌，你获得并使用其中一张。若你以此法使用牌指定了其为目标，你令你与其横置，然后其观看你的手牌。",
	dcfumou: "腹谋",
	dcfumou_info: "当你受到伤害后，你可以令至多X名角色从你开始逆时针依次选择一项：1.移动场上的一张牌；2.弃置所有手牌并摸两张牌；3.弃置装备区里的所有牌并回复1点体力（X为你已损失的体力值）。",
	"#dcjianzheng1": "将军今出洛阳，恐难再回。",
	"#dcjianzheng2": "贼示弱于外，必包藏祸心。",
	"#dcfumou1": "某有良谋，可为将军所用。",
	"#dcfumou2": "吾负十斗之囊，其盈一石之智。",
	"#huanfan:die": "有良言而不用，君何愚哉……",
};

export const characterTitle = {
	huanfan: "雍国竝世",
};

export const characterIntro = {
	huanfan: "桓范（？～249年），字元则，沛郡龙亢县（今安徽省怀远县龙亢镇）人。三国时期曹魏大臣、文学家、画家。建安末年，担任丞相府掾，联合王象等共同撰写《皇览》。延康元年，担任羽林左监。魏明帝时，历任中领军、尚书，出任征虏将军、东中郎将、兖州刺史等。正始年间，授大司农，为大将军曹爽出谋划策，号称“智囊 ”。高平陵政变（249年）发生后，力劝曹爽挟带皇帝曹芳进入许昌，没有得到采纳，最终被太傅司马懿诛杀。桓范颇有文才，著有《世要论》（《桓范新书》）。善于画画，唐朝张彦远《历代名画记》目为中品。",
};

export const rank = "b";

export const rarity = "rare";
