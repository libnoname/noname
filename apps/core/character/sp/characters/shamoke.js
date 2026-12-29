import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	shamoke: {
		sex: "male",
		group: "shu",
		hp: 4,
		skills: ["gzjili"],
		names: "null|null",
	},
};

export const skill = {
	gzjili: {
		mod: {
			aiOrder(player, card, num) {
				if (player.isPhaseUsing() && get.subtype(card) == "equip1" && !get.cardtag(card, "gifts")) {
					var range0 = player.getAttackRange();
					var range = 0;
					var info = get.info(card);
					if (info && info.distance && info.distance.attackFrom) {
						range -= info.distance.attackFrom;
					}
					if (player.getEquip(1)) {
						var num = 0;
						var info = get.info(player.getEquip(1));
						if (info && info.distance && info.distance.attackFrom) {
							num -= info.distance.attackFrom;
						}
						range0 -= num;
					}
					range0 += range;
					if (
						range0 == player.getHistory("useCard").length + player.getHistory("respond").length + 2 &&
						player.countCards("h", function (cardx) {
							return get.subtype(cardx) != "equip1" && player.getUseValue(cardx) > 0;
						})
					) {
						return num + 10;
					}
				}
			},
		},
		trigger: { player: ["useCard", "respond"] },
		frequent: true,
		locked: false,
		preHidden: true,
		onremove(player) {
			player.removeTip("gzjili");
		},
		filter(event, player) {
			let count = player.getHistory("useCard").length + player.getHistory("respond").length;
			player.addTip("gzjili", "蒺藜 " + count, true);
			return count == player.getAttackRange();
		},
		audio: 2,
		async content(event, trigger, player) {
			player.draw(player.getHistory("useCard").length + player.getHistory("respond").length);
		},
		ai: {
			threaten: 1.8,
			effect: {
				target_use(card, player, target, current) {
					let used = target.getHistory("useCard").length + target.getHistory("respond").length;
					if (get.subtype(card) == "equip1" && !get.cardtag(card, "gifts")) {
						if (player != target || !player.isPhaseUsing()) {
							return;
						}
						let range0 = player.getAttackRange();
						let range = 0;
						let info = get.info(card);
						if (info && info.distance && info.distance.attackFrom) {
							range -= info.distance.attackFrom;
						}
						if (player.getEquip(1)) {
							let num = 0;
							let info = get.info(player.getEquip(1));
							if (info && info.distance && info.distance.attackFrom) {
								num -= info.distance.attackFrom;
							}
							range0 -= num;
						}
						range0 += range;
						let delta = range0 - used;
						if (delta < 0) {
							return;
						}
						let num = player.countCards("h", function (card) {
							return (get.cardtag(card, "gifts") || get.subtype(card) != "equip1") && player.getUseValue(card) > 0;
						});
						if (delta == 2 && num > 0) {
							return [1, 3];
						}
						if (num >= delta) {
							return "zeroplayertarget";
						}
					} else if (get.tag(card, "respondShan") > 0) {
						if (current < 0 && used == target.getAttackRange() - 1) {
							if (card.name === "sha") {
								if (!target.mayHaveShan(player, "use")) {
									return;
								}
							} else if (!target.mayHaveShan(player)) {
								return 0.9;
							}
							return [1, (used + 1) / 2];
						}
					} else if (get.tag(card, "respondSha") > 0) {
						if (current < 0 && used == target.getAttackRange() - 1 && target.mayHaveSha(player)) {
							return [1, (used + 1) / 2];
						}
					}
				},
			},
		},
	},
	//新服曹笨
	xinshanjia: {
		init(player, skill) {
			player.addSkill("xinshanjia_count");
		},
		onremove(player, skill) {
			player.removeSkill("xinshanjia_count");
		},
		locked: false,
		mod: {
			aiValue(player, card, num) {
				if ((player.storage.xinshanjia || 0) < 3 && get.type(card) == "equip" && !get.cardtag(card, "gifts")) {
					return num / player.hp;
				}
			},
		},
		audio: "shanjia",
		trigger: {
			player: "phaseUseBegin",
		},
		intro: {
			content: "本局游戏内已失去过#张装备牌",
		},
		frequent: true,
		sync(player) {
			var history = player.actionHistory;
			var num = 0;
			for (var i = 0; i < history.length; i++) {
				for (var j = 0; j < history[i].lose.length; j++) {
					if (history[i].lose[j].getParent().name == "useCard") {
						continue;
					}
					num += history[i].lose[j].cards2.filter(function (card) {
						return get.type(card) == "equip";
					}).length;
				}
			}
			player.storage.xinshanjia = num;
			if (num > 0) {
				player.markSkill("xinshanjia");
			}
		},
		async content(event, trigger, player) {
			await player.draw(3);
			lib.skill.xinshanjia.sync(player);
			const num = 3 - player.storage.xinshanjia;
			let result;
			if (num > 0) {
				result = await player.chooseToDiscard("he", true, num).set("ai", get.disvalue).forResult();
			}
			let bool1 = true,
				bool2 = true;
			if (result?.cards?.length) {
				const cards = result.cards;
				for (let i = 0; i < result.cards.length; i++) {
					var type = get.type(result.cards[i], "trick", result.cards[i].original == "h" ? player : false);
					if (type == "basic") {
						bool1 = false;
					}
					if (type == "trick") {
						bool2 = false;
					}
				}
			}
			if (bool1) {
				player.addTempSkill("xinshanjia_sha", "phaseChange");
			}
			if (bool2) {
				player.addTempSkill("xinshanjia_nodis", "phaseChange");
			}
			if (bool1 && bool2) {
				await player.chooseUseTarget({ name: "sha" }, "是否视为使用一张【杀】？", false);
			}
		},
		ai: {
			threaten: 3,
			noe: true,
			reverseOrder: true,
			skillTagFilter(player) {
				if (player.storage.xinshanjia > 2) {
					return false;
				}
			},
			effect: {
				target(card, player, target) {
					if (player.storage.xinshanjia < 3 && get.type(card) == "equip" && !get.cardtag(card, "gifts")) {
						return [1, 3];
					}
				},
			},
		},
		subSkill: {
			count: {
				forced: true,
				silent: true,
				popup: false,
				trigger: {
					player: "loseEnd",
				},
				filter(event, player) {
					return event.cards2 && event.cards2.length > 0;
				},
				async content(event, trigger, player) {
					lib.skill.xinshanjia.sync(player);
				},
			},
			sha: {
				mark: true,
				charlotte: true,
				intro: { content: "使用【杀】的次数上限+1" },
				mod: {
					cardUsable(card, player, num) {
						if (card.name == "sha") {
							return num + 1;
						}
					},
				},
			},
			nodis: {
				mark: true,
				charlotte: true,
				intro: { content: "使用牌无距离限制" },
				mod: {
					targetInRange: () => true,
				},
			},
		},
	},
};

export const translate = {
	shamoke: "沙摩柯",
	xinshanjia: "缮甲",
	xinshanjia_info: "出牌阶段开始时，你可以摸三张牌，然后弃置3-X张牌(X为你本局游戏内不因使用而失去过的装备牌的数目且至多为3)。若你没有以此法弃置：基本牌，此阶段你使用【杀】的次数上限+1；锦囊牌，此阶段你使用牌无距离限制；基本牌或锦囊牌，你可以视为使用一张【杀】。",
	gzjili: "蒺藜",
	gzjili_info: "当你于一回合内使用或打出第X张牌时，你可以摸X张牌（X为你的攻击范围）。",
	"#gzjili1": "蒺藜骨朵，威震慑敌！",
	"#gzjili2": "看我一招，铁蒺藜骨朵！",
	"#shamoke:die": "五溪蛮夷，不可能输！",
};

export const characterTitle = {
	shamoke: "五溪蛮夷",
};

export const characterIntro = {
	shamoke: "沙摩柯（？－222年），东汉末三国时期五溪蛮首领。汉章武元年（221年）初，为报关羽被东吴杀害之仇，刘备亲自领兵攻孙权，以金锦爵赏诱沙摩柯助战。章武二年（222年），吴大都督陆逊以火攻破刘备，率诸军齐击，汉军四十多个营寨被攻破，沙摩柯在大乱中匹马奔逃，被乱军杀死。",
};

export const rank = "bp";

export const rarity = "epic";
