import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	mb_zhangzhi: {
		sex: "male",
		group: "qun",
		hp: 3,
		skills: ["mbshiju"],
	},
};

export const skill = {
	//书张芝
	mbshiju: {
		audio: 3,
		trigger: {
			player: "useCardAfter",
		},
		filter(event, player) {
			const history = game.getAllGlobalHistory("useCard"),
				index = history.indexOf(event);
			if (index <= 0) {
				return false;
			}
			const evt = history[index - 1];
			return get.type2(evt.card) == get.type2(event.card) || get.suit(evt.card) == get.suit(event.card);
		},
		forced: true,
		popup: false,
		logAudio: index => (typeof index === "number" ? `mbshiju${index}.mp3` : 2),
		async content(event, trigger, player) {
			const history = game.getAllGlobalHistory("useCard"),
				index = history.indexOf(trigger);
			if (index <= 0) {
				return;
			}
			const evt = history[index - 1];
			const bool1 = get.type2(evt.card) == get.type2(trigger.card),
				bool2 = get.suit(evt.card) == get.suit(trigger.card),
				bool3 = get.name(evt.card) == get.name(trigger.card);
			player.logSkill(event.name, null, null, null, [bool1 && bool2 && bool3 ? 3 : get.rand(1, 2)]);
			if (bool1) {
				await player.gain(get.cards(1, true), "gain2", false);
			}
			if (bool2) {
				await player.gain(get.bottomCards(1, true), "gain2", false);
			}
			if (bool1 && bool2) {
				player.popup("乘势", "fire");
				if (bool3) {
					if (!player.hasSkill("mbkubai", null, null, false)) {
						await player.addSkills("mbkubai");
					} else if (player.countMark("mbkubai") < 2) {
						game.log(player, "升级了", "#g【枯白】");
						player.addMark("mbkubai", 1, false);
						get.info("mbkubai").init(player, "mbkubai");
					}
				}
			}
		},
		init(player, skill) {
			player.addSkill(`${skill}_record`);
		},
		onremove(player, skill) {
			player.removeSkill(`${skill}_record`);
		},
		mod: {
			aiOrder(player, card, num) {
				if (typeof card == "object") {
					const evts = game.getAllGlobalHistory("useCard");
					if (evts.length) {
						let evt = evts[evts.length - 1];
						const bool1 = get.type2(evt.card) == get.type2(card),
							bool2 = get.suit(evt.card) == get.suit(card),
							bool3 = get.name(evt.card) == get.name(card);
						if (bool1) {
							num += 10;
						}
						if (bool2) {
							num += 10;
						}
						if (bool1 && bool2 && bool3) {
							num += 30;
						}
					}
					return num;
				}
			},
		},
		derivation: ["mbkubai"],
		subSkill: {
			record: {
				charlotte: true,
				trigger: {
					global: "useCard1",
				},
				silent: true,
				async content(event, trigger, player) {
					get.info(event.name).init(player, event.name);
				},
				intro: {
					markcount() {
						const history = game.getAllGlobalHistory("useCard");
						if (history.length) {
							const evt = history.at(-1);
							if (evt) {
								return get.translation(get.suit(evt.card));
							}
						}
						return 0;
					},
					content() {
						const history = game.getAllGlobalHistory("useCard");
						if (history.length) {
							const evt = history.at(-1);
							if (evt) {
								return `
									上一张被使用的牌：${get.translation(evt.card.name)}<br>
									花色：${get.translation(get.suit(evt.card))}<br>
									类型：${get.translation(get.type2(evt.card))}
								`;
							}
						}
						return "无效果";
					},
				},
				init(player, skill) {
					const history = game.getAllGlobalHistory("useCard");
					if (history.length) {
						const evt = history.at(-1);
						if (!evt) {
							return;
						}
						player.addTip(skill, `势举 ${get.translation(evt.card.name)}${get.translation(get.suit(evt.card))}`);
						player.markSkill(skill);
						game.broadcastAll(
							(evt, player) => {
								const mark = player.marks.mbshiju_record;
								if (mark) {
									mark.firstChild.innerHTML = get.translation(get.type2(evt.card));
								}
							},
							evt,
							player
						);
					}
				},
				onremove(player, skill) {
					player.removeTip(skill);
				},
			},
		},
	},
	mbkubai: {
		audio: 6,
		trigger: { player: "useCard" },
		filter(event, player) {
			if (player !== _status.currentPhase) {
				return false;
			}
			const key = ["color", "suit", "number"][Math.min(2, player.countMark("mbkubai"))],
				evts = player.getHistory("useCard");
			for (let i = 0; i < evts.length; i++) {
				const evt = evts[i];
				if (evt == event) {
					break;
				}
				if (get[key](evt.card) == get[key](event.card)) {
					return false;
				}
			}
			return true;
		},
		forced: true,
		locked: false,
		logAudio(event, player, name) {
			const num = Math.min(2, player.countMark("mbkubai"));
			const index = num * 2 + 1;
			return [`mbkubai${index}.mp3`, `mbkubai${index + 1}.mp3`];
		},
		async content(event, trigger, player) {
			await player.draw();
		},
		init(player, skill) {
			const level = Math.min(2, player.countMark(skill)),
				key = ["color", "suit", "number"][level];
			let list = player
				.getHistory("useCard")
				.map(evt => get[key](evt.card))
				.toUniqued();
			if (_status.currentPhase == player) {
				if (key == "number") {
					list = list.filter(i => typeof i == "number").sort((a, b) => a - b);
				}
				for (const target of game.filterPlayer(current => current != player).sortBySeat()) {
					const name = "mbkubai_guanjued";
					target.addTempSkill(name);
					target.storage[name] = list;
					target.markSkill(name);
				}
			}
		},
		derivation: ["mbkubai_suit", "mbkubai_number"],
		group: "mbkubai_guanjue",
		subSkill: {
			guanjue: {
				trigger: {
					player: ["useCard1", "phaseBeginStart"],
				},
				popup: false,
				forced: true,
				locked: false,
				filter(event, player) {
					return player == _status.currentPhase;
				},
				async content(event, trigger, player) {
					const name = "mbkubai";
					get.info(name).init(player, name);
				},
			},
			guanjued: {
				charlotte: true,
				onremove: true,
				mark: true,
				marktext: "白",
				intro: {
					markcount: storage => storage?.length || 0,
					content(_1, player) {
						const list = player.getStorage("mbkubai_guanjued"),
							target = _status.currentPhase;
						if (target.hasSkill("mbkubai")) {
							if (!list.length) {
								return "不能使用牌";
							}
							const level = Math.min(2, target.countMark("mbkubai")),
								key = ["颜色", "花色", "点数"][level];
							return `仅能使用${key}为${get.translation(list)}的牌`;
						}
						return "无效果";
					},
				},
				mod: {
					cardEnabled(card, player) {
						const list = player.getStorage("mbkubai_guanjued"),
							target = _status.currentPhase;
						if (target.hasSkill("mbkubai") && target != player) {
							const level = Math.min(2, target.countMark("mbkubai")),
								key = get[["color", "suit", "number"][level]](card);
							if (key != "unsure" && !list.includes(key)) {
								return false;
							}
						}
					},
					cardSavable(card, player) {
						const list = player.getStorage("mbkubai_guanjued"),
							target = _status.currentPhase;
						if (target.hasSkill("mbkubai") && target != player) {
							const level = Math.min(2, target.countMark("mbkubai")),
								key = get[["color", "suit", "number"][level]](card);
							if (key != "unsure" && !list.includes(key)) {
								return false;
							}
						}
					},
				},
			},
			suit: { nopop: true },
			number: { nopop: true },
		},
	},
};

export const translate = {
	mb_zhangzhi: "书张芝",
	mb_zhangzhi_prefix: "书",
	mbshiju: "势举",
	mbshiju_info: `锁定技，你使用牌结算结束后，若此牌与上一张被使用的牌：1.类型相同，你获得牌堆顶一张牌；2.花色相同，你获得牌堆底一张牌；${get.poptip("rule_chengshi")}：若牌名也相同，你获得或升级${get.poptip("mbkubai")}。`,
	mbkubai: "枯白",
	mbkubai_info: "你于回合内使用每种颜色的第一张牌时，摸一张牌；你的回合内，其他角色只能使用你使用过的颜色的牌。",
	mbkubai_suit: "枯白·二级",
	mbkubai_suit_info: "你于回合内使用每种花色的第一张牌时，摸一张牌；你的回合内，其他角色只能使用你使用过的花色的牌。",
	mbkubai_number: "枯白·三级",
	mbkubai_number_info: "你于回合内使用每种点数的第一张牌时，摸一张牌；你的回合内，其他角色只能使用你使用过的点数的牌。",
	"#mbshiju1": "凡家之衣帛，必先书而后练之。",
	"#mbshiju2": "临池学书，池水尽墨。",
	"#mbshiju3": "坐忘尘鞅，笔与神遇。",
	"#mbkubai1": "字之体势，须一笔而成。",
	"#mbkubai2": "偶有不连，而血脉不断。",
	"#mbkubai3": "专精一体，方致绝伦。",
	"#mbkubai4": "五合交臻，神融笔畅。",
	"#mbkubai5": "转精其巧，亦可后来居上。",
	"#mbkubai6": "一笔飞白，可堪独步无双。",
	"#mb_zhangzhi:die": "笔锋尽处，已无死生之隔。",
};

export const dynamicTranslate = {
	mbkubai(player, skill) {
		const level = player.countMark(skill);
		if (!level) {
			return lib.translate[`${skill}_info`];
		}
		if (level === 1) {
			return lib.translate[`${skill}_suit_info`];
		}
		return lib.translate[`${skill}_number_info`];
	},
};

export const characterTitle = {
	mb_zhangzhi: "一笔飞白",
};

export const rank = "ap";

export const rarity = "legend";
