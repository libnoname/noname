import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	liuxuan: {
		sex: "male",
		group: "shu",
		hp: 4,
		skills: ["mogui", "zunjian", "rencheng"],
	},
};

export const skill = {
	//刘璿
	mogui: {
		audio: 2,
		trigger: { player: ["phaseJudgeBegin", "phaseDrawBegin", "phaseDiscardBegin"] },
		filter(event, player) {
			if (player !== _status.currentPhase) {
				return false;
			}
			const storage = player.getStorage("mogui");
			if (event.name === "phaseJudge") {
				return !storage.includes("phaseJudge");
			}
			if (event.name === "phaseDraw") {
				return !storage.includes("phaseDraw");
			}
			if (event.name === "phaseDiscard") {
				return !storage.includes("phaseDiscard") && player.hasCards("he");
			}
			return false;
		},
		async cost(event, trigger, player) {
			const storage = player.getStorage(event.skill);
			if (trigger.name === "phaseJudge" && !storage.includes(trigger.name)) {
				event.result = await player
					.chooseTarget(get.prompt(event.skill), "令一名角色回复1点体力并弃置判定区所有牌")
					.set("ai", target => {
						const player = get.player();
						const att = get.attitude(player, target);
						if (!player.awakenedSkills.includes("zunjian")) {
							return att;
						}
						const effectOk = get.recoverEffect(target, player, player) > 0;
						const hasBadCards = target.hasCards("j", card => {
							const vcard = {
								name: card.viewAs || card.name,
								cards: [card],
							};
							return get.effect(target, vcard, target, target) < -1;
						});
						return att * (effectOk + hasBadCards);
					})
					.forResult();
			} else if (trigger.name === "phaseDraw" && !storage.includes(trigger.name)) {
				event.result = await player
					.chooseTarget(get.prompt(event.skill), "令一名角色摸牌阶段摸牌数和使用【杀】的次数上限+1")
					.set("ai", target => {
						const player = get.player();
						return get.attitude(player, target);
					})
					.forResult();
			} else if (trigger.name === "phaseDiscard" && !storage.includes(trigger.name)) {
				event.result = await player
					.chooseCardTarget({
						prompt: get.prompt(event.skill),
						prompt2: "弃置至多五张牌，令一名角色手牌上限+1并摸等量张牌",
						filterCard: lib.filter.cardDiscardable,
						selectCard: [1, 5],
						allowChooseAll: true,
						filterTarget: true,
						position: "he",
						ai1(card) {
							return 7 - get.value(card);
						},
						ai2(target) {
							const player = get.player();
							return get.attitude(player, target);
						},
					})
					.forResult();
			}
		},
		async content(event, trigger, player) {
			const {
				targets: [target],
				cards,
			} = event;
			player.markAuto(event.name, [trigger.name]);
			if (trigger.name === "phaseJudge") {
				await target.recover();
				const cards = target.getCards("j");
				if (cards.length > 0) {
					await target.discard(cards, target);
				}
			} else if (trigger.name === "phaseDraw") {
				target.addMark(`${event.name}_effect`, 1, false);
				target.addSkill(`${event.name}_effect`);
			} else if (trigger.name === "phaseDiscard") {
				await player.discard(cards);
				target.addMark(`${event.name}_hand`, 1, false);
				target.addSkill(`${event.name}_hand`);
				await target.draw(cards.length);
			}
		},
		onremove: true,
		intro: { content: `已移除选项：$` },
		subSkill: {
			effect: {
				charlotte: true,
				onremove: true,
				intro: { content: "摸牌阶段摸牌数和使用【杀】的次数上限+#" },
				trigger: { player: "phaseDrawBegin2" },
				forced: true,
				popup: false,
				filter(event, player) {
					return !event.numFixed;
				},
				async content(event, trigger, player) {
					trigger.num += player.countMark(event.name);
				},
				mod: {
					cardUsable(card, player, num) {
						if (card.name === "sha") {
							return num + player.countMark("mogui_effect");
						}
					},
				},
			},
			hand: {
				charlotte: true,
				onremove: true,
				markimage: "image/card/handcard.png",
				intro: { content: "手牌上限+#" },
				mod: {
					maxHandcard(player, num) {
						return num + player.countMark("mogui_hand");
					},
				},
			},
		},
	},
	zunjian: {
		audio: 2,
		derivation: ["mogui", "rencheng", "rencheng_rewrite"],
		trigger: { player: "phaseBegin" },
		filter(event, player) {
			return player.getStorage("mogui").length > 2;
		},
		juexingji: true,
		forced: true,
		skillAnimation: true,
		animationColor: "orange",
		async content(event, trigger, player) {
			player.awakenSkill(event.name);
			await player.recover();
			const result = await player
				.chooseControl(["选项一", "选项二"])
				.set("prompt", "遵谏：请选择一项")
				.set("choiceList", ["摸两张牌并重置【漠规】", "回复1点体力，然后失去【漠规】并修改【仁诚】"])
				.set("ai", () => {
					const player = get.player();
					if (player.getDamagedHp() >= 2) {
						return "选项二";
					}
					return "选项一";
				})
				.forResult();
			if (result?.control === "选项一") {
				await player.draw(2);
				player.setStorage("mogui", [], true);
			} else if (result?.control === "选项二") {
				await player.recover();
				await player.removeSkills("mogui");
				player.storage.rencheng = true;
				game.log(player, "修改了", "#g【仁诚】");
			}
		},
		ai: { combo: "mogui" },
	},
	rencheng: {
		audio: 2,
		enable: "phaseUse",
		usable: 1,
		manualConfirm: true,
		async content(event, trigger, player) {
			const bool = player.storage[event.name];
			const num = bool ? 3 : 2;
			await player.draw(num);
			if (!game.hasPlayer(current => current !== player) || !player.hasCards("he")) {
				return;
			}
			const result = await player
				.chooseCardTarget({
					prompt: `仁诚：你可交给一名其他角色至多${get.cnNumber(num)}张牌`,
					position: "he",
					selectCard: [1, num],
					filterTarget: lib.filter.notMe,
					ai1(card) {
						return 7 - get.value(card);
					},
					ai2(target) {
						const player = get.player();
						let att = get.attitude(player, target);
						if (target.hasSkillTag("nogain")) {
							att /= 10;
						}
						return att;
					},
				})
				.forResult();
			if (result?.bool && result.cards?.length && result.targets?.length) {
				const {
					targets: [target],
					cards,
				} = result;
				player.line(target);
				await player.give(cards, target);
				if (!bool) {
					return;
				}
				if (cards.some(card => get.type(card) === "basic")) {
					target.addSkill(`${event.name}_effect`);
				}
				if (cards.some(card => get.type2(card) === "trick") && game.hasPlayer(current => current.hasDiscardableCards(player, "hej"))) {
					const result = await player
						.chooseTarget({
							prompt: "仁诚：你可以选择一名角色，然后弃置其区域内的一张牌",
							filterTarget(card, player, target) {
								return target.hasDiscardableCards(player, "hej");
							},
							ai(target) {
								const player = get.player();
								return get.effect(target, { name: "guohe_copy" }, player, player);
							},
						})
						.forResult();
					if (result?.targets?.length) {
						const [target] = result.targets;
						player.line(target);
						await player.discardPlayerCard(target, "hej", true);
					}
				}
				if (cards.some(card => get.type(card) === "equip")) {
					await player.recover();
					await target.recover();
				}
			}
		},
		ai: {
			order: 7,
			result: { player: 1 },
		},
		subSkill: {
			rewrite: {},
			effect: {
				charlotte: true,
				mark: true,
				intro: { content: "下个出牌阶段使用牌无距离限制" },
				trigger: { player: "phaseUseBegin" },
				forced: true,
				popup: false,
				firstDo: true,
				async content(event, trigger, player) {
					player.removeSkill(event.name);
					player.addTempSkill("rencheng_nodistance", "phaseUseAfter");
				},
			},
			nodistance: {
				charlotte: true,
				mark: true,
				intro: { content: "本阶段使用牌无距离限制" },
				mod: {
					targetInRange(card, player, target) {
						return true;
					},
				},
			},
		},
	},
};

export const translate = {
	liuxuan: "刘璿",
	mogui: "漠规",
	mogui_info: "你的回合内，你可以于对应阶段开始时执行并移除对应项：1.判定阶段，选择一名角色，其回复1点体力并弃置判定区里的所有牌；2.摸牌阶段，令一名角色摸牌阶段摸牌数和使用【杀】的次数上限+1；3.弃牌阶段，弃置至多五张牌，令一名角色手牌上限+1并摸等量张牌。",
	zunjian: "遵谏",
	zunjian_info: `觉醒技，回合开始时，若你已移除${get.poptip("mogui")}的所有选项，你回复1点体力并选择一项：1.摸两张牌并重置${get.poptip("mogui")}；2.回复1点体力，然后失去${get.poptip("mogui")}并修改${get.poptip("rencheng")}为${get.poptip("rencheng_rewrite")}。`,
	rencheng: "仁诚",
	rencheng_info: "出牌阶段限一次，你可以摸两张牌，然后可以交给一名其他角色至多两张牌。",
	rencheng_rewrite: "仁诚·改",
	rencheng_rewrite_info: "出牌阶段限一次，你可以摸三张牌，然后可以交给一名其他角色至多三张牌，若交给其的牌中包含：基本牌，其下个出牌阶段使用牌无距离限制；锦囊牌，你可以弃置一名角色区域里的一张牌；装备牌，你与其各回复1点体力。",
	"#mogui1": "君子言行由心，不拘繁文缛节。",
	"#mogui2": "心猿在役，何以俗规锁意马？",
	"#zunjian1": "孤非桀纣，不敢讳诸师之言。",
	"#zunjian2": "开张纳言之听，不宜引喻失义。",
	"#rencheng1": "父祖珠玉在前，孤岂为桓灵。",
	"#rencheng2": "在庭之木不翦，无以成栋梁。",
	"#liuxuan:die": "千古衣冠，做了降幡。",
};

export const dynamicTranslate = {
	rencheng(player, skill) {
		const storage = player.storage[skill];
		if (!storage) {
			return lib.translate["rencheng_info"];
		}
		return lib.translate["rencheng_rewrite_info"];
	},
};

export const characterTitle = {
	liuxuan: "依劝移行",
};

export const characterIntro = {
	liuxuan: "刘璿（224年—264年），字文衡，涿郡涿县（今河北涿州）人。三国时期蜀汉宗室，蜀汉后主刘禅长子，母为王贵人。延熙元年（238年），刘璿被立为太子。刘璿好骑射，性宽厚仁慈，曾师从蜀汉名儒谯周，通晓经史。景耀六年（263年），魏将邓艾、钟会伐蜀，后主刘禅投降，蜀汉灭亡。咸熙元年（264年），钟会、姜维策划叛乱，欲恢复蜀汉，事败后引发成都大乱，乱军之中，太子刘璿被魏将庞会所杀，时年四十岁。刘璿为蜀汉最后一位太子，其死标志着蜀汉宗室正统的终结。",
};

export const rank = "bm";

export const rarity = "rare";
