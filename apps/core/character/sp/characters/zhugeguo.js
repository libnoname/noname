import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	zhugeguo: {
		sex: "female",
		group: "shu",
		hp: 3,
		skills: ["qirang", "yuhua"],
		names: "诸葛|果",
		clans: ["琅琊诸葛氏"],
	},
};

export const skill = {
	qirang: {
		audio: 2,
		trigger: { player: "useCardAfter" },
		frequent: true,
		filter(event, player) {
			return get.type(event.card) == "equip";
		},
		async content(event, trigger, player) {
			const card = get.cardPile(function (card) {
				return get.type(card, "trick") == "trick";
			});
			if (card) {
				const next = player.gain(card, "gain2");
				if (get.type(card) == "trick") {
					next.gaintag.add("qirang");
				} else {
					player.addMark("qirang_mark", 1, false);
					player.addTempSkill("qirang_mark", { player: "phaseBegin" });
				}
				await next;
			}
		},
		ai: {
			effect: {
				target(card, player, target, current) {
					if (get.type(card) == "equip" && !get.cardtag(card, "gifts")) {
						return [1, 3];
					}
				},
			},
			threaten: 1.3,
		},
		group: "qirang_use",
		subSkill: {
			mark: {
				charlotte: true,
				onremove(player) {
					var evt = _status.event;
					if (evt.name != "phase") {
						evt = evt.getParent("phase");
					}
					if (evt && evt.player == player) {
						if (!evt.qirang_num) {
							evt.qirang_num = 0;
						}
						evt.qirang_num += player.storage.qirang_mark;
					}
					delete player.storage.qirang_mark;
				},
				intro: {
					content: "下回合发动〖羽化〗时卜算量+#",
				},
			},
			use: {
				audio: "qirang",
				trigger: { player: "useCard2" },
				direct: true,
				filter(event, player) {
					if (get.type(event.card) != "trick") {
						return false;
					}
					if (!event.targets || event.targets.length != 1) {
						return false;
					}
					var info = get.info(event.card);
					if (info.allowMultiple == false) {
						return false;
					}
					if (
						!player.hasHistory("lose", function (evt) {
							if ((evt.relatedEvent || evt.getParent()) != event) {
								return false;
							}
							for (var i in evt.gaintag_map) {
								if (evt.gaintag_map[i].includes("qirang")) {
									return true;
								}
							}
							return false;
						})
					) {
						return false;
					}
					if (!info.multitarget) {
						if (
							game.hasPlayer(function (current) {
								return !event.targets.includes(current) && lib.filter.targetEnabled2(event.card, player, current) && lib.filter.targetInRange(event.card, player, current);
							})
						) {
							return true;
						}
					}
					return false;
				},
				async content(event, trigger, player) {
					const prompt2 = "为" + get.translation(trigger.card) + "增加一个目标";
					const result = await player
						.chooseTarget(get.prompt("qirang"), function (card, player, target) {
							var player = _status.event.player;
							if (_status.event.targets.includes(target)) {
								return false;
							}
							return lib.filter.targetEnabled2(_status.event.card, player, target) && lib.filter.targetInRange(_status.event.card, player, target);
						})
						.set("prompt2", prompt2)
						.set("ai", function (target) {
							var trigger = _status.event.getTrigger();
							var player = _status.event.player;
							return get.effect(target, trigger.card, player, player) * (_status.event.targets.includes(target) ? -1 : 1);
						})
						.set("targets", trigger.targets)
						.set("card", trigger.card)
						.forResult();
					if (result.bool) {
						if (!event.isMine() && !event.isOnline()) {
							await game.delayx();
						}
						event.targets = result.targets;
					} else {
						event.finish();
						return;
					}
					if (event.targets) {
						player.logSkill("qirang_use", event.targets);
						trigger.targets.addArray(event.targets);
					}
				},
			},
		},
	},
	yuhua: {
		trigger: { player: ["phaseZhunbeiBegin", "phaseJieshuBegin"] },
		forced: true,
		audio: 2,
		async content(event, trigger, player) {
			let num = 1,
				evt = trigger.getParent();
			if (evt.qirang_num) {
				num += evt.qirang_num;
			}
			const result = await player.chooseToGuanxing(Math.min(5, num)).set("prompt", "观星：点击或拖动将牌移动到牌堆顶或牌堆底").forResult();
			if ((!result.bool || !result.moved[0].length) && event.triggername == "phaseZhunbeiBegin") {
				player.addTempSkill("guanxing_fail");
			}
		},
		mod: {
			ignoredHandcard(card, player) {
				if (get.type(card) != "basic") {
					return true;
				}
			},
			cardDiscardable(card, player, name) {
				if (name == "phaseDiscard" && get.type(card) != "basic") {
					return false;
				}
			},
		},
		ai: {
			guanxing: true,
		},
	},
};

export const translate = {
	zhugeguo: "诸葛果",
	yuhua: "羽化",
	yuhua_info: "锁定技。①你的非基本牌不计入手牌上限。②准备阶段和结束阶段开始时，你卜算1。",
	qirang: "祈禳",
	qirang_info: `当你使用装备牌结算后，你可获得牌堆中的一张锦囊牌。若此牌为：普通锦囊牌，则当你使用此“祈禳”牌选择唯一目标后，可为此牌增加一个目标；延时锦囊牌，则你下回合发动${get.poptip("yuhua")}时的卜算量+1（至多为5）。`,
	"#qirang1": "集母亲之智，效父亲之法，祈以七星。",
	"#qirang2": "仙甲既来，岂无仙术乎。",
	"#yuhua1": "此乃仙人之物，不可轻弃。",
	"#yuhua2": "凤羽飞烟，乘化仙尘。",
	"#zhugeguo:die": "方生方死，方死方生……",
};

export const characterTitle = {
	zhugeguo: "凤阁乘烟",
};

export const characterIntro = {
	zhugeguo: "诸葛果，为《历代神仙通鉴》中诸葛亮女儿的名字，《历代神仙通鉴》记录从上古到明代的神仙历史，因此诸葛果不见于任何史书。成都西南有朝真观，即乘烟观。相传，诸葛果在这里修行后成仙升天。",
};

export const rank = "bm";

export const rarity = "epic";
