import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	jsrg_zhangfei: {
		sex: "male",
		group: "shu",
		hp: 5,
		skills: ["jsrgbaohe", "jsrgxushi"],
	},
};

export const skill = {
	//张飞
	jsrgbaohe: {
		trigger: { global: "phaseUseEnd" },
		filter(event, player) {
			return (
				player.countCards("he") >= 2 &&
				game.hasPlayer(current => {
					return current.inRange(event.player) && player.canUse("sha", current, false);
				})
			);
		},
		async cost(event, trigger, player) {
			const val = game
				.filterPlayer(current => current.inRange(trigger.player) && player.canUse("sha", current, false))
				.map(current => get.effect(current, { name: "sha" }, player, player))
				.reduce((a, b) => a + b, 0);

			event.result = await player
				.chooseToDiscard({
					prompt: get.prompt2("jsrgbaohe"),
					selectCard: 2,
					position: "he",
					ai(card) {
						const val = get.event().val;
						if (val > 20) {
							return 6 - get.value(card);
						}
						if (val > 0) {
							return 4 - get.value(card);
						}
						return 0;
					},
				})
				.set("val", val)
				.forResult();
		},
		async content(event, trigger, player) {
			const targets = game.filterPlayer(current => current.inRange(trigger.player) && player.canUse("sha", current, false));
			if (targets.length) {
				player.addTempSkill("jsrgbaohe_add");
				await game.delayex();
				await player.useCard({
					card: get.autoViewAs({ name: "sha", isCard: true, storage: { jsrgbaohe: true } }),
					targets,
					addCount: false,
				});
			}
		},
		subSkill: {
			add: {
				audio: "jsrgbaohe",
				trigger: {
					global: "useCard",
				},
				charlotte: true,
				forced: true,
				filter(event, player) {
					const evt = event?.getParent(3);
					const respondTo = event?.respondTo;
					if (evt?.name != "useCard" || !Array.isArray(respondTo) || !respondTo[1].storage || !respondTo[1].storage.jsrgbaohe) {
						return false;
					}
					return evt.targets.length > evt.num + 1;
				},
				logTarget(event) {
					const evt = event?.getParent(3);
					return evt?.targets.slice(evt.num + 1);
				},
				async content(event, trigger, player) {
					const evt = trigger.getParent(3);
					if (evt == null) {
						return;
					}

					const targets = evt.targets.slice(evt.num + 1);
					const map = evt.customArgs;
					for (let target of targets) {
						const id = target.playerid;
						if (id == null) {
							continue;
						}
						if (!map[id]) {
							map[id] = {};
						}
						if (typeof map[id].extraDamage !== "number") {
							map[id].extraDamage = 0;
						}
						map[id].extraDamage++;
					}
					await game.delayx();
				},
			},
		},
	},
	jsrgxushi: {
		enable: "phaseUse",
		usable: 1,
		filterCard: true,
		filterTarget: lib.filter.notMe,
		selectCard: [1, Infinity],
		selectTarget: [1, Infinity],
		position: "he",
		filterOk() {
			return ui.selected.cards.length == ui.selected.targets.length;
		},
		check(card) {
			let player = get.player();
			if (
				ui.selected.cards.length >=
				game.countPlayer(current => {
					return current != player && get.attitude(player, current) > 0;
				})
			) {
				return 0;
			}
			return 5 - get.value(card);
		},
		prompt: "按顺序选择卡牌和角色，并将卡牌交给对应顺序的角色。然后你获得两倍数量的【影】。",
		complexSelect: true,
		multitarget: true,
		multiline: true,
		discard: false,
		lose: false,
		delay: false,
		async contentBefore(event) {
			const evt = event.getParent();
			if (evt == null) {
				return;
			}
			evt._jsrgxushi_targets = event.targets.slice();
		},
		async content(event, trigger, player) {
			const { cards } = event;
			const evt = event.getParent();
			if (evt == null) {
				return;
			}
			const targets = evt._jsrgxushi_targets;
			const list = [];
			for (const [i, target] of targets.entries()) {
				const card = cards[i];
				list.push([target, card]);
				player.line(target);
			}
			await game
				.loseAsync({
					gain_list: list,
					player: player,
					cards: cards,
					giver: player,
					animate: "giveAuto",
				})
				.setContent("gaincardMultiple");

			await player.gain({
				cards: lib.card.ying.getYing(2 * cards.length),
				animate: "gain2",
			});
		},
		ai: {
			order: 2.5,
			result: {
				target(player, target) {
					let card = ui.selected.cards[ui.selected.targets.length];
					if (!card) {
						return 0;
					}
					if (get.value(card) < 0) {
						return -1;
					}
					if (get.value(card) < 1.5 && player.hasSkill("jsrgbaohe")) {
						return (get.sgnAttitude(player, target) + 0.01) / 5;
					}
					return Math.sqrt(5 - Math.min(4, target.countCards("h")));
				},
			},
		},
	},
};

export const translate = {
	jsrg_zhangfei: "转张飞",
	jsrg_zhangfei_prefix: "转",
	jsrgbaohe: "暴喝",
	jsrgbaohe_info: "一名角色的出牌阶段结束时，你可以弃置两张牌，然后视为你对攻击范围内包含其的所有角色使用一张【杀】。当一名角色使用牌响应此【杀】后，此【杀】对后续目标角色造成的伤害+1。",
	jsrgxushi: "虚势",
	jsrgxushi_info: "出牌阶段限一次。你可以交给任意名角色各一张牌，然后你获得两倍数量的【影】。",
	"#jsrgbaohe1": "俺老张等你多时了！",
	"#jsrgbaohe2": "胆敢向前，就一个也别想走！",
	"#jsrgxushi1": "扬起尘土，以做疑兵。",
	"#jsrgxushi2": "子龙速行，追兵我自挡之。",
	"#jsrg_zhangfei:die": "大哥，二哥，俺先去了……",
};

export const characterTitle = {
	jsrg_zhangfei: "长坂之威",
};

export const rank = "d";

export const rarity = "rare";
