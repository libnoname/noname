import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	ol_xiahouyuan: {
		sex: "male",
		group: "wei",
		hp: 4,
		skills: ["xinshensu", "shebian"],
		names: "夏侯|渊",
	},
};

export const skill = {
	shebian: {
		audio: 2,
		trigger: { player: "turnOverEnd" },
		check(event, player) {
			return player.canMoveCard(true, true);
		},
		filter(event, player) {
			return player.canMoveCard(null, true);
		},
		async content(event, trigger, player) {
			await player.moveCard().set("nojudge", true);
		},
	},
	rexianzhen: {
		audio: 2,
		enable: "phaseUse",
		usable: 1,
		filterTarget(card, player, target) {
			return player.canCompare(target);
		},
		filter(event, player) {
			return player.countCards("h") > 0;
		},
		async content(event, trigger, player) {
			// step 0
			const target = event.target;
			const result = await player.chooseToCompare(target).forResult();
			// step 1
			if (result.player && get.name(result.player, player) == "sha") {
				player.addTempSkill("rexianzhen4");
			}
			if (result.bool) {
				player.storage[event.name] = target;
				player.addTempSkill(event.name + 2);
			} else {
				player.addTempSkill(event.name + 3);
			}
		},
		ai: {
			order(name, player) {
				var cards = player.getCards("h");
				if (player.countCards("h", "sha") == 0) {
					return 1;
				}
				for (var i = 0; i < cards.length; i++) {
					if (cards[i].name != "sha" && get.number(cards[i]) > 11 && get.value(cards[i]) < 7) {
						return 9;
					}
				}
				return get.order({ name: "sha" }) - 1;
			},
			result: {
				player(player) {
					if (player.countCards("h", "sha") > 0) {
						return 0;
					}
					var num = player.countCards("h");
					if (num > player.hp) {
						return 0;
					}
					if (num == 1) {
						return -2;
					}
					if (num == 2) {
						return -1;
					}
					return -0.7;
				},
				target(player, target) {
					var num = target.countCards("h");
					if (num == 1) {
						return -1;
					}
					if (num == 2) {
						return -0.7;
					}
					return -0.5;
				},
			},
			threaten: 1.3,
		},
	},
	rexianzhen2: {
		charlotte: true,
		mod: {
			targetInRange(card, player, target) {
				if (target == player.storage.rexianzhen) {
					return true;
				}
			},
			cardUsableTarget(card, player, target) {
				if (target == player.storage.rexianzhen) {
					return true;
				}
			},
		},
		ai: {
			unequip: true,
			skillTagFilter(player, tag, arg) {
				if (arg.target != player.storage.rexianzhen) {
					return false;
				}
			},
		},
	},
	rexianzhen3: {
		charlotte: true,
		mod: {
			cardEnabled(card) {
				if (card.name == "sha") {
					return false;
				}
			},
		},
	},
	rexianzhen4: {
		mod: {
			ignoredHandcard(card, player) {
				if (get.name(card) == "sha") {
					return true;
				}
			},
			cardDiscardable(card, player, name) {
				if (name == "phaseDiscard" && get.name(card) == "sha") {
					return false;
				}
			},
		},
	},
};

export const translate = {
	rexianzhen: "陷阵",
	rexianzhen_info: "出牌阶段限一次，你可以和一名其他角色拼点。若你赢，你本回合内对其使用牌没有次数和距离限制且无视其防具。若你没赢，你本回合内不能使用【杀】。若你以此法失去的拼点牌为【杀】，则你的【杀】不计入本回合的手牌上限。",
	ol_xiahouyuan: "界夏侯渊",
	ol_xiahouyuan_prefix: "界",
	shebian: "设变",
	shebian_info: "当你的武将牌翻面后，你可以移动场上的一张装备牌。",
	"#shebian1": "随机应变，临机设变！",
	"#shebian2": "设变力战，虏敌千万！",
	"#ol_xiahouyuan:die": "我的速度，还是不够……",
	"#rexianzhen1": "陷阵之志，有死无生！",
	"#rexianzhen2": "攻则破城，战则克敌。",
	"#shensu1_ol_xiahouyuan1": "健步如飞，破敌不备！",
	"#shensu1_ol_xiahouyuan2": "奔逸绝尘，不留踪影！",
};

export const characterTitle = {
	ol_xiahouyuan: "疾行的猎豹",
};

export const rank = "bp";

export const rarity = "rare";
