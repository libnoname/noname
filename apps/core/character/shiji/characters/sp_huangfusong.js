import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	sp_huangfusong: {
		sex: "male",
		group: "qun",
		hp: 4,
		skills: ["spzhengjun", "spshiji", "sptaoluan"],
		names: "皇甫|嵩",
	},
};

export const skill = {
	//手杀皇甫嵩
	spzhengjun: {
		audio: 3,
		trigger: { player: "phaseUseBegin" },
		filter(event, player) {
			return ["zhengsu_leijin", "zhengsu_bianzhen", "zhengsu_mingzhi"].some(i => !player.hasSkill(i));
		},
		async cost(event, trigger, player) {
			const result = await player
				.chooseButton([get.prompt(event.skill), [["zhengsu_leijin", "zhengsu_bianzhen", "zhengsu_mingzhi"].filter(i => !player.hasSkill(i)), "vcard"]])
				.set("ai", () => Math.random())
				.forResult();
			event.result = {
				bool: result.bool,
				cost_data: result.links?.[0][2],
			};
		},
		onremove: true,
		logAudio: () => 1,
		async content(event, trigger, player) {
			const name = event.cost_data;
			player.addTempSkill("spzhengjun_share", {
				player: ["phaseDiscardAfter", "phaseAfter"],
			});
			player.addTempSkill(name, { player: ["phaseDiscardAfter", "phaseAfter"] });
			player.markAuto("spzhengjun", name);
			player.popup(name, "thunder");
			await game.delayx();
		},
		subSkill: {
			share: {
				audio: "spzhengjun",
				charlotte: true,
				trigger: { player: "phaseDiscardEnd" },
				forced: true,
				getIndex(event, player) {
					return player.getStorage("spzhengjun");
				},
				logAudio(event, player, _3, data) {
					if (!player.storage[data]) {
						return "spzhengjun3.mp3";
					}
					return "spzhengjun2.mp3";
				},
				async content(event, trigger, player) {
					player.unmarkAuto("spzhengjun", event.indexedData);
					if (!player.storage[event.indexedData]) {
						player.popup("整肃失败", "fire");
						game.log(player, "整肃失败");
						return;
					}
					player.popup("整肃成功", "wood");
					game.log(player, "整肃成功");
					await player.chooseDrawRecover(2, "整肃奖励：摸两张牌或回复1点体力", true);
					let result = await player
						.chooseTarget("整军：是否令一名其他角色也获得整肃奖励？", lib.filter.notMe)
						.set("ai", target => {
							const player = _status.event.player;
							return Math.max(2 * get.effect(target, { name: "draw" }, target, player), get.recoverEffect(target, target, player));
						})
						.forResult();
					if (!result.bool) {
						return;
					}
					const target = result.targets[0];
					player.line(target);
					if (target.isHealthy()) {
						result.index = 0;
					} else {
						result = await player
							.chooseControl("摸牌", "回血")
							.set("prompt", `整肃奖励：令${get.translation(target)}摸两张牌或回复1点体力`)
							.set("ai", () => (_status.event.goon ? 1 : 0))
							.set("goon", 2 * get.effect(target, { name: "draw" }, target, player) < get.recoverEffect(target, target, player))
							.forResult();
					}
					if (result.index) {
						await target.recover();
					} else {
						await target.draw(2);
					}
				},
			},
		},
	},
	spshiji: {
		audio: 2,
		trigger: { source: "damageBegin2" },
		logTarget: "player",
		filter(event, player) {
			return player !== event.player && event.hasNature("linked") && event.player.countCards("h") > 0 && !player.isMaxHandcard(true);
		},
		check(event, player) {
			return get.attitude(player, event.player) <= 0;
		},
		async content(event, trigger, player) {
			const target = trigger.player;
			await player.viewHandcards(target);
			const hs = target.getCards("h", { color: "red" });
			if (hs.length) {
				await target.discard(hs);
				await player.draw(hs.length);
			}
		},
	},
	sptaoluan: {
		audio: 2,
		trigger: { global: "judgeFixing" },
		usable: 1,
		filter(event, player) {
			return event.result && event.result.suit === "spade";
		},
		check(event, player) {
			return event.result.judge * get.attitude(player, event.player) <= 0;
		},
		async content(event, trigger, player) {
			const evt = trigger.getParent();
			if (evt != null) {
				if (evt.name === "phaseJudge") {
					evt.excluded = true;
				} else {
					evt.finish();
					evt._triggered = null;
					if (evt.name.startsWith("pre_")) {
						const parent = evt.getParent();
						if (parent != null) {
							parent.finish();
							parent._triggered = null;
						}
					}
					const nexts = trigger.next.slice();
					for (const next of nexts) {
						if (next.name === "judgeCallback") {
							trigger.next.remove(next);
						}
					}
					const events = game.getGlobalHistory("cardMove", current => current.getParent(2) === trigger.getParent());
					const cards = [];
					for (const current of events.slice().reverse()) {
						for (const card of current.cards) {
							if (get.position(card, true) === "o") {
								cards.push(card);
							}
						}
					}
					trigger.orderingCards.addArray(cards);
				}
			}

			const list = [];
			if (get.position(trigger.result.card) === "d") {
				list.push(0);
			}
			if (trigger.player.isIn() && player.canUse({ name: "sha", nature: "fire", isCard: true }, trigger.player, false)) {
				list.push(1);
			}
			if (!list.length) {
				return;
			}
			let index = list[0];
			if (list.length === 2) {
				const result = await player
					.chooseControl({
						choiceList: [`获得${get.translation(trigger.result.card)}`, `视为对${get.translation(trigger.player)}使用一张火【杀】`],
						choice: get.effect(trigger.player, { name: "sha" }, player, player) > 0 ? 1 : 0,
					})
					.forResult();
				if (result.index != null) {
					index = result.index;
				}
			}
			if (index === 0) {
				await player.gain({
					cards: [trigger.result.card],
					animate: "gain2",
				});
			} else {
				await player.useCard({
					card: get.autoViewAs({ name: "sha", nature: "fire", isCard: true }),
					targets: [trigger.player],
					addCount: false,
				});
			}
		},
	},
};

export const translate = {
	sp_huangfusong_prefix: "手杀",
	sp_huangfusong: "手杀皇甫嵩",
	spzhengjun: "整军",
	spzhengjun_info: `出牌阶段开始时，你可进行“${get.poptip("rule_zhengsu")}”。你因此获得整肃奖励后，你可令一名其他角色获得整肃奖励。`,
	spshiji: "势击",
	spshiji_info: "当你对其他角色造成属性伤害时，若你的手牌数不为全场唯一最多，则你可以观看其手牌。你令其弃置其中的所有红色牌，然后摸等量的牌。",
	sptaoluan: "讨乱",
	sptaoluan_info: "每回合限一次。一名角色的判定结果确定时，若结果的花色为♠，则你可以终止导致此判定发生的上级事件。然后选择一项：①获得判定牌对应的实体牌。②视为对判定角色使用一张火【杀】（无距离和次数限制）。",
	"#spzhengjun1": "众将平日随心，战则务尽死力！",
	"#spzhengjun2": "汝等不怀余力，皆有平贼之功！",
	"#spzhengjun3": "仁恕之道，终非治军良策！",
	"#spshiji1": "乱民桀逆，非威不服！",
	"#spshiji2": "欲定黄巾，必赖兵革之利！",
	"#sptaoluan1": "敌军依草结营，正犯兵家大忌！",
	"#sptaoluan2": "兵法所云火攻之计，正合此时之势！",
	"#sp_huangfusong:die": "力有所能，臣必为也……",
};

export const characterTitle = {
	sp_huangfusong: "铁血柔肠",
};

export const rank = "b";

export const rarity = "rare";
