import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	key_shiroha: {
		sex: "female",
		group: "key",
		hp: 3,
		skills: ["shiroha_yuzhao", "shiroha_guying", "shiroha_jiezhao"],
		names: "鸣濑|白羽",
	},
};

export const skill = {
	//鸣濑白羽
	shiroha_yuzhao: {
		trigger: {
			global: "phaseBefore",
			player: "enterGame",
		},
		forced: true,
		charlotte: true,
		filter(event, player) {
			return event.name != "phase" || game.phaseNumber == 0;
		},
		async content(event, trigger, player) {
			const next = player.addToExpansion(get.cards(game.countGroup()), "draw");
			next.gaintag.add("shiroha_yuzhao");
			await next;
		},
		marktext: "兆",
		intro: {
			markcount: "expansion",
			mark(dialog, content, player) {
				content = player.getExpansions("shiroha_yuzhao");
				if (content && content.length) {
					if (player == game.me || player.isUnderControl()) {
						dialog.addAuto(content);
					} else {
						return "共有" + get.cnNumber(content.length) + "张牌";
					}
				}
			},
			content(content, player) {
				content = player.getExpansions("shiroha_yuzhao");
				if (content && content.length) {
					if (player == game.me || player.isUnderControl()) {
						return get.translation(content);
					}
					return "共有" + get.cnNumber(content.length) + "张牌";
				}
			},
		},
		group: "shiroha_yuzhao_umi",
	},
	shiroha_yuzhao_umi: {
		trigger: { global: "phaseBegin" },
		forced: true,
		filter(event, player) {
			return player.getExpansions("shiroha_yuzhao").length > 0 && get.distance(event.player, player) <= 1;
		},
		async content(event, trigger, player) {
			const num = game.countGroup();
			const next = player.addToExpansion(get.cards(num));
			next.gaintag.add("shiroha_yuzhao");
			await next;

			const moveResult = await player
				.chooseToMove()
				.set("prompt", "预兆：将" + get.cnNumber(num) + "张牌置于牌堆顶")
				.set("num", num)
				.set("forced", true)
				.set("filterOk", moved => moved[1].length == _status.event.num)
				.set("filterMove", (from, to, moved) => {
					if (to != 1) {
						return true;
					}
					return moved[1].length < _status.event.num;
				})
				.set("list", [[get.translation(player) + "（你）的“兆”", player.getExpansions("shiroha_yuzhao")], ["牌堆顶"]])
				.set("processAI", list => {
					const cards = list[0][1],
						cards2 = cards.randomRemove(_status.event.num);
					return [cards, cards2];
				})
				.forResult();

			if (moveResult && moveResult.bool) {
				const cards = moveResult.moved[1];
				player.lose(cards, ui.cardPile, "insert");
			}
			game.updateRoundNumber();
		},
	},
	shiroha_guying: {
		derivation: "shiroha_guying_rewrite",
		trigger: {
			player: "damageBegin3",
			source: "damageBegin1",
		},
		filter(event, player, name) {
			if (!player.storage.shiroha_jiezhao && player.hasSkill("shiroha_guying_temp")) {
				return false;
			}
			if (name == "damageBegin3") {
				return true;
			}
			return player != event.player;
		},
		locked(skill, player) {
			if (!player || !player.storage.shiroha_jiezhao) {
				return true;
			}
			return false;
		},
		async cost(event, trigger, player) {
			const num = event.triggername == "damageBegin3" ? -1 : 1;

			if (player.storage.shiroha_jiezhao || !player.hasSkill("shiroha_guying")) {
				const promptText = num > 0 ? get.prompt("shiroha_guying", trigger.player) : get.prompt("shiroha_guying");
				const prompt2 = num > 0 ? "进行判定。若判定结果为黑色，则即将对其造成的伤害+1" : "进行判定。若判定结果为红色，则即将受到的伤害-1";

				event.result = await player.chooseBool(promptText, prompt2).forResult();
			} else {
				event.result = { bool: true };
			}
		},
		async content(event, trigger, player) {
			const num = event.triggername == "damageBegin3" ? -1 : 1;
			player.addTempSkill("shiroha_guying_temp");

			const result = await player
				.judge(card => (get.color(card) == (num > 0 ? "black" : "red") ? 2 : 0))
				.set("judge2", result => (result.bool ? true : false))
				.forResult();

			if (result.bool) {
				trigger.num += num;
			}
		},
	},
	shiroha_guying_temp: { charlotte: true },
	shiroha_jiezhao: {
		trigger: { global: "judge" },
		filter(event, player) {
			return player.getExpansions("shiroha_yuzhao").length && event.player.isIn();
		},
		async cost(event, trigger, player) {
			const list = player.getExpansions("shiroha_yuzhao");
			const result = await player
				.chooseButton([get.translation(trigger.player) + "的" + (trigger.judgestr || "") + "判定为" + get.translation(trigger.player.judging[0]) + "，" + get.prompt(event.skill), list, "hidden"], function (button) {
					let card = button.link;
					let trigger = _status.event.getTrigger();
					let player = _status.event.player;
					let judging = _status.event.judging;
					let result = trigger.judge(card) - trigger.judge(judging);
					let attitude = get.attitude(player, trigger.player);
					return result * attitude;
				})
				.set("judging", trigger.player.judging[0])
				.set("filterButton", button => {
					let player = _status.event.player;
					let card = button.link;
					let mod2 = game.checkMod(card, player, "unchanged", "cardEnabled2", player);
					if (mod2 != "unchanged") {
						return mod2;
					}
					let mod = game.checkMod(card, player, "unchanged", "cardRespondable", player);
					if (mod != "unchanged") {
						return mod;
					}
					return true;
				})
				.forResult();
			if (result.bool) {
				event.result = { bool: true, cards: result.links };
			}
		},
		//logSkill留给respond
		popup: false,
		async content(event, trigger, player) {
			const cards = event.cards;
			await player.respond(cards, "shiroha_jiezhao", "highlight", "noOrdering");
			if (trigger.player.judging[0].clone) {
				trigger.player.judging[0].clone.classList.remove("thrownhighlight");
				game.broadcast(function (card) {
					if (card.clone) {
						card.clone.classList.remove("thrownhighlight");
					}
				}, trigger.player.judging[0]);
				game.addVideo("deletenode", player, get.cardsInfo([trigger.player.judging[0].clone]));
			}
			const oldJudgeCard = trigger.player.judging[0];
			trigger.player.judging[0] = cards[0];
			trigger.orderingCards.addArray(cards);
			game.log(trigger.player, "的判定牌改为", cards[0]);
			await game.cardsDiscard(oldJudgeCard);
			await game.delay(2);
			if (!player.getExpansions("shiroha_yuzhao").length) {
				player.storage.shiroha_jiezhao = true;
				player.gainMaxHp();
				player.recover();
				let list = ["umi_chaofan", "ao_xishi", "tsumugi_mugyu", "kamome_jieban"];
				let skill = list.randomGet();
				player.flashAvatar("shiroha_jiezhao", "key_" + skill.split("_")[0]);
				await player.addSkills(skill);
			}
		},
		ai: {
			rejudge: true,
			tag: {
				rejudge: 0.6,
			},
			combo: "shiroha_yuzhao",
		},
		derivation: ["umi_chaofan", "ao_xishi", "tsumugi_mugyu", "kamome_jieban"],
	},
};

export const translate = {
	key_shiroha: "鸣濑白羽",
	shiroha_yuzhao: "预兆",
	shiroha_yuzhao_umi: "预兆",
	shiroha_yuzhao_info: "异能技，游戏开始时，你将牌堆顶的X张牌扣置于你的武将牌上，称为「兆」。一名角色的回合开始时，若你有「兆」且其至你的距离不大于1，则你将牌堆顶的X张牌扣置为「兆」，然后将等量的「兆」置于牌堆顶。（X为势力数）",
	shiroha_yuzhao_append: `<span style="font-family:yuanli">异能技：带有Charlotte标签，带有该标签的技能不受【技能失效】效果以及【技能失去】效果的影响</span>`,
	shiroha_guying: "孤影",
	shiroha_guying_info: "锁定技，每回合限一次，当你受到伤害/对其他角色造成伤害时，你进行判定。若结果为红色/黑色，此伤害-1/+1。",
	shiroha_guying_rewrite: "孤影·改",
	shiroha_guying_rewrite_info: "当你受到伤害/对其他角色造成伤害时，你可进行判定。若结果为红色/黑色，此伤害-1/+1。",
	shiroha_jiezhao: "解兆",
	shiroha_jiezhao_info: `一名角色的判定牌生效前，你可打出一张「兆」代替之。当你以此法移去最后一张「兆」后，你加1点体力上限并回复1点体力，然后修改${get.poptip("shiroha_guying")}并随机获得以下技能中的一个：${get.poptip("umi_chaofan")}/${get.poptip("ao_xishi")}/${get.poptip("tsumugi_mugyu")}/${get.poptip("kamome_jieban")}。`,
};

export const rank = "a";

export const rarity = "legend";
