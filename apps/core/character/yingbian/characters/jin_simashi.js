import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	jin_simashi: {
		sex: "male",
		group: "jin",
		hp: 3,
		maxHp: 4,
		skills: ["taoyin", "yimie", "ruilve", "tairan"],
		hasHiddenSkill: true,
		isZhugong: true,
		names: "司马|师",
	},
};

export const skill = {
	taoyin: {
		audio: 2,
		trigger: { player: "showCharacterAfter" },
		hiddenSkill: true,
		logTarget() {
			return _status.currentPhase;
		},
		filter(event, player) {
			const target = _status.currentPhase;
			return player != target && target?.isAlive() && event.toShow?.some(i => get.character(i).skills?.includes("taoyin"));
		},
		check(event, player) {
			return get.attitude(player, _status.currentPhase) < 0;
		},
		async content(event, trigger, player) {
			const {
				targets: [target],
			} = event;
			target.addTempSkill(event.name + "_effect");
			target.addMark(event.name + "_effect", 2, false);
		},
		ai: { expose: 0.2 },
		subSkill: {
			effect: {
				onremove: true,
				charlotte: true,
				intro: { content: "本回合手牌上限-#" },
				mod: {
					maxHandcard(player, num) {
						return num - player.countMark("taoyin_effect");
					},
				},
			},
		},
	},
	yimie: {
		audio: 2,
		usable: 1,
		preHidden: true,
		trigger: { source: "damageBegin1" },
		filter(event, player) {
			return player != event.player && event.num < event.player.hp;
		},
		check(event, player) {
			if (
				event.player.hasSkillTag("nodamage", null, {
					source: player,
					card: event.card,
					natures: get.natureList(event),
				})
			) {
				return false;
			}
			let tj = player.countCards("hs", function (card) {
					return get.name(card) === "tao" || get.name(card) === "jiu";
				}),
				att = get.attitude(_status.event.player, event.player),
				eff = get.damageEffect(event.player, player, _status.event.player, get.natureList(event)),
				fd = event.player.hasSkillTag("filterDamage", null, {
					player: player,
					card: event.card,
				}),
				hp = player.hp + tj;
			if (player.storage.tairan2) {
				hp -= player.storage.tairan2;
			}
			if (eff <= 0 || fd || att >= -2 || Math.abs(hp) <= 1) {
				return false;
			}
			if (hp > 2 || (eff > 0 && event.player.isLinked() && event.hasNature())) {
				return true;
			}
			return !event.player.countCards("hs") || (event.player.hp > 2 * event.num && !event.player.hasSkillTag("maixie"));
		},
		logTarget: "player",
		async content(event, trigger, player) {
			player.loseHp();
			trigger.player.addTempSkill("yimie2");
			trigger.yimie_num = trigger.player.hp - trigger.num;
			trigger.num = trigger.player.hp;
		},
		ai: {
			damageBonus: true,
			skillTagFilter(player, tag, arg) {
				return arg && arg.target && arg.target.hp > 1 && player.hp > 1 && get.attitude(player, arg.target) < -2;
			},
		},
	},
	yimie2: {
		trigger: { player: "damageEnd" },
		forced: true,
		popup: false,
		charlotte: true,
		sourceSkill: "yimie",
		filter(event, player) {
			return typeof event.yimie_num == "number";
		},
		async content(event, trigger, player) {
			await player.recover(trigger.yimie_num);
		},
	},
	ruilve: {
		audio: 2,
		global: "ruilve2",
		zhuSkill: true,
	},
	ruilve2: {
		enable: "phaseUse",
		discard: false,
		lose: false,
		delay: false,
		line: true,
		log: false,
		prepare(cards, player, targets) {
			targets[0].logSkill("ruilve");
		},
		prompt() {
			var player = _status.event.player;
			var list = game.filterPlayer(function (target) {
				return target != player && target.hasZhuSkill("ruilve", player);
			});
			var str = "将一张具有伤害标签的基本牌或锦囊牌交给" + get.translation(list);
			if (list.length > 1) {
				str += "中的一人";
			}
			return str;
		},
		filter(event, player) {
			if (player.group != "jin") {
				return false;
			}
			if (player.countCards("h", lib.skill.ruilve2.filterCard) == 0) {
				return false;
			}
			return game.hasPlayer(function (target) {
				return target != player && target.hasZhuSkill("ruilve", player) && !target.hasSkill("ruilve3");
			});
		},
		filterCard(card) {
			if (!get.is.damageCard(card)) {
				return false;
			}
			var type = get.type(card);
			return type == "basic" || type == "trick";
		},
		visible: true,
		filterTarget(card, player, target) {
			return target != player && target.hasZhuSkill("ruilve", player) && !target.hasSkill("ruilve3");
		},
		async content(event, trigger, player) {
			player.give(event.cards, event.target);
			event.target.addTempSkill("ruilve3", "phaseUseEnd");
		},
		ai: {
			expose: 0.3,
			order: 1,
			result: {
				target: 5,
			},
		},
	},
	ruilve3: {},
	tairan: {
		audio: 2,
		trigger: { player: "phaseJieshuBegin" },
		forced: true,
		preHidden: true,
		filter(event, player) {
			return player.hp < player.maxHp || player.countCards("h") < player.maxHp;
		},
		async content(_event, _trigger, player) {
			player.addSkill("tairan2");
			if (!player.storage.tairan2) {
				player.storage.tairan2 = 0;
			}
			const num = player.maxHp - player.hp;
			if (num > 0) {
				player.storage.tairan2 = num;
				await player.recover({ num });
			}
			if (player.countCards("h") >= player.maxHp) {
				return;
			}
			const next = player.drawTo(player.maxHp);
			next.gaintag = ["tairan"];
			await next;
		},
	},
	tairan2: {
		mod: {
			aiOrder(player, card, num) {
				if (card.hasGaintag && card.hasGaintag("tairan")) {
					return 10 * num;
				}
			},
			aiValue(player, card, num) {
				if (card.hasGaintag && card.hasGaintag("tairan")) {
					if (card.name !== "wuxie" && (get.type(card) === "basic" || get.type(card, "trick") === "trick")) {
						return num / 64;
					}
					return num / 8;
				}
			},
			aiUseful(player, card, num) {
				return lib.skill.tairan2.mod.aiValue.apply(this, arguments);
			},
		},
		audio: "tairan",
		trigger: { player: "phaseUseBegin" },
		charlotte: true,
		forced: true,
		onremove: true,
		sourceSkill: "tairan",
		async content(_event, _trigger, player) {
			const map = player.storage.tairan2;
			if (map > 0) {
				player.loseHp(map);
			}
			const hs = player.getCards("h", card => card.hasGaintag("tairan"));
			if (hs.length) {
				player.discard({ cards: hs });
			}
			player.removeSkill("tairan2");
		},
	},
};

export const translate = {
	jin_simashi: "晋司马师",
	jin_simashi_prefix: "晋",
	taoyin: "韬隐",
	taoyin_info: "隐匿技，当你登场后，若当前回合角色存在且不是你，则你可令该角色本回合的手牌上限-2。",
	yimie: "夷灭",
	yimie2: "夷灭",
	yimie_info: "每回合限一次，当你对其他角色造成伤害时，若伤害值X小于Y，则你可失去1点体力，将伤害值改为Y。此伤害结算结束后，其回复(Y-X)点体力（Y为其体力值）。",
	ruilve: "睿略",
	ruilve2: "睿略",
	ruilve_info: "主公技，其他晋势力角色的出牌阶段限一次，该角色可以将一张带有伤害标签的基本牌或锦囊牌交给你。",
	tairan: "泰然",
	tairan2: "泰然",
	tairan_info: "锁定技，结束阶段，你将体力回复至体力上限，并将手牌摸至体力上限（称为“泰然”牌）。然后你的下一个出牌阶段开始时，你失去上一次以此法回复的体力值的体力，弃置所有“泰然”牌。",
	"#taoyin1": "司马氏善谋、善忍，善置汝于绝境！",
	"#taoyin2": "隐忍数载，亦不坠青云之志！",
	"#yimie1": "汝大逆不道，当死无赦！",
	"#yimie2": "斩草除根，灭其退路！",
	"#ruilve1": "司马当兴，其兴在吾。",
	"#ruilve2": "吾承父志，故知军事、通谋略。",
	"#tairan1": "撼山易，撼我司马氏难。",
	"#tairan2": "云卷云舒，处之泰然。",
	"#jin_simashi:die": "子上，这是为兄给你打下的江山……",
};

export const characterTitle = {
	jin_simashi: "晋景王",
};

export const rank = "b";

export const rarity = "epic";
