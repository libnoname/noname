import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	zhangchunhua: {
		sex: "female",
		group: "wei",
		hp: 3,
		skills: ["jueqing", "shangshi"],
	},
};

export const skill = {
	reshangshi: {
		audio: 2,
		trigger: {
			player: ["loseAfter", "changeHp", "gainMaxHpAfter", "loseMaxHpAfter"],
			global: ["equipAfter", "addJudgeAfter", "gainAfter", "loseAsyncAfter", "addToExpansionAfter"],
		},
		frequent: true,
		prompt(event, player) {
			return "是否发动【伤逝】将手牌摸至" + get.cnNumber(player.getDamagedHp()) + "张？";
		},
		prompt2: false,
		filter(event, player) {
			if (event.getl && !event.getl(player)) {
				return false;
			}
			return player.countCards("h") < player.getDamagedHp();
		},
		async content(event, trigger, player) {
			await player.draw(player.getDamagedHp() - player.countCards("h"));
		},
		ai: {
			noh: true,
			freeSha: true,
			freeShan: true,
			skillTagFilter(player, tag) {
				if (player.maxHp - player.hp < player.countCards("h")) {
					return false;
				}
			},
		},
		group: "reshangshi_2nd",
	},
	reshangshi_2nd: {
		trigger: { player: "damageBegin3" },
		sourceSkill: "reshangshi",
		filter(event, player) {
			return player.countCards("he") > 0;
		},
		async cost(event, trigger, player) {
			event.result = await player
				.chooseToDiscard({
					prompt: "是否发动【伤逝】弃置一张牌？",
					position: "he",
					ai(card) {
						const player = get.player();
						if (player.countCards("h") > player.getDamagedHp() + _status.event.getTrigger().num) {
							return 1;
						}
						if (player.isPhaseUsing()) {
							return 0.1 - player.getUseValue(card, null, true) / Math.max(0.1, get.value(card));
						}
						return (get.position(card) == "h" ? 5 : 0.1) - get.value(card);
					},
				})
				.set("chooseonly", true)
				.forResult();
		},
		async content(event, trigger, player) {
			await player.discard({
				cards: event.cards,
				discarder: player,
			});
		},
	},
	oldzhenlie: {
		audio: 2,
		trigger: {
			player: "judge",
		},
		check(event, player) {
			return event.judge(player.judging[0]) < 0;
		},
		async content(event, trigger, player) {
			const card = get.cards()[0];

			const next = game.cardsGotoOrdering(card);
			next.relatedEvent = trigger;
			await next;

			player.$throw(card);
			if (trigger.player.judging[0].clone) {
				trigger.player.judging[0].clone.classList.remove("thrownhighlight");
				game.broadcast(card => {
					if (card.clone) {
						card.clone.classList.remove("thrownhighlight");
					}
				}, trigger.player.judging[0]);
				game.addVideo("deletenode", player, get.cardsInfo([trigger.player.judging[0].clone]));
			}
			trigger.player.judging[0] = card;
			game.log(trigger.player, "的判定牌改为", card);
			await game.cardsDiscard(trigger.player.judging[0]);
			await game.delay(2);
		},
	},
	oldmiji: {
		trigger: { player: ["phaseZhunbeiBegin", "phaseJieshuBegin"] },
		audio: 2,
		frequent: true,
		filter(event, player) {
			return player.isDamaged();
		},
		async content(event, trigger, player) {
			let result = await player
				.judge({
					judge(card) {
						return get.color(card) === "black" ? 1 : -1;
					},
					judge2(result) {
						return result.bool;
					},
				})
				.forResult();

			if (!result.bool || player.maxHp <= player.hp) {
				return;
			}

			const cards = get.cards(player.maxHp - player.hp);
			result = await player
				.chooseTarget({
					forced: true,
					ai(target) {
						const player = get.player();
						return get.attitude(player, target) / Math.sqrt(1 + target.countCards("h"));
					},
				})
				.set("createDialog", ["请选择一名角色获得这些牌", cards])
				.forResult();

			if (result.bool && result.targets?.length) {
				player.line(result.targets);
				await result.targets[0].gain({
					cards,
					animate: "draw",
				});
			}
		},
		ai: {
			effect: {
				target(card, player, target) {
					if (get.tag(card, "recover") && target.hp == target.maxHp - 1) {
						return [0, 0];
					}
					if (target.hasFriend()) {
						if ((get.tag(card, "damage") == 1 || get.tag(card, "loseHp")) && target.hp == target.maxHp) {
							return [0, 1];
						}
					}
				},
			},
			threaten(player, target) {
				if (target.hp == 1) {
					return 3;
				}
				if (target.hp == 2) {
					return 2;
				}
				return 1;
			},
		},
	},
	oldqianxi: {
		audio: 2,
		trigger: { source: "damageBegin2" },
		check(event, player) {
			const att = get.attitude(player, event.player);
			if (event.player.hp == event.player.maxHp) {
				return att < 0;
			}
			if (event.player.hp == event.player.maxHp - 1 && (event.player.maxHp <= 3 || event.player.hasSkillTag("maixie"))) {
				return att < 0;
			}
			return att > 0;
		},
		filter(event, player) {
			return event.card && event.card.name == "sha" && get.distance(player, event.player) <= 1;
		},
		logTarget: "player",
		async content(event, trigger, player) {
			const result = await player
				.judge({
					judge(card) {
						return get.suit(card) != "heart" ? 1 : -1;
					},
					judge2(result) {
						return result.bool;
					},
				})
				.forResult();

			if (result.bool) {
				trigger.cancel();
				trigger.player.loseMaxHp({ forced: true });
			}
		},
	},
	old_fuhun: {
		audio: 2,
		trigger: { player: "phaseDrawBegin1" },
		filter(event, player) {
			return !event.numFixed;
		},
		async content(event, trigger, player) {
			trigger.changeToZero();

			const cards = get.cards(2);
			await player.showCards(cards, `${get.translation(player)}发动了【父魂】`);

			await player.gain({
				cards,
				animate: "gain2",
			});
			if (get.color(cards[0]) !== get.color(cards[1])) {
				player.addTempSkills(["wusheng", "paoxiao"]);
			}
		},
		derivation: ["wusheng", "paoxiao"],
	},
	wusheng_old_guanzhang: { audio: true },
	paoxiao_old_guanzhang: { audio: true },
	jueqing: {
		audio: 2,
		audioname: ["ol_zhangchunhua"],
		trigger: { source: "damageBefore" },
		forced: true,
		async content(event, trigger, player) {
			trigger.cancel();
			trigger.player.loseHp(trigger.num);
		},
		ai: {
			jueqing: true,
		},
	},
	shangshi: {
		audio: 2,
		audioname: ["ol_zhangchunhua"],
		audioname2: {
			re_zhangchunhua: "reshangshi",
		},
		trigger: {
			player: ["loseAfter", "changeHp", "gainMaxHpAfter", "loseMaxHpAfter"],
			global: ["equipAfter", "addJudgeAfter", "gainAfter", "loseAsyncAfter", "addToExpansionAfter"],
		},
		frequent: true,
		filter(event, player) {
			if (event.getl && !event.getl(player)) {
				return false;
			}
			return player.countCards("h") < player.getDamagedHp();
		},
		async content(event, trigger, player) {
			player.draw(player.getDamagedHp() - player.countCards("h"));
		},
		ai: {
			noh: true,
			freeSha: true,
			freeShan: true,
			skillTagFilter(player, tag) {
				if (player.maxHp - player.hp < player.countCards("h")) {
					return false;
				}
			},
		},
	},
};

export const translate = {
	zhangchunhua: "张春华",
	jueqing: "绝情",
	shangshi: "伤逝",
	jueqing_info: "锁定技，你即将造成的伤害均视为失去体力。",
	shangshi_info: "当你的手牌数小于X时，你可以将手牌摸至X张（X为你已损失的体力值）。",
	oldqianxi: "潜袭",
	oldqianxi_info: "当你使用【杀】对距离为1的目标角色造成伤害时，你可以进行一次判定，若判定结果不为红桃，你防止此伤害，令其减1点体力上限。",
	oldzhenlie: "贞烈",
	oldzhenlie_info: "在你的判定牌生效前，你可以亮出牌堆顶的一张牌代替之。",
	oldmiji: "秘计",
	oldmiji_info: "准备/结束阶段开始时，若你已受伤，你可以判定，若判定结果为黑色，你观看牌堆顶的X张牌（X为你已损失的体力值），然后将这些牌交给一名角色。",
	old_fuhun: "父魂",
	old_fuhun_info: `摸牌阶段开始时，你可以放弃摸牌，改为从牌堆顶亮出两张牌并获得之，若亮出的牌颜色不同，你获得${get.poptip("wusheng")}和${get.poptip("paoxiao")}直到回合结束。`,
	reshangshi: "伤逝",
	reshangshi_2nd: "伤逝",
	reshangshi_info: "当你受到伤害时，你可以弃置一张牌。当你的手牌数小于X时，你可以将手牌摸至X张（X为你已损失的体力值）。",
	"#jueqing1": "你的死活，与我何干？",
	"#jueqing2": "无来无去，不悔不怨。",
	"#shangshi1": "无情者伤人，有情者自伤。",
	"#shangshi2": "自损八百，可伤敌一千。",
	"#zhangchunhua:die": "怎能如此对我！",
	"#reshangshi1": "半生韶华随流水，思君不见撷落花。",
	"#reshangshi2": "西风知我意，送我三尺秋。",
};

export const characterTitle = {
	zhangchunhua: "冷血皇后",
};

export const characterIntro = {
	zhangchunhua: "西晋宣穆皇后张春华（189－247），河内平皋（今河南温县）人。她是晋宣帝司马懿之妻，晋景帝司马师、晋文帝司马昭的母亲。后被追尊为皇后。",
};

export const rank = "c";

export const rarity = "rare";
