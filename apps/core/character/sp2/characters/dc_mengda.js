import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	dc_mengda: {
		sex: "male",
		group: "wei",
		hp: 4,
		skills: ["dclibang", "dcwujie"],
	},
};

export const skill = {
	//孟达
	dclibang: {
		audio: 2,
		enable: "phaseUse",
		usable: 1,
		filterCard: true,
		position: "he",
		filter(event, player) {
			return player.hasCard(card => lib.filter.cardDiscardable(card, player, "dclibang"), "he") && game.countPlayer(current => current !== player) >= 2;
		},
		filterTarget(card, player, target) {
			return target !== player;
		},
		selectTarget: 2,
		multiline: true,
		multitarget: true,
		async content(event, trigger, player) {
			const { targets } = event;
			event.cardsx = [];
			targets.sortBySeat();
			for (const current of targets) {
				if (!current.hasCards("he")) {
					continue;
				}
				const result = await player
					.gainPlayerCard({
						target: current,
						position: "he",
						forced: true,
						visibleMove: true,
					})
					.forResult();
				if (result.bool && result.cards?.length) {
					event.cardsx.push(result.cards[0]);
				}
			}
			await player.judge().set("callback", lib.skill.dclibang.contentx);
		},
		async contentx(event, trigger, player) {
			const { card, color } = event.judgeResult;
			const parent = event.getParent(2);
			if (parent.cardsx.some(cardx => get.color(cardx) === color)) {
				if (get.position(card, true) === "o") {
					await player.gain({
						cards: [card],
						animate: "gain2",
					});
				}
				const targets = parent.targets.filter(target => player.canUse("sha", target));
				if (!targets.length) {
					return;
				}
				const result = await player
					.chooseTarget({
						prompt: "利傍：视为对其中一名角色使用一张【杀】",
						forced: true,
						filterTarget: (card, player, target) => _status.event.targets.includes(target),
						ai: target => get.effect(target, { name: "sha" }, player, player),
					})
					.set("targets", targets)
					.forResult();
				if (result.bool) {
					await player.useCard({
						card: { name: "sha", isCard: true },
						targets: [result.targets[0]],
						addCount: false,
					});
				}
				return;
			}
			const result = await player
				.chooseCardTarget({
					filterCard(card) {
						return get.itemtype(card) === "card";
					},
					filterTarget(card, player, target) {
						return _status.event.targets.includes(target);
					},
					selectCard: 2,
					targets: parent.targets,
					position: "he",
					prompt: "交给其中一名角色两张牌，或失去1点体力",
					ai1(card) {
						return 1;
					},
					ai2(target) {
						const player = _status.event.player;
						const card = ui.selected.cards[0];
						const val = get.value(card, target);
						if (val > 0) {
							return get.attitude(player, target) * 2;
						}
						return (val - 2) * get.attitude(player, target);
					},
				})
				.forResult();
			if (result.bool) {
				await player.give(result.cards, result.targets[0]);
				return;
			}
			await player.loseHp();
		},
		ai: {
			order: 8,
			result: {
				target(player, target) {
					if (get.attitude(player, target) > 0 && ui.selected.targets.length) {
						return 0.1;
					}
					return -1;
				},
			},
		},
	},
	dcwujie: {
		audio: 2,
		trigger: {
			player: "dieBefore",
		},
		forced: true,
		forceDie: true,
		logTarget: "source",
		filter(event, player) {
			return get.mode() == "identity" && event.source?.isIn() && event.source != player;
		},
		async content(event, trigger, player) {
			trigger.set("noDieAfter2", true);
		},
		group: "dcwujie_inf",
		subSkill: {
			inf: {
				trigger: { player: "useCard1" },
				forced: true,
				popup: false,
				firstDo: true,
				filter(event, player) {
					if (get.color(event.card) == "none" && event.addCount !== false) {
						return true;
					}
					return false;
				},
				async content(event, trigger, player) {
					trigger.addCount = false;
					const stat = player.getStat().card;
					const name = trigger.card.name;
					if (typeof stat[name] == "number") {
						stat[name]--;
					}
				},
			},
		},
		mod: {
			targetInRange(card, player) {
				const color = get.color(card);
				if (color === "none" || color === "unsure") {
					return true;
				}
			},
			cardUsable(card) {
				const color = get.color(card);
				if (color === "none" || color === "unsure") {
					return Infinity;
				}
			},
		},
	},
};

export const translate = {
	dc_mengda: "孟达",
	dclibang: "利傍",
	dclibang_info: "出牌阶段限一次。你可以弃置一张牌，正面向上获得两名其他角色的各一张牌。然后你判定，若结果与这两张牌的颜色均不同，你交给其中一名角色两张牌或失去1点体力，否则你获得判定牌并视为对其中一名角色使用一张【杀】。",
	dcwujie: "无节",
	dcwujie_info: "锁定技。①你使用无色牌无距离限制且不计入使用次数。②其他角色杀死你后不执行身份奖惩。",
	"#dclibang1": "天下熙攘，所为者利尔。",
	"#dclibang2": "我有武力傍身，必可待价而沽。",
	"#dcwujie1": "腹中有粮则脊自直，非节盈之。",
	"#dcwujie2": "气节？可当粟米果腹乎！",
	"#dc_mengda:die": "司马老贼害我，诸葛老贼误我……",
};

export const characterTitle = {
	dc_mengda: "据国向己",
};

export const rank = "bp";

export const rarity = "rare";
