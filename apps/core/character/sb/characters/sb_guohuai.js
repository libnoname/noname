import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	sb_guohuai: {
		sex: "male",
		group: "wei",
		hp: 4,
		skills: ["sbjingce"],
	},
};

export const skill = {
	//谋郭淮
	sbjingce: {
		init(player) {
			player.storage.sbjingceCount = 0;
		},
		audio: 9,
		trigger: { player: "phaseEnd" },
		filter(event, player) {
			return player.countExpansions("sbjingce_expansions");
		},
		locked: true,
		logAudio: index => (typeof index === "number" ? `sbjingce${index}.mp3` : 2),
		async cost(event, trigger, player) {
			const cards = player.getExpansions("sbjingce_expansions");
			const gainMap = new Map();
			let i = 0;
			while (true) {
				if (gainMap.size >= 3) {
					break;
				}
				const dialog = ["请选择一张牌预测（按取消重置预测）", [cards, "card"]];
				const next = player
					.chooseButton({
						createDialog: dialog,
						filterButton(button) {
							return !get.event().gainMap.has(button.link);
						},
					})
					.set("gainMap", gainMap);
				const { links, bool } = await next.forResult();
				if (bool) {
					const { control } = await player
						.chooseControl({ controls: ["被一名角色获得", "不被任何角色获得"] })
						.set("prompt", `预测${get.translation(links[0])}的去向`)
						.set("ai", () => {
							const { controls } = get.event();
							return controls.randomGet();
						})
						.forResult();
					i++;
					if (control === "被一名角色获得") {
						const {
							targets: [target],
						} = await player
							.chooseTarget({ prompt: `预测${get.translation(links[0])}被谁获得`, forced: true })
							.set("ai", target => {
								return Math.random();
							})
							.forResult();
						gainMap.set(links[0], [target, i]);
					} else {
						gainMap.set(links[0], ["none", i]);
					}
				} else {
					gainMap.clear();
				}
			}
			event.result = {
				bool: true,
				cost_data: gainMap,
			};
		},
		async content(event, trigger, player) {
			const { cost_data: gainMap } = event;
			player.storage[event.name] = gainMap;
			const cards = Array.from(gainMap.keys());
			const cardPile = ui.cardPile.childNodes;
			for (const [index, card] of cards.entries()) {
				const next = player.lose({ cards: [card], position: ui.cardPile });
				next.insert_index = () => {
					const { length } = cardPile;
					const num = Math.min(3 * (index + 1) - 1, length);
					return ui.cardPile.childNodes[num];
				};
				await next;
			}
		},
		group: ["sbjingce_expansions", "sbjingce_check"],
		subSkill: {
			expansions: {
				audio: ["sbjingce1.mp3", "sbjingce2.mp3"],
				trigger: { player: "phaseBegin" },
				mark: true,
				intro: {
					content: "expansion",
					markcount: "expansion",
				},
				filter(event, player) {
					return !player.countExpansions("sbjingce_expansions");
				},
				forced: true,
				async content(event, trigger, player) {
					const { sbjingce: storage } = player.storage;
					if (storage) {
						delete player.storage.sbjingce;
						while (true) {
							if (storage.size === 0) {
								break;
							}
							const index = Array.from(storage.keys())[0];
							const arr = storage.get(index);
							if (arr[0] === "none") {
								player.storage.sbjingceCount++;
								player.logSkill("sbjingce", null, null, null, player.storage.sbjingceCount >= 6 ? [get.rand(7, 8)] : [get.rand(3, 4)]);
								await player.draw(arr[1]);
							}
							storage.delete(index);
						}
					}
					const cards = get.cards(3);
					const next = player.addToExpansion({ cards, source: player, animate: "draw" });
					next.gaintag.add("sbjingce_expansions");
					await next;
				},
			},
			check: {
				trigger: { global: ["equipAfter", "addJudgeAfter", "gainAfter", "addToExpansionAfter"] },
				forced: true,
				popup: false,
				filter(event, player) {
					const { sbjingce: storage } = player.storage;
					if (!storage) {
						return false;
					}
					const cards = [];
					cards.addArray(event.cards);
					for (const card of cards) {
						if (storage.has(card)) {
							return true;
						}
					}
				},
				async content(event, trigger, player) {
					const { sbjingce: storage } = player.storage;
					const cards = [];
					cards.addArray(trigger.cards);
					for (const card of cards) {
						if (storage.has(card)) {
							if (storage.get(card)[0] === trigger.player) {
								player.storage.sbjingceCount++;
								player.logSkill("sbjingce", null, null, null, player.storage.sbjingceCount >= 6 ? [get.rand(7, 8)] : [get.rand(3, 4)]);
								await player.draw(storage.get(card)[1]);
							} else {
								player.logSkill("sbjingce", null, null, null, player.storage.sbjingceCount >= 7 ? [9] : [get.rand(5, 6)]);
								player.storage.sbjingceCount = 0;
							}
							storage.delete(card);
						}
					}
				},
			},
		},
	},
};

export const translate = {
	sb_guohuai: "谋郭淮",
	sb_guohuai_prefix: "谋",
	sbjingce: "精策",
	sbjingce_info: "锁定技，回合开始时，若你的武将牌上没有“精策”牌，则你清除未验证的预测记录，然后将牌堆顶的三张牌置于你的武将牌上，称为“精策”牌。回合结束时，你预测将获得这些“精策”牌的角色（或预测这些“精策”牌不被任何角色获得），然后根据预测顺序将这些牌分别置为牌堆顶的第三/六/九张牌（若牌堆剩余牌数不足，则将无法达到的牌按预测顺序置于牌堆底）。若你预测正确，则你分别摸1/2/3张牌。",
	"#sbjingce1": "料敌取胜，于吾不过易事。",
	"#sbjingce2": "思我之薄弱，知敌之计谋。",
	"#sbjingce3": "此地必受强攻，当再加以防御。",
	"#sbjingce4": "幸吾早有防备，不致此战有失。",
	"#sbjingce5": "诸葛亮神机妙算，吾不及也。",
	"#sbjingce6": "大局未定，何困于一时胜负。",
	"#sbjingce7": "哼，蜀军惯用此计，吾等安座则已。",
	"#sbjingce8": "哈哈哈，若长此以往，蜀贼可平。",
	"#sbjingce9": "可恶，老贼坏我大事。",
	"#sb_guohuai:die": "五子哀母，不惜其身，淮又安能坐视。",
};

export const characterTitle = {
	sb_guohuai: "垂问秦雍",
};

export const rank = "bm";

export const rarity = "rare";
