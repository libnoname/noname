import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	jin_zhangchunhua: {
		sex: "female",
		group: "jin",
		hp: 3,
		skills: ["huishi", "qingleng", "xuanmu"],
		hasHiddenSkill: true,
	},
};

export const skill = {
	huishi: {
		audio: 2,
		trigger: { player: "phaseDrawBegin1" },
		filter(event, player) {
			return ui.cardPile.childElementCount % 10 > 0 && !event.numFixed;
		},
		preHidden: true,
		prompt() {
			return get.prompt("huishi") + "（当前牌堆尾数：" + (ui.cardPile.childElementCount % 10) + "）";
		},
		check(event, player) {
			return ui.cardPile.childElementCount % 10 > 3;
		},
		async content(event, trigger, player) {
			trigger.changeToZero();
			const cards = get.cards(ui.cardPile.childElementCount % 10, true);
			await game.cardsGotoOrdering(cards);
			const num = Math.ceil(cards.length / 2);
			const next = player.chooseToMove("慧识：将" + get.cnNumber(num) + "张牌置于牌堆底并获得其余的牌", true);
			next.set("list", [["牌堆顶的展示牌", cards], ["牌堆底"]]);
			next.set("filterMove", function (from, to, moved) {
				if (moved[0].includes(from) && to == 1) {
					return moved[1].length < _status.event.num;
				}
				return true;
			});
			next.set("filterOk", function (moved) {
				return moved[1].length == _status.event.num;
			});
			next.set("num", num);
			next.set("processAI", function (list) {
				var cards = list[0][1].slice(0).sort(function (a, b) {
					return get.value(b) - get.useful(a);
				});
				return [cards, cards.splice(cards.length - _status.event.num)];
			});
			const result = await next.forResult();
			if (result.moved?.length) {
				const {
					moved: [gain, bottom],
				} = result;
				if (gain.length) {
					await player.gain(gain, "gain2");
				}
				if (bottom.length) {
					await game.cardsGotoPile(bottom);
				}
			}
		},
	},
	qingleng: {
		audio: 2,
		trigger: { global: "phaseJieshuBegin" },
		filter(event, player) {
			const target = event.player;
			return target != player && target.isIn() && !target.storage.nohp && target.hp + target.countCards("h") >= ui.cardPile.childElementCount % 10 && player.countCards("he") > 0 && player.canUse({ name: "sha", nature: "ice" }, target, false);
		},
		async cost(event, trigger, player) {
			event.result = await player
				.chooseCard("he", get.prompt(event.skill, trigger.player), "将一张牌当做冰【杀】对其使用", (card, player, target) => {
					return player.canUse(get.autoViewAs({ name: "sha", nature: "ice" }, [card]), _status.event.target, false);
				})
				.set("target", trigger.player)
				.set("ai", card => {
					if (get.effect(_status.event.target, get.autoViewAs({ name: "sha", nature: "ice" }, [card]), player) <= 0) {
						return false;
					}
					return 6 - get.value(card);
				})
				.setHiddenSkill(event.skill)
				.forResult();
		},
		popup: false,
		preHidden: true,
		async content(event, trigger, player) {
			await player.useCard(get.autoViewAs({ name: "sha", nature: "ice" }, event.cards), event.cards, false, trigger.player, event.name);
			if (!player.getStorage(event.name).includes(trigger.player)) {
				player.markAuto(event.name, [trigger.player]);
				await player.draw();
			}
		},
		intro: { content: "已对$发动过此技能" },
	},
	xuanmu: {
		audio: 2,
		trigger: { player: "showCharacterAfter" },
		forced: true,
		hiddenSkill: true,
		filter(event, player) {
			return event.toShow?.some(i => get.character(i).skills?.includes("xuanmu")) && player != _status.currentPhase;
		},
		async content(event, trigger, player) {
			player.addTempSkill("xuanmu2");
		},
	},
	xuanmu2: {
		trigger: { player: "damageBegin4" },
		forced: true,
		popup: false,
		sourceSkill: "xuanmu",
		async content(event, trigger, player) {
			trigger.cancel();
		},
		ai: {
			effect: {
				target(card, player, target) {
					if (get.tag(card, "damage") && !player.hasSkillTag("jueqing", false, target)) {
						return "zerotarget";
					}
				},
			},
		},
	},
	g_hidden_ai: {
		charlotte: true,
		ai: {
			threaten(player, target) {
				if (get.mode() != "guozhan" && target.isUnseen(2)) {
					return 0.0001;
				}
				return 1;
			},
		},
	},
};

export const translate = {
	jin_zhangchunhua: "晋张春华",
	jin_zhangchunhua_prefix: "晋",
	huishi: "慧识",
	huishi_info: "摸牌阶段，你可以放弃摸牌，改为观看牌堆顶的X张牌，获得其中的一半（向下取整），然后将其余牌置入牌堆底（X为牌堆数量的个位数）。",
	qingleng: "清冷",
	qingleng_info: "一名角色的结束阶段，若其体力值与手牌数之和不小于X，则你可将一张牌当无距离限制的冰【杀】对其使用（X为牌堆数量的个位数）。若这是你本局游戏内首次对其发动此技能，则你摸一张牌。",
	xuanmu: "宣穆",
	xuanmu2: "宣穆",
	xuanmu_info: "锁定技，隐匿技。你于其他角色的回合登场时，防止你受到的伤害直到回合结束。",
	"#huishi1": "你的想法，我已知晓。",
	"#huishi2": "妾身慧眼，已看透太多。",
	"#qingleng1": "冷冷清清，寂落沉沉。",
	"#qingleng2": "冷月葬情，深雪埋伤。",
	"#xuanmu1": "四门穆穆，八面莹澈。",
	"#xuanmu2": "天色澄穆，心明清静。",
	"#jin_zhangchunhua:die": "冷眸残情，孤苦为一人……",
};

export const characterTitle = {
	jin_zhangchunhua: "宣穆皇后",
};

export const rank = "b";

export const rarity = "epic";
