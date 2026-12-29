import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	qiaorui: {
		sex: "male",
		group: "qun",
		hp: 4,
		skills: ["dcaishou", "dcsaowei"],
	},
};

export const skill = {
	//桥蕤
	dcaishou: {
		audio: 2,
		trigger: { player: "phaseZhunbeiBegin" },
		filter(event, player) {
			return player.hasCard(card => card.hasGaintag("dcaishou_tag"), "h");
		},
		forced: true,
		locked: false,
		group: ["dcaishou_draw", "dcaishou_lose"],
		subfrequent: ["draw"],
		async content(event, trigger, player) {
			await player.discard(player.getCards("h", card => card.hasGaintag("dcaishou_tag")));

			let len = 0;
			for (const evt of player.getHistory("lose", evt => evt.getParent(2) === event)) {
				len += evt.cards.length;
			}
			if (len > Math.max(0, player.hp) && player.maxHp < 9) {
				await player.gainMaxHp();
			}
		},
		subSkill: {
			draw: {
				audio: "dcaishou",
				trigger: { player: "phaseJieshuBegin" },
				frequent(event, player) {
					return player.maxHp > 1;
				},
				prompt2(event, player) {
					return "摸" + get.cnNumber(player.maxHp) + "张牌，称为“隘”";
				},
				check(event, player) {
					return player.maxHp > 1;
				},
				async content(event, trigger, player) {
					const next = player.draw(player.maxHp);
					next.gaintag.add("dcaishou_tag");
					await next;
				},
			},
			lose: {
				audio: "dcaishou",
				trigger: {
					player: "loseAfter",
					global: ["equipAfter", "addJudgeAfter", "gainAfter", "loseAsyncAfter", "addToExpansionAfter"],
				},
				forced: true,
				locked: false,
				filter(event, player) {
					if (player == _status.currentPhase) {
						return false;
					}
					var evt = event.getl(player);
					if (!evt || !evt.hs || !evt.hs.length || player.hasCard(card => card.hasGaintag("dcaishou_tag"), "h")) {
						return false;
					}
					if (event.name == "lose") {
						for (var i in event.gaintag_map) {
							if (event.gaintag_map[i].includes("dcaishou_tag")) {
								return true;
							}
						}
						return false;
					}
					return player.hasHistory("lose", function (evt) {
						if (event != evt.getParent()) {
							return false;
						}
						for (var i in evt.gaintag_map) {
							if (evt.gaintag_map[i].includes("dcaishou_tag")) {
								return true;
							}
						}
						return false;
					});
				},
				async content(event, trigger, player) {
					player.loseMaxHp();
				},
			},
		},
	},
	dcsaowei: {
		audio: 2,
		trigger: { global: "useCardAfter" },
		filter(event, player) {
			return event.player != player && event.card.name == "sha" && event.targets.length && !event.targets.includes(player) && event.targets.every(current => player.inRange(current) && current.isIn()) && player.hasCard(card => card.hasGaintag("dcaishou_tag"), "h");
		},
		direct: true,
		clearTime: true,
		async content(event, trigger, player) {
			player.addTempSkill("dcsaowei_gain");
			const next = player.chooseToUse();
			next.set("openskilldialog", "扫围：是否将一张“隘”当做【杀】对" + get.translation(trigger.targets) + "使用？");
			next.set("norestore", true);
			next.set("_backupevent", `${event.name}_backup`);
			next.set("custom", {
				add: {},
				replace: { window() {} },
			});
			next.backup(`${event.name}_backup`);
			next.set("targetRequired", true);
			next.set("complexTarget", true);
			next.set("complexSelect", true);
			next.set("filterTarget", function (card, player, target) {
				if (!_status.event.targets.includes(target)) {
					return false;
				}
				return lib.filter.filterTarget.apply(this, arguments);
			});
			next.set("selectTarget", -1);
			next.set("targets", trigger.targets);
			next.set("addCount", false);
			next.set("logSkill", event.name);
			await next;
		},
		ai: { combo: "dcaishou" },
		subSkill: {
			backup: {
				viewAs: { name: "sha" },
				filterCard(card, player) {
					return get.itemtype(card) == "card" && card.hasGaintag("dcaishou_tag");
				},
				position: "h",
				selectCard: 1,
				ai1(card) {
					const player = get.player();
					if (player.isHealthy() && player.hasSkill("dcaishou") && player.countCards("h", card => card.hasGaintag("dcaishou_tag")) == 1) {
						return 0;
					}
					let eff = 0;
					for (const target of get.event().targets || []) {
						eff += get.effect(target, get.autoViewAs({ name: "sha" }, [card]), player, player);
					}
					if (eff > 0) {
						return 6.5 + eff / 10 - get.value(card);
					}
					return 0;
				},
				log: false,
				manualConfirm: true,
			},
			gain: {
				audio: "dcsaowei",
				charlotte: true,
				trigger: { player: "useCardAfter" },
				filter(event, player) {
					return event.skill == "dcsaowei_backup" && player.hasHistory("sourceDamage", evt => evt.card == event.card);
				},
				forced: true,
				popup: false,
				async content(event, trigger, player) {
					const cards = trigger.cards.filterInD();
					if (cards.length > 0) {
						await player.gain(cards, "gain2");
					}
				},
			},
		},
	},
};

export const translate = {
	qiaorui: "桥蕤",
	dcaishou: "隘守",
	dcaishou_tag: "隘",
	dcaishou_info: "①结束阶段，你可以摸X张牌，称为“隘”（X为你的体力上限）。②准备阶段，你弃置所有“隘”，若你以此法弃置的牌数大于体力值且你的体力上限小于9，你加1点体力上限。③当你于回合外失去最后一张“隘”后，你减1点体力上限。",
	dcsaowei: "扫围",
	dcsaowei_info: "当一名其他角色使用【杀】结算结束后，若此牌的目标角色不包含你且均在你的攻击范围内，你可以将一张“隘”当做【杀】对所有目标角色使用。以此法转化的【杀】结算完毕后，若此【杀】造成过伤害，你获得此【杀】对应的实体牌。",
	"#dcaishou1": "某家未闻有一合而破关之将。",
	"#dcaishou2": "凭关而守，敌强又奈何？",
	"#dcsaowei1": "今从王师猎虎，必擒吕布。",
	"#dcsaowei2": "七军围猎，虓虎插翅难逃。",
	"#qiaorui:die": "今兵败城破，唯死而已……",
};

export const characterTitle = {
	qiaorui: "跛夫猎虎",
};

export const rank = "b";

export const rarity = "rare";
