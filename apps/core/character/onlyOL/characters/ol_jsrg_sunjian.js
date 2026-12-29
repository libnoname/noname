import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	ol_jsrg_sunjian: {
		sex: "male",
		group: "qun",
		hp: 4,
		skills: ["olpingtao", "oljuelie"],
		img: "image/character/jsrg_sunjian.jpg",
	},
};

export const skill = {
	//闪孙坚
	olpingtao: {
		audio: 2,
		enable: "phaseUse",
		usable: 1,
		filterTarget: lib.filter.notMe,
		async content(event, trigger, player) {
			const { target } = event;
			const att = get.attitude(target, player);
			const card = new lib.element.VCard({ name: "sha", isCard: true });
			const bool = player.canUse(card, target, false, true);
			if (!bool && !target.hasCards("he")) {
				return;
			}
			const result = await target
				.chooseToGive(player, `${get.translation(player)}对你发动了【平讨】`, `交给其一张牌并令其本回合获得一个“讨”标记${bool ? "；或点击“取消”令其视为对你使用一张【杀】" : ""}`, "he")
				.set("ai", card => {
					const { give, att } = get.event();
					if (give) {
						if (card.name == "tao" || card.name == "jiu") {
							return 0;
						}
						return 8 - get.value(card);
					}
					if (att < 0 && card.name == "sha") {
						return -1;
					}
					return 6 - get.value(card);
				})
				.set("forced", !bool)
				.set("give", !bool || ((att >= 0 || (target.hp == 1 && target.countCards("hs", "shan") <= 1)) && get.effect(target, { name: "sha" }, player, target) < 0))
				.set("att", att)
				.forResult();
			if (result?.bool && result.cards?.length) {
				player.addTempSkill(event.name + "_sha");
				player.addMark(event.name + "_sha", 1);
			} else if (player.canUse(card, target, false, true)) {
				await player.useCard(card, target);
			}
		},
		ai: {
			expose: 0.15,
			order: 8,
			result: {
				target(player, target) {
					if (get.attitude(player, target) >= 0) {
						return Math.sqrt(target.countCards("he"));
					}
					if (player.countCards("hs", "sha")) {
						return -0.2;
					}
					return get.effect(target, { name: "sha", isCard: true }, player, target);
				},
			},
		},
		subSkill: {
			sha: {
				audio: "olpingtao",
				charlotte: true,
				onremove: true,
				marktext: "讨",
				intro: { content: "本回合使用的【杀】可弃置一枚“讨”并额外指定一个目标" },
				trigger: {
					player: "useCard1",
				},
				filter(event, player) {
					return event.card?.name == "sha" && player.hasMark("olpingtao_sha");
				},
				async cost(event, trigger, player) {
					const targets = game.filterPlayer(current => {
							return !trigger.targets?.includes(current) && lib.filter.targetEnabled2(trigger.card, trigger.player, current) && lib.filter.targetInRange(trigger.card, trigger.player, current);
						}),
						num = Math.min(player.countMark(event.skill), targets.length);
					if (num <= 0) {
						return;
					}
					event.result = await player
						.chooseTarget(`平讨：弃置一枚“讨”并为此杀额外指定一个目标`, (card, player, target) => {
							return get.event().targetx.includes(target);
						})
						.set("targetx", targets)
						.set("ai", target => {
							const trigger = get.event().getTrigger();
							return get.effect(target, trigger.card, trigger.player, trigger.player);
						})
						.forResult();
				},
				async content(event, trigger, player) {
					player.removeMark(event.name, 1);
					trigger.targets.addArray(event.targets);
				},
			},
		},
	},
	oljuelie: {
		audio: 2,
		trigger: { player: "useCardToPlayered" },
		filter(event, player) {
			return (
				player.hasCard(card => {
					if (get.position(card) === "h" && _status.connectMode) {
						return true;
					}
					return lib.filter.cardDiscardable(card, player);
				}, "he") &&
				event.card.name == "sha" &&
				player.getHp() > 0 &&
				event.isFirstTarget
			);
		},
		logTarget: "targets",
		async cost(event, trigger, player) {
			event.result = await player
				.chooseToDiscard(get.prompt(event.skill, trigger.targets), [1, player.getHp()], "he")
				.set("allowChooseAll", true)
				.set("ai", card => {
					if (ui.selected.cards.length >= _status.event.max) {
						return 0;
					}
					if (_status.event.goon) {
						return 4.5 - get.value(card);
					}
					return 0;
				})
				.set(
					"max",
					trigger.targets.reduce((sum, target) => sum + target.countDiscardableCards(player, "he"), 0)
				)
				.set(
					"goon",
					trigger.targets.every(target => get.attitude(player, target) < 0)
				)
				.set("chooseonly", true)
				.forResult();
		},
		async content(event, trigger, player) {
			const { cards } = event;
			await player.discard(cards);
			let num = cards.length;
			const targets = [...trigger.targets].sortBySeat();
			for (let index = 0; index < targets.length; index++) {
				const next = targets[index].chooseToDiscard("he");
				next.forced = index === targets.length - 1;
				next.selectCard = next.forced ? num : [1, num];
				const result = await next.forResult();
				if (result?.bool && result.cards?.length) {
					num -= result.cards.length;
					if (num <= 0) {
						break;
					}
				}
			}
			player.addTempSkill("oljuelie_draw");
			const evt = trigger.getParent();
			evt.card.storage ??= {};
			evt.card.storage.oljuelie = true;
			if (player.isMinHandcard() || player.isMinHp()) {
				evt.baseDamage ??= 1;
				evt.baseDamage++;
			}
		},
		group: "oljuelie_draw",
		subSkill: {
			draw: {
				charlotte: true,
				audio: "oljuelie",
				trigger: { source: "dieAfter" },
				filter(event, player) {
					return event.reason?.getParent(evt => evt.name == "useCard" && evt.card.storage?.oljuelie, true);
				},
				forced: true,
				locked: false,
				async content(event, trigger, player) {
					await player.drawTo(player.maxHp);
				},
			},
		},
		ai: {
			unequip_ai: true,
			skillTagFilter(player, tag, arg) {
				if (!arg || !arg.name || arg.name != "sha") {
					return false;
				}
				if (!arg.target) {
					return false;
				}
				var card = arg.target.getEquip(2);
				return (
					card &&
					get.value(card) > 0 &&
					player.hasCard(cardx => {
						return lib.filter.cardDiscardable(cardx, player, "oljuelie") && get.value(cardx) < 5;
					})
				);
			},
		},
	},
};

export const translate = {
	ol_jsrg_sunjian: "闪孙坚",
	ol_jsrg_sunjian_prefix: "闪",
	olpingtao: "平讨",
	olpingtao_info: "出牌阶段限一次，你可令一名其他角色选择一项：1.交给你一张牌，你本回合获得一个“讨”标记；2.你视为对其使用一张有次数限制的【杀】。你使用【杀】可弃置一枚“讨”标记并额外指定一个目标。",
	oljuelie: "绝烈",
	oljuelie_info: "你使用【杀】指定第一个目标后，可以弃置至多X张牌（X为你的体力值），然后令目标角色共弃置等量的牌；然后若你的手牌数或体力值为全场最小，此【杀】基础伤害+1。你因此【杀】杀死一名角色后，将手牌摸至体力上限。",
	"#olpingtao1": "二贼作乱日久，该以时进讨！",
	"#olpingtao2": "王师天兵已至，贼徒还不速降！",
	"#oljuelie1": "此战，当立千秋之功烈，绝万世之祸危！",
	"#oljuelie2": "坚固以躯命，与贼争生死！",
	"#ol_jsrg_sunjian:die": "罪逆董卓，该杀该杀。",
};

export const characterTitle = {
	ol_jsrg_sunjian: "拔定烈志",
};

export const rank = "am";

export const rarity = "epic";
