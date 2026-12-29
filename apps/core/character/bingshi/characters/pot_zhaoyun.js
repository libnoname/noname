import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	pot_zhaoyun: {
		sex: "male",
		group: "shu",
		hp: 4,
		skills: ["potwuyi", "potcuifeng"],
	},
};

export const skill = {
	//potential--潜在, 潜力, 可能, 电位, 潜能, 势
	//势赵云
	potwuyi: {
		audio: 6,
		logAudio(event, player) {
			return `potwuyi${player.getStorage("potwuyi").length + 1}.mp3`;
		},
		locked: false,
		forced: true,
		mod: {
			cardUsable(card, player) {
				if (player.getStorage("potwuyi").length > 1 && get.type(card) == "basic") return Infinity;
			},
			targetInRange(card, player) {
				if (player.getStorage("potwuyi").length > 2 && get.type(card) == "basic") return true;
			},
		},
		init(player, skill) {
			const names = player.getStorage(skill);
			player.checkAllHistory("custom", evt => {
				const name = evt.potwuyi_name;
				if (name) {
					names.add(name);
				}
			});
			if (names.length) {
				names.unique();
				const namex = ["sha", "shan", "tao", "jiu"];
				names.sort((a, b) => namex.indexOf(a) - namex.indexOf(b));
				player.setStorage(skill, names, true);
				player.addTip(skill, `${get.translation(skill)} ${names.map(name => get.translation(name)).join("")}`);
			}
		},
		onremove(player, skill) {
			delete player.storage[skill];
			player.removeTip(skill);
		},
		trigger: { player: ["useCard", "respond"] },
		filter(event, player) {
			if (player.getStorage("potwuyi").length >= 4 || !event.cards.length) return false;
			return (
				player.hasHistory("lose", evt => {
					const evtx = evt.relatedEvent || evt.getParent();
					return evtx == event && (evt.hs || []).containsAll(...event.cards);
				}) &&
				!player.getStorage("potwuyi").includes(event.card.name) &&
				get.type(event.card) == "basic"
			);
		},
		async content(event, trigger, player) {
			player.getHistory("custom").push({ potwuyi_name: trigger.card.name });
			get.info(event.name).init(player, event.name);
			if (player.getStorage(event.name).length >= 4 && player.countCards("h") != 4) {
				if (player.countCards("h") < 4) await player.drawTo(4);
				else await player.chooseToDiscard({ forced: true, position: "h", selectCard: player.countCards("h") - 4, allowChooseAll: true });
			}
		},
		intro: {
			content(storage, player) {
				if (!storage?.length) return "当前未使用或打出任何牌名的牌";
				let str = `当前已使用或打出：${storage.map(name => get.translation(name)).join("、")}`;
				return str;
			},
		},
		group: ["potwuyi_weijing", "potwuyi_gaoda"],
		subSkill: {
			round: { charlotte: true },
			weijing_backup: {},
			weijing: {
				audio: ["potwuyi5.mp3", "potwuyi6.mp3"],
				enable: "chooseToUse",
				filter(event, player) {
					if (player.getStorage("potwuyi").length < 1) return false;
					if (player.hasSkill("potwuyi_round")) return false;
					return get.inpileVCardList(info => {
						if (!["sha", "shan"].includes(info[2])) return false;
						const card = get.autoViewAs({ name: info[2], nature: info[3] }, "unsure");
						return event.filterCard(card, player, event);
					}).length;
				},
				chooseButton: {
					dialog(event, player) {
						const list = get.inpileVCardList(info => {
							if (!["sha", "shan"].includes(info[2])) return false;
							const card = get.autoViewAs({ name: info[2], nature: info[3] }, "unsure");
							return event.filterCard(card, player, event);
						});
						const dialog = ui.create.dialog("武翊", [list, "vcard"], "hidden");
						dialog.direct = true;
						return dialog;
					},
					filter(button, player) {
						return _status.event.getParent().filterCard({ name: button.link[2] }, player, _status.event.getParent());
					},
					check(button) {
						if (_status.event.getParent().type != "phase") {
							return 1;
						}
						const player = get.player();
						return player.getUseValue({
							name: button.link[2],
							nature: button.link[3],
						});
					},
					backup(links, player) {
						return {
							audio: ["potwuyi5.mp3", "potwuyi6.mp3"],
							filterCard: () => false,
							selectCard: -1,
							popname: true,
							viewAs: {
								name: links[0][2],
								nature: links[0][3],
								isCard: true,
							},
							async precontent(event, trigger, player) {
								player.addTempSkill("potwuyi_round", "roundStart");
							},
						};
					},
					prompt(links, player) {
						return "视为使用一张" + (get.translation(links[0][3]) || "") + get.translation(links[0][2]);
					},
				},
				hiddenCard(player, name) {
					if (player.getStorage("potwuyi").length < 1) return false;
					return !player.hasSkill("potwuyi_round") && ["sha", "shan"].includes(name);
				},
				ai: {
					order: 3,
					result: {
						player: 1,
					},
					fireAttack: true,
					respondSha: true,
					respondShan: true,
					skillTagFilter(player, tag, arg) {
						if (arg === "respond") {
							return false;
						}
						return (() => {
							switch (tag) {
								case "fireAttack":
									return ["sha"];
								default:
									return [tag.slice("respond".length).toLowerCase()];
							}
						})().some(name => get.info("potwuyi_weijing").hiddenCard(player, name));
					},
				},
			},
			gaoda: {
				audio: "potwuyi",
				trigger: {
					player: "loseAfter",
					global: ["equipAfter", "addJudgeAfter", "gainAfter", "loseAsyncAfter", "addToExpansionAfter"],
				},
				forced: true,
				locked: false,
				filter(event, player) {
					if (player.getStorage("potwuyi").length < 4) return false;
					if (event.name === "gain" && event.player === player) {
						return player.countCards("h") != 4;
					}
					let evt = event.getl?.(player);
					if (!evt?.hs?.length || player.countCards("h") == 4) {
						return false;
					}
					evt = event;
					for (let i = 0; i < 4; i++) {
						evt = evt.getParent("potwuyi_gaoda");
						if (evt.name !== "potwuyi_gaoda") {
							return true;
						}
					}
					return false;
				},
				async content(event, trigger, player) {
					const num = 4 - player.countCards("h");
					if (num > 0) {
						await player.draw({ num, nodelay: true });
					} else {
						await player.chooseToDiscard("h", true, -num, "allowChooseAll");
					}
				},
				ai: {
					freeSha: true,
					freeShan: true,
					skillTagFilter() {
						return true;
					},
				},
			},
		},
	},
	potcuifeng: {
		audio: 4,
		logAudio: () => 2,
		trigger: { global: "phaseEnd" },
		filter(event, player) {
			const card = get.autoViewAs({ name: "juedou", isCard: true });
			return event.player != player && player.countMark("potcuifeng_round") < 2 && player.canUse(card, event.player);
		},
		check(event, player) {
			const card = get.autoViewAs({ name: "juedou", isCard: true });
			return get.effect(event.player, card, player, player) > 0;
		},
		logTarget: "player",
		async content(event, trigger, player) {
			player.addTempSkill(`${event.name}_round`, "roundStart");
			player.addMark(`${event.name}_round`, 1, false);
			player.addTempSkill(`${event.name}_effect`);
			const [target] = event.targets;
			const card = get.autoViewAs({ name: "juedou", isCard: true, storage: { potcuifeng: true } });
			if (player.canUse(card, target)) {
				await player.useCard({ card, targets: [target] });
			}
		},
		subSkill: {
			round: { charlotte: true, onremove: true },
			effect: {
				charlotte: true,
				audio: "potcuifeng",
				logAudio: () => ["potcuifeng3.mp3", "potcuifeng4.mp3"],
				trigger: { global: "damageBegin1" },
				filter(event, player) {
					return event.card?.storage?.potcuifeng && game.hasPlayer2(current => current.hasHistory("respond", evt => evt.card.name == "sha"));
				},
				forced: true,
				async content(event, trigger, player) {
					const num = game.filterPlayer2().reduce((sum, target) => sum + target.countHistory("respond", evt => evt.card.name == "sha"), 0);
					trigger.num += num;
				},
			},
		},
	},
};

export const translate = {
	pot_zhaoyun: "势赵云",
	pot_zhaoyun_prefix: "势",
	potwuyi: "武翊",
	potwuyi_info: "若你从手牌使用或打出过的基本牌牌名数不小于：1.每轮限一次，你可视为使用一张任意【杀】或【闪】；2.你使用基本牌无次数限制；3.你使用基本牌无距离限制；4.当你获得或失去手牌后，将你的手牌数调整为4。",
	potcuifeng: "摧锋",
	potcuifeng_info: "每轮限两次，每回合结束时，你可视为对当前回合角色使用一张【决斗】且此【决斗】造成伤害+X（X为本回合所有角色打出【杀】的次数）。",
	"#potwuyi1": "年少自仗心胆，扬名岂须待时？",
	"#potwuyi2": "百战征袍不染，枪破万军无还！",
	"#potwuyi3": "海角终有尽，天涯必可及！",
	"#potwuyi4": "勇略已超天下将，再炽心气问天高！",
	"#potwuyi5": "见吾银枪白马，当知胜负已分。",
	"#potwuyi6": "此战胜已在胸，自立不败之地。",
	"#potcuifeng1": "纵对千军万马，云亦独往矣！",
	"#potcuifeng2": "冲阵斩将者，常山赵子龙也！",
	"#potcuifeng3": "凡吾枪所向，必一往无前！",
	"#potcuifeng4": "七破绝境，此枪砥砺更利！",
	"#pot_zhaoyun:die": "吾平生未有败事，岂料今日，…呃…",
};

export const characterTitle = {
	pot_zhaoyun: "毅志弥奋",
};

export const rank = "a";

export const rarity = "epic";
