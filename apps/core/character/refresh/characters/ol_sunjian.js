import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	ol_sunjian: {
		sex: "male",
		group: "wu",
		hp: 4,
		maxHp: 5,
		skills: ["gzyinghun", "wulie", "twpolu"],
		isZhugong: true,
	},
};

export const skill = {
	wulie: {
		trigger: { player: "phaseJieshuBegin" },
		audio: 2,
		direct: true,
		limited: true,
		skillAnimation: true,
		animationColor: "wood",
		filter(event, player) {
			return player.hp > 0;
		},
		async content(event, trigger, player) {
			// step 0
			const result = await player
				.chooseTarget([1, player.hp], get.prompt2("wulie"), lib.filter.notMe)
				.set("ai", function (target) {
					var player = _status.event.player;
					if (player.hasUnknown()) {
						return 0;
					}
					if (player.hp - ui.selected.targets.length > 1 + player.countCards("hs", card => player.canSaveCard(card, player))) {
						return get.attitude(player, target);
					}
					return 0;
				})
				.forResult();
			// step 1
			if (result.bool) {
				var targets = result.targets.sortBySeat();
				player.logSkill("wulie", targets);
				player.awakenSkill(event.name);
				await player.loseHp(targets.length);
				while (targets.length) {
					targets[0].addSkill("wulie2");
					targets.shift().addMark("wulie2");
				}
			}
		},
	},
	wulie2: {
		marktext: "烈",
		intro: { name2: "烈", content: "mark" },
		trigger: { player: "damageBegin3" },
		forced: true,
		sourceSkill: "wulie",
		async content(event, trigger, player) {
			trigger.cancel();
			player.removeMark("wulie2", 1);
			if (!player.storage.wulie2) {
				player.removeSkill("wulie2");
			}
		},
	},
	regongji: {
		mod: {
			attackRangeBase(player) {
				if (player.getEquips(3).length > 0 || player.getEquips(4).length > 0) {
					return Infinity;
				}
			},
		},
		locked: false,
		audio: 2,
		enable: "phaseUse",
		usable: 1,
		position: "he",
		filter(event, player) {
			return player.hasCard(function (card) {
				return lib.skill.regongji.filterCard(card);
			}, "eh");
		},
		filterCard(card, player) {
			return get.type(card) != "basic";
		},
		filterTarget(card, player, target) {
			return target != player && target.countDiscardableCards(player, "he") > 0;
		},
		check(card) {
			return 4.5 - get.value(card);
		},
		async content(event, trigger, player) {
			const { target } = event;
			if (target.countDiscardableCards(player, "he") > 0) {
				await player.discardPlayerCard(target, "he", true);
			}
		},
		ai: {
			order: 5,
			result: {
				target(player, target) {
					var att = get.attitude(player, target);
					var nh = target.countCards("h");
					if (att > 0) {
						if (target.getEquip("baiyin") && target.isDamaged() && get.recoverEffect(target, player, player) > 0) {
							if (target.hp == 1 && !target.hujia) {
								return 1.6;
							}
							if (target.hp == 2) {
								return 0.01;
							}
							return 0;
						}
					}
					var es = target.getCards("e");
					var noe = es.length == 0 || target.hasSkillTag("noe");
					var noe2 = es.length == 1 && es[0].name != "tengjia" && get.value(es[0]) <= 0;
					var noh = nh == 0 || target.hasSkillTag("noh");
					if (noh && (noe || noe2)) {
						return 0;
					}
					if (att <= 0 && !target.countCards("he")) {
						return 1.5;
					}
					return -1.5;
				},
			},
			tag: {
				loseCard: 1,
				discard: 1,
			},
		},
	},
};

export const translate = {
	regongji: "弓骑",
	regongji_info: "出牌阶段限一次，你可以弃置一张非基本牌，然后弃置一名其他角色的一张牌。锁定技，当你的装备区内有坐骑牌时，你的攻击范围无限。",
	ol_sunjian: "界孙坚",
	ol_sunjian_prefix: "界",
	wulie: "武烈",
	wulie2: "武烈",
	wulie_info: "限定技，结束阶段，你可以失去任意点体力并指定等量的其他角色。这些角色各获得一枚「烈」。有「烈」的角色受到伤害时，其移去一枚「烈」，然后防止此伤害。",
	"#wulie1": "孙武之后，英烈勇战。",
	"#wulie2": "兴义之中，忠烈之名。",
	"#ol_sunjian:die": "袁术之辈，不可共谋！",
	"#regongji1": "射石饮羽，弦无虚发！",
	"#regongji2": "驭马前行，弓急弦发！",
};

export const characterTitle = {
	ol_sunjian: "忠壮之烈",
};

export const rank = "bm";

export const rarity = "rare";
