import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	dc_zhongyu: {
		sex: "male",
		group: "wei",
		hp: 3,
		skills: ["dczhidui", "dcjiesi"],
		clans: ["颍川钟氏"],
	},
};

export const skill = {
	//钟毓
	dczhidui: {
		audio: 2,
		init(player) {
			player.addSkill("dczhidui_mark");
		},
		onremove(player) {
			player.removeSkill("dczhidui_mark");
		},
		trigger: { player: "useCard" },
		filter(event, player) {
			const history = game.getAllGlobalHistory("useCard");
			const index = history.indexOf(event);
			return index >= 1;
		},
		async cost(event, trigger, player) {
			const history = game.getAllGlobalHistory("useCard");
			const index = history.indexOf(trigger);
			if (index < 1) {
				return;
			}
			const bool1 = get.cardNameLength(trigger.card) === get.cardNameLength(history[index - 1].card);
			const bool2 = get.type2(trigger.card) === get.type2(history[index - 1].card);
			if (bool1 && bool2) {
				const result = await player
					.chooseControl({
						prompt: get.prompt2(event.skill),
						controls: ["摸两张牌", `令${get.translation(trigger.card)}不计入次数`],
						ai() {
							const { player, controls } = get.event();
							const usable = player.getCardUsable(get.event().getTrigger().card);
							if (usable <= 0) {
								return controls[1];
							}
							return controls[0];
						},
					})
					.forResult();
				if (typeof result?.control === "string") {
					event.result = {
						bool: true,
						cost_data: result.control,
					};
				}
			} else if (!bool1 && !bool2) {
				event.result = {
					bool: true,
					cost_data: "tempBan",
				};
			}
		},
		async content(event, trigger, player) {
			const link = event.cost_data;
			if (link === "摸两张牌") {
				await player.draw({ num: 2 });
			}
			if (link === `令${get.translation(trigger.card)}不计入次数`) {
				if (trigger.addCount !== false) {
					trigger.addCount = false;
					const stat = player.getStat().card;
					const name = trigger.card.name;
					if (typeof stat[name] === "number") {
						stat[name]--;
					}
				}
			}
			if (link === "tempBan") {
				player.tempBanSkill(event.name);
			}
		},
		locked: false,
		mod: {
			aiOrder(player, card, num) {
				if (typeof card === "object") {
					const history = game.getAllGlobalHistory("useCard");
					if (!history.length) {
						return;
					}
					const evt = history[history.length - 1];
					if (evt?.card && get.cardNameLength(evt.card) === get.cardNameLength(card) && get.type(evt.card) === get.type2(card)) {
						return num + 114514;
					}
				}
			},
		},
		subSkill: {
			mark: {
				charlotte: true,
				init(player, skill) {
					const history = game.getAllGlobalHistory("useCard");
					const length = history.length;
					if (!length) {
						return;
					}
					const card = history[length - 1].card;
					player.storage[skill] = card;
					player.markSkill(skill);
					game.broadcastAll(
						(player, type) => {
							if (player.marks.dczhidui_mark) {
								player.marks.dczhidui_mark.firstChild.innerHTML = get.translation(type).slice(0, 1);
							}
						},
						player,
						get.type2(card)
					);
					//player.addTip(skill,get.translation(skill)+`  ${get.translation(get.type2(card))}${get.cardNameLength(card)}`);
				},
				onremove(player, skill) {
					delete player.storage[skill];
					//player.removeTip(skill);
				},
				intro: {
					markcount(storage, player) {
						return get.cardNameLength(storage);
					},
					content(storage, player) {
						let str = "";
						str += `<li>类型：${get.translation(get.type2(storage))}`;
						str += `<br><li>牌名字数：${get.cardNameLength(storage)}`;
						return str;
					},
				},
				silent: true,
				trigger: { global: "useCard1" },
				async content(event, trigger, player) {
					lib.skill[event.name].init(player, event.name);
				},
			},
		},
	},
	dcjiesi: {
		audio: 2,
		enable: "phaseUse",
		usable: 1,
		onChooseToUse(event) {
			if (!game.online && !event.dcjiesi) {
				event.set(
					"dcjiesi",
					["cardPile", "discardPile"]
						.map(pos => Array.from(ui[pos].childNodes))
						.flat()
						.map(card => get.cardNameLength(card))
						.unique()
						.sort()
				);
			}
		},
		chooseButton: {
			dialog(event, player) {
				return ui.create.dialog("###捷思###", get.translation("dcjiesi_info"));
			},
			chooseControl(event, player) {
				const list = event.dcjiesi.slice();
				list.push("cancel2");
				return list;
			},
			check(event, player) {
				const sortlist = [4, 1, 2, 3, 5];
				const list = event.dcjiesi.slice();
				const history = game.getAllGlobalHistory("useCard");
				const index = history.length - 1;
				if (index > 0) {
					const num = get.cardNameLength(history[index].card);
					game.log(num);
					if (list.includes(num)) {
						return num - 1;
					}
				}
				return (
					list.sort((a, b) => {
						return sortlist.indexOf(a) - sortlist.indexOf(b);
					})[0] - 1
				);
			},
			backup(result, player) {
				return {
					audio: "dcjiesi",
					len: result.control,
					async content(event, trigger, player) {
						const len = get.info(event.name).len;
						const card = get.cardPile(cardx => get.cardNameLength(cardx) === len);
						if (!card) {
							player.chat(`一张${len}字牌都没有？！`);
							return;
						}
						await player.gain(card, "gain2");
						const skill = "dcjiesi_used";
						player.addTempSkill(skill, { player: ["phaseUseAfter", "phaseChange"] });
						const bool = !player.getStorage(skill).some(cardx => cardx.name === card.name);
						player.markAuto(skill, card);
						if (bool) {
							const result = await player
								.chooseToDiscard(`捷思：是否弃置${len}张牌，然后重置此技能？`, len, "he")
								.set("ai", card => (get.event().goon ? 6.5 - get.value(card) : 0))
								.set("goon", player.countCards("he", card => 6 - get.value(card)) >= Math.min(2, len))
								.forResult();
							if (result?.bool) {
								delete player.getStat().skill.dcjiesi;
							}
						}
					},
				};
			},
		},
		locked: false,
		mod: {
			aiOrder(player, card, num) {
				if (typeof card === "object") {
					if (get.type(card) === "equip") {
						return num - 3;
					}
				}
			},
		},
		subSkill: {
			backup: {},
			used: {
				charlotte: true,
				onremove: true,
				intro: {
					content: storage => `获得过的牌名：${storage.map(card => get.translation(card.name)).unique()}`,
				},
			},
		},
		ai: {
			order: 7,
			result: {
				player: 1,
			},
		},
	},
};

export const translate = {
	dc_zhongyu: "新杀钟毓",
	dc_zhongyu_prefix: "新杀",
	dczhidui: "智对",
	dczhidui_info: "你使用牌时，若与上一张被使用的牌牌名字数与类型皆相同，你可选择一项执行：1.摸两张牌；2.令此牌不计入次数限制。若皆不同此技能本回合失效。",
	dcjiesi: "捷思",
	dcjiesi_info: "出牌阶段限一次，你可以获得一张指定牌名字数的牌，若本阶段未以此法获得过该牌名，你可弃置此牌牌名字数张牌，令此技能视为未发动过。",
	"#dczhidui1": "酒以成礼，不敢不拜。",
	"#dczhidui2": "乞儿乘小车，一何驶乎？",
	"#dcjiesi1": "古之懿士，当为我辈行履之师。",
	"#dcjiesi2": "君子周而不比，群而不党。",
	"#dc_zhongyu:die": "吾弟挟术难保，不可专任。",
};

export const characterTitle = {
	dc_zhongyu: "智辩捷才",
};

export const rank = "b";

export const rarity = "rare";
