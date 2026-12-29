import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	sp_xiahoushi: {
		sex: "female",
		group: "shu",
		hp: 3,
		skills: ["xinfu_yanyu", "xinfu_xiaode"],
		names: "夏侯|null",
	},
};

export const skill = {
	xinfu_yanyu: {
		trigger: {
			global: "phaseUseBegin",
		},
		direct: true,
		filter(event, player) {
			return player.hasCards("he");
		},
		async content(event, trigger, player) {
			const next = player
				.chooseToDiscard({
					prompt: get.prompt2("xinfu_yanyu"),
					position: "he",
				})
				.set("logSkill", "xinfu_yanyu");
			if (player === trigger.player) {
				const map = {
					basic: 0,
					trick: 0.1,
				};
				const hs = trigger.player.getCards("h");
				let sha = false;
				let jiu = false;
				for (const card of hs) {
					if (!trigger.player.hasValueTarget(card)) {
						continue;
					}
					if (card.name === "sha" && !sha) {
						sha = true;
						map.basic += 2;
					}
					if (card.name === "tao") {
						map.basic += 6;
					}
					if (card.name === "jiu") {
						jiu = true;
						map.basic += 2.5;
					}
					if (get.type(card) === "trick") {
						map.trick += get.value(card, player, "raw");
					}
				}
				next.set("goon", map).set("ai", card => {
					const map = _status.event.goon;
					const type = get.type(card, "trick");
					if (!map[type]) {
						return -1;
					}
					return map[type] - get.value(card);
				});
			} else {
				next.set("ai", cardx => {
					const map = {
						basic: 0,
						trick: 0,
					};
					const hs = trigger.player.getCards("h");
					let sha = false;
					let jiu = false;
					for (const card of hs) {
						if (card === cardx || !trigger.player.hasValueTarget(card)) {
							continue;
						}
						if (card.name === "sha" && !sha) {
							sha = true;
							map.basic += 2;
						}
						if (card.name === "tao") {
							map.basic += 6;
						}
						if (card.name === "jiu") {
							jiu = true;
							map.basic += 3;
						}
						if (get.type(card) === "trick") {
							map.trick += player.getUseValue(card);
						}
					}
					const type = get.type(cardx, "trick");
					if (!map[type]) {
						return -get.value(cardx);
					}
					return map[type] - get.value(cardx);
				});
			}
			const result = await next.forResult();
			if (!result.bool || !result.cards?.length) {
				return;
			}
			player.storage.xinfu_yanyu = get.type(result.cards[0], "trick");
			player.addTempSkill("xinfu_yanyu2", "phaseUseAfter");
		},
	},
	xinfu_yanyu2: {
		init(player, skill) {
			player.storage[skill] = 0;
		},
		onremove(player, skill) {
			delete player.storage.xinfu_yanyu;
			delete player.storage.xinfu_yanyu2;
		},
		trigger: {
			global: ["loseAfter", "cardsDiscardAfter", "loseAsyncAfter", "equipAfter"],
		},
		direct: true,
		sourceSkill: "xinfu_yanyu",
		filter(event, player) {
			if (player.storage.xinfu_yanyu2 >= 3) {
				return false;
			}
			const type = player.storage.xinfu_yanyu;
			const cards = event.getd();
			return cards.some(card => get.type(card, "trick") === type && get.position(card, true) === "d");
		},
		async content(event, trigger, player) {
			const type = player.storage.xinfu_yanyu;
			const cards = trigger.getd().filter(card => get.type(card, "trick") === type && get.position(card, true) === "d");
			let logged = false;
			for (; cards.length && player.storage.xinfu_yanyu2 < 3; ) {
				const cardResult = await player
					.chooseCardButton({
						cards,
						prompt: "【燕语】：是否将其中的一张牌交给一名角色？",
						ai: button => (button.link.name === "du" ? 10 : get.value(button.link)),
					})
					.forResult();
				if (!cardResult.bool) {
					break;
				}
				player.storage.xinfu_yanyu2++;
				if (!logged) {
					player.logSkill("xinfu_yanyu");
					player.addExpose(0.25);
					logged = true;
				}
				const card = cardResult.links[0];
				cards.remove(card);
				const targetResult = await player
					.chooseTarget({
						forced: true,
						prompt: `请选择要获得${get.translation(card)}的角色`,
						ai: target => {
							const player = _status.event.player;
							const card = _status.event.card;
							const value = get.value(card);
							let attitude = get.attitude(player, target);
							if (player.storage.xinfu_yanyu2 < 3 && target === _status.currentPhase && target.hasValueTarget(card, null, true)) {
								attitude *= 5;
							} else if (target === player && !player.hasJudge("lebu") && get.type(card) === "trick") {
								attitude *= 3;
							}
							if (target.hasSkillTag("nogain")) {
								attitude /= 10;
							}
							return attitude * value;
						},
					})
					.set("card", card)
					.forResult();
				const target = targetResult.targets[0];
				player.line(target, "green");
				await target.gain({ cards: [card], animate: "gain2" });
			}
		},
	},
	xinfu_xiaode: {
		trigger: { global: "dieAfter" },
		filter(event, player) {
			return !player.hasSkill("xinfu_xiaode_remove");
		},
		async cost(event, trigger, player) {
			const mainSkills = lib.character[trigger.player.name1 ?? trigger.player.name][3];
			const viceSkills = trigger.player.name2 != null ? lib.character[trigger.player.name2][3] : [];
			const skills = mainSkills.concat(viceSkills);
			const isSkillAvailable = skill => {
				const info = get.info(skill);
				return !(info.charlotte || info.zhuSkill || (info.unique && !info.limited) || info.juexingji || info.dutySkill || info.hiddenSkill);
			};
			const list = skills.filter(isSkillAvailable);
			if (!list.length) {
				return;
			}
			const result = await player
				.chooseControl({
					controls: [...list, "cancel2"],
					prompt: get.prompt2("xinfu_xiaode"),
					ai: () => list.randomGet(),
				})
				.forResult();
			if (result.control) {
				event.result = {
					bool: result.control !== "cancel2",
					cost_data: {
						control: result.control,
					},
				};
			}
		},
		async content(event, trigger, player) {
			const { control } = event.cost_data;
			player.popup(control, "thunder");
			game.log(player, "获得了技能", `#g【${get.translation(control)}】`);
			player.addAdditionalSkill("xinfu_xiaode", [control]);
			player.addSkill("xinfu_xiaode_remove");
		},
		subSkill: {
			remove: {
				trigger: { player: "phaseAfter" },
				charlotte: true,
				silent: true,
				async content(event, trigger, player) {
					player.removeAdditionalSkill("xinfu_xiaode");
					player.removeSkill("xinfu_xiaode_remove");
				},
			},
		},
	},
};

export const translate = {
	sp_xiahoushi: "SP夏侯氏",
	sp_xiahoushi_prefix: "SP",
	xinfu_yanyu: "燕语",
	xinfu_yanyu_info: "一名角色的出牌阶段开始时，你可以弃置一张牌。若如此做，则该出牌阶段内限三次，当一张与你弃置的牌类别相同的其他牌进入弃牌堆后，你可令任意一名角色获得此牌。",
	xinfu_yanyu2: "燕语",
	xinfu_xiaode: "孝德",
	xinfu_xiaode_info: `其他角色死亡后，你可以声明该角色武将牌上的一个技能（主公技、觉醒技、隐匿技、使命技除外）。若如此做，你获得此技能且不能再发动此技能直到你的回合结束。`,
};

export const characterTitle = {
	sp_xiahoushi: "疾冲之恋",
};

export const rank = "s";

export const rarity = "legend";
