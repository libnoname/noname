import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	ol_sb_zhangxiu: {
		sex: "male",
		group: "qun",
		hp: 4,
		skills: ["olsbchoulie", "olsbzhuijiao"],
	},
};

export const skill = {
	//OL谋张绣
	olsbchoulie: {
		audio: 2,
		trigger: { player: "phaseBegin" },
		filter(event, player) {
			return game.hasPlayer(current => current != player);
		},
		async cost(event, trigger, player) {
			event.result = await player
				.chooseTarget(lib.filter.notMe, get.prompt2(event.skill))
				.set("ai", target => {
					const player = get.player();
					return player.countDiscardableCards(player, "he") * get.effect(target, { name: "sha" }, player);
				})
				.forResult();
		},
		limited: true,
		skillAnimation: true,
		animationColor: "fire",
		async content(event, trigger, player) {
			const { targets } = event;
			player.awakenSkill(event.name);
			player.addTempSkill(["olsbchoulie_buff", "olsbchoulie_excluded"]);
			player.markAuto("olsbchoulie_buff", targets);
		},
		subSkill: {
			buff: {
				audio: "olsbchoulie",
				charlotte: true,
				onremove: true,
				trigger: { player: "phaseAnyBegin" },
				getIndex(event, player) {
					const storage = player.getStorage("olsbchoulie_buff");
					const vcard = new lib.element.VCard({ name: "sha", isCard: true });
					return storage.filter(current => player.canUse(vcard, current, false)).sortBySeat();
				},
				filter(event, player) {
					return player.hasCard(card => {
						if (get.position(card) === "h" && _status.connectMode) {
							return true;
						}
						return lib.filter.cardDiscardable(card, player);
					}, "he");
				},
				async cost(event, trigger, player) {
					const target = event.indexedData;
					const list = [event.skill, target];
					event.result = await player
						.chooseToDiscard("he", "chooseonly")
						.set("prompt", get.prompt2(...list))
						.set("prompt2", `弃置一张牌，视为对${get.translation(target)}使用一张【杀】（当前为${get.translation(trigger.name)}）`)
						.set("ai", card => {
							const player = get.player(),
								target = get.event().getParent().indexedData;
							const vcard = new lib.element.VCard({ name: "sha", isCard: true });
							if (get.effect(target, vcard, player, player) > 0) {
								return 7 - get.value(card);
							}
							return 0;
						})
						.set("logSkill", list)
						.forResult();
				},
				popup: false,
				async content(event, trigger, player) {
					const target = event.indexedData;
					await player.discard(event.cards);
					const vcard = new lib.element.VCard({ name: "sha", isCard: true });
					if (player.canUse(vcard, target, false)) {
						await player.useCard(vcard, target, false);
					}
				},
			},
			excluded: {
				charlotte: true,
				trigger: { global: "useCardToTargeted" },
				filter(event, player) {
					return event.getParent(2).name == "olsbchoulie_buff" && player.getStorage("olsbchoulie_buff").includes(event.target);
				},
				forced: true,
				popup: false,
				async content(event, trigger, player) {
					const { target } = trigger;
					const result = await target
						.chooseToDiscard(`仇猎：你可以弃置一张基本牌或武器牌，令${get.translation(trigger.card)}对你无效`, "he")
						.set("filterCard", card => {
							return get.type(card) == "basic" || get.subtypes(card).includes("equip1");
						})
						.set("ai", card => {
							const player = get.player(),
								trigger = get.event().getTrigger();
							return -get.effect(player, trigger.card, trigger.player, player) - get.value(card);
						})
						.forResult();
					if (result?.bool) {
						trigger.excluded.add(target);
						game.log(trigger.card, "对", target, "无效");
						await game.delayx();
					}
				},
			},
		},
	},
	olsbzhuijiao: {
		audio: 2,
		trigger: { player: "useCard" },
		filter(event, player) {
			if (event.card.name != "sha") {
				return false;
			}
			const evtx = get.info("dcjianying").getLastUsed(player, event);
			if (!evtx) {
				return false;
			}
			return !player.hasHistory("sourceDamage", evt => evt.card == evtx.card);
		},
		forced: true,
		async content(event, trigger, player) {
			await player.draw();
			trigger.baseDamage++;
			player.addTempSkill("olsbzhuijiao_debuff");
			trigger.olsbzhuijiao = true;
		},
		subSkill: {
			debuff: {
				charlotte: true,
				trigger: { player: "useCardAfter" },
				filter(event, player) {
					if (!event.olsbzhuijiao) {
						return false;
					}
					return !player.hasHistory("sourceDamage", evt => evt.card == event.card);
				},
				forced: true,
				popup: false,
				async content(event, trigger, player) {
					player.chooseToDiscard("he", true);
				},
			},
		},
	},
};

export const translate = {
	ol_sb_zhangxiu: "OL谋张绣",
	ol_sb_zhangxiu_prefix: "OL谋",
	olsbchoulie: "仇猎",
	olsbchoulie_info: "限定技，回合开始时，你可选择一名其他角色。本回合你的每个阶段开始时，你可弃置一张牌视为对其使用一张【杀】。当其成为此【杀】的目标后，其可弃置一张基本牌或武器牌令此【杀】无效。",
	olsbzhuijiao: "追剿",
	olsbzhuijiao_info: "锁定技，你使用【杀】时，若你使用的上一张牌未造成伤害，则你摸一张牌并令此【杀】伤害+1。此【杀】结算后，若仍未造成伤害，你弃置一张牌。",
	"#olsbchoulie1": "匹夫欺我太甚，此仇不死不休！",
	"#olsbchoulie2": "唯有那曹操项上人头，方能解我心头之恨。",
	"#olsbzhuijiao1": "曹阿瞒，这次看你往哪里逃！",
	"#olsbzhuijiao2": "我倒要看看，你曹孟德有几个儿子！",
	"#ol_sb_zhangxiu:die": "文和，可有良计救我？",
};

export const characterTitle = {
	ol_sb_zhangxiu: "枪啸风吟",
};

export const rank = "a";

export const rarity = "legend";
