import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	sp_machao: {
		sex: "male",
		group: "qun",
		hp: 4,
		skills: ["olzhuiji", "ol_shichou"],
	},
};

export const skill = {
	//群马超
	olzhuiji: {
		mod: {
			globalFrom(from, to) {
				if (from.hp >= to.hp) {
					return -Infinity;
				}
			},
		},
		audio: "zhuiji",
		trigger: { player: "useCardToPlayered" },
		filter(event, player) {
			return event.card.name == "sha" && event.target.countCards("he") > 0 && get.distance(player, event.target) == 1;
		},
		forced: true,
		logTarget: "target",
		async content(event, trigger, player) {
			const target = trigger.target;
			event.target = target;
			let result;
			if (target.countCards("e") == 0) {
				event._result = { index: 0 };
				result = event._result;
			} else {
				result = await target
					.chooseControl()
					.set("choiceList", ["弃置一张牌", "重铸装备区的所有牌"])
					.set("ai", function (card) {
						var min = Infinity,
							equ = 0,
							es = player.getCards("e"),
							hs = player.getCards("he");
						for (var i of hs) {
							var val = get.value(i);
							min = Math.min(min, val);
							if (es.includes(i)) {
								equ += val;
							}
						}
						equ /= es.length;
						if (min < equ - 1) {
							return 0;
						}
						return 1;
					})
					.forResult();
			}
			if (result.index == 0) {
				await target.chooseToDiscard("he", true);
			} else {
				await target.recast(target.getCards("e", lib.filter.cardRecastable));
			}
		},
	},
	//OL马超
	ol_shichou: {
		audio: 2,
		trigger: { player: "useCard2" },
		filter(event, player) {
			return event.card && event.card.name == "sha";
		},
		direct: true,
		async content(event, trigger, player) {
			const num = player.getDamagedHp() + 1;
			const result = await player
				.chooseTarget("是否发动【誓仇】？", "为" + get.translation(trigger.card) + "添加至多" + get.cnNumber(num) + "个目标", [1, num], function (card, player, target) {
					var evt = _status.event.getTrigger();
					return target != player && !evt.targets.includes(target) && lib.filter.targetEnabled2(evt.card, player, target) && lib.filter.targetInRange(evt.card, player, target);
				})
				.set("ai", function (target) {
					return get.effect(target, _status.event.getTrigger().card, _status.event.player);
				})
				.forResult();
			if (result.bool && result.targets && result.targets.length) {
				const targets = result.targets;
				player.logSkill("ol_shichou", targets);
				player.line(targets, trigger.card.nature);
				trigger.targets.addArray(targets);
			}
		},
	},
	dc_olshichou: {
		audio: "ol_shichou",
		trigger: { player: "useCard2" },
		filter(event, player) {
			return (
				event.card &&
				event.card.name == "sha" &&
				player.isDamaged() &&
				game.hasPlayer(function (current) {
					return !event.targets.includes(current) && lib.filter.filterTarget(event.card, player, current);
				})
			);
		},
		direct: true,
		async content(event, trigger, player) {
			const num = Math.min(
				player.getDamagedHp(),
				game.countPlayer(function (current) {
					return !trigger.targets.includes(current) && lib.filter.filterTarget(trigger.card, player, current);
				})
			);
			const next = player.chooseTarget("是否发动【誓仇】，令至多" + get.cnNumber(num) + "名其他角色也成为此【杀】的目标？", [1, num], function (card, player, target) {
				var evt = _status.event.getTrigger();
				return target != player && !evt.targets.includes(target) && lib.filter.targetEnabled2(evt.card, player, target) && lib.filter.targetInRange(evt.card, player, target);
			});
			next.ai = function (target) {
				return get.effect(target, { name: "sha" }, _status.event.player);
			};
			const result = await next.forResult();
			if (result.bool && result.targets && result.targets.length) {
				const targets = result.targets;
				player.logSkill("dc_olshichou", targets);
				player.line(targets, trigger.card.nature);
				trigger.targets.addArray(targets);
				trigger.ol_shichou = true;
				player.addTempSkill("ol_shichou2");
			}
		},
	},
	ol_shichou2: {
		charlotte: true,
		trigger: { player: "useCardAfter" },
		sourceSkill: "ol_shichou",
		filter(event, player) {
			return (
				event.ol_shichou &&
				!player.getHistory("sourceDamage", function (evt) {
					return evt.card == event.card;
				}).length &&
				event.cards.filterInD().length > 0
			);
		},
		forced: true,
		popup: false,
		async content(event, trigger, player) {
			player.gain({ cards: trigger.cards.filterInD(), animate: "gain2" });
		},
	},
	zhuiji: {
		audio: 2,
		mod: {
			globalFrom(from, to) {
				if (from.hp >= to.hp) {
					return -Infinity;
				}
			},
		},
	},
	oldcihuai: {
		audio: "cihuai",
		trigger: { player: "phaseUseBegin" },
		filter(event, player) {
			return player.countCards("h") > 0;
		},
		check(event, player) {
			return !player.countCards("h", "sha");
		},
		async content(event, trigger, player) {
			player.showHandcards();
			if (!player.hasCards("h", "sha")) {
				player.addTempSkill("oldcihuai2");
			}
		},
	},
	oldcihuai2: {
		group: "oldcihuai3",
		prompt: "视为使用一张杀",
		enable: "chooseToUse",
		viewAs: { name: "sha", isCard: true },
		sourceSkill: "oldcihuai",
		filterCard() {
			return false;
		},
		selectCard: -1,
		ai: {
			presha: true,
			respondSha: true,
		},
	},
	oldcihuai3: {
		trigger: {
			player: ["loseAfter"],
			global: ["equipAfter", "addJudgeAfter", "gainAfter", "loseAsyncAfter", "addToExpansionAfter", "die"],
		},
		silent: true,
		firstDo: true,
		sourceSkill: "oldcihuai",
		filter(event, player) {
			if (event.name == "die") {
				return true;
			}
			var evt = event.getl(player);
			return evt && evt.hs && evt.hs.length > 0;
		},
		async content(event, trigger, player) {
			player.removeSkill("oldcihuai2");
		},
	},
	cihuai: {
		trigger: { player: "phaseUseBegin" },
		direct: true,
		filter(event, player) {
			return player.countCards("h", "sha") == 0;
		},
		async content(event, trigger, player) {
			const result = await player
				.chooseTarget(get.prompt2("cihuai"), function (card, player, target) {
					return player.canUse({ name: "sha", isCard: true }, target);
				})
				.set("ai", function (target) {
					var player = _status.event.player;
					return get.effect(target, { name: "sha", isCard: true }, player, player);
				})
				.forResult();
			if (result.bool) {
				player.logSkill("cihuai");
				await player.showHandcards();
				await player.useCard({ name: "sha", isCard: true }, result.targets);
			}
		},
		ai: {
			expose: 0.2,
		},
	},
};

export const translate = {
	sp_machao: "SP马超",
	sp_machao_prefix: "SP",
	ol_shichou: "誓仇",
	ol_shichou_info: "当你使用【杀】时，你可以令至多X+1名角色也成为此【杀】的目标（X为你已损失的体力值）。",
	dc_olshichou: "誓仇",
	dc_olshichou_info: "当你使用【杀】时，你可以令至多X名角色也成为此【杀】的目标。此牌结算结束后，若你未因【杀】造成过伤害，则你获得此【杀】（X为你已损失的体力值）。",
	zhuiji: "追击",
	zhuiji_info: "锁定技，你与体力值不大于你的角色的距离视为1。",
	oldcihuai: "刺槐",
	oldcihuai2: "刺槐",
	oldcihuai_info: "出牌阶段开始时，你可以展示手牌。若其中没有【杀】，则当你于此阶段内手牌数变化之前/有角色死亡之前需要使用【杀】时，你可以使用无对应实体牌的【杀】。",
	cihuai: "刺槐",
	cihuai_info: "出牌阶段开始时，若你的手牌中没有【杀】，则你可以展示你的手牌，视为对一名角色使用一张【杀】。",
	olzhuiji: "追击",
	olzhuiji_info: "锁定技。①你至体力值不大于你的角色的距离为1。②当你使用【杀】指定距离为1的角色为目标后，你令其选择一项：⒈弃置一张牌。⒉重铸装备区内的所有牌。",
	"#zhuiji1": "贼子休走！西凉马超在此！",
	"#zhuiji2": "斩尽杀绝，方解我恨！",
	"#ol_shichou1": "灭族之恨，不共戴天！",
	"#ol_shichou2": "休想跑！",
	"#sp_machao:die": "西凉，回不去了……",
};

export const characterTitle = {
	sp_machao: "西凉的猛狮",
};

export const rank = "b";

export const rarity = "rare";
