import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	jsrg_sunjian: {
		sex: "male",
		group: "qun",
		hp: 4,
		skills: ["jsrgpingtao", "jsrgjuelie"],
	},
};

export const skill = {
	//孙坚
	jsrgpingtao: {
		audio: 2,
		enable: "phaseUse",
		usable: 1,
		filterTarget: lib.filter.notMe,
		async content(event, trigger, player) {
			const { target } = event;
			const att = get.attitude(target, player);
			const { bool } = await target
				.chooseToGive(player, `${get.translation(player)}对你发动了【平讨】`, "交给其一张牌并令其此回合使用【杀】的次数上限+1；或点击“取消”令其视为对你使用一张【杀】", "he")
				.set("ai", card => {
					const { give, att } = get.event();
					if (give) {
						if (card.name == "sha" || card.name == "tao" || card.name == "jiu") {
							return 0;
						}
						return 8 - get.value(card);
					}
					if (att < 0 && card.name == "sha") {
						return -1;
					}
					return 4 - get.value(card);
				})
				.set("give", (att >= 0 || (target.hp == 1 && target.countCards("hs", "shan") <= 1)) && get.effect(target, { name: "sha" }, player, target) < 0)
				.set("att", att)
				.forResult();
			if (bool) {
				player.addTempSkill(event.name + "_sha");
				player.addMark(event.name + "_sha", 1, false);
			} else if (player.canUse({ name: "sha", isCard: true }, target, false)) {
				await player.useCard({ name: "sha", isCard: true }, target, false);
			}
		},
		ai: {
			expose: 0.15,
			order: 5,
			result: { target: -1 },
		},
		subSkill: {
			sha: {
				charlotte: true,
				onremove: true,
				marktext: "讨",
				intro: { content: "本回合使用【杀】的次数上限+#" },
				mod: {
					cardUsable(card, player, num) {
						if (card.name == "sha") {
							return num + player.countMark("jsrgpingtao_sha");
						}
					},
				},
			},
		},
	},
	jsrgjuelie: {
		audio: 4,
		trigger: { player: "useCardToPlayered" },
		filter(event, player) {
			return player.countCards("he") && event.card.name == "sha";
		},
		logTarget: "target",
		logAudio: () => ["jsrgjuelie3.mp3", "jsrgjuelie4.mp3"],
		async cost(event, trigger, player) {
			event.result = await player
				.chooseToDiscard(get.prompt(event.skill, trigger.target), "当你使用【杀】指定一名角色为目标后，你可以弃置任意张牌，然后弃置其等量的牌", [1, Infinity], "he")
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
				.set("max", trigger.target.countDiscardableCards(player, "he"))
				.set("goon", get.attitude(player, trigger.target) < 0)
				.set("chooseonly", true)
				.forResult();
		},
		async content(event, trigger, player) {
			const { cards } = event;
			await player.discard(cards);
			const num = cards.length;
			if (trigger.target.countDiscardableCards(player, "he")) {
				await player.discardPlayerCard("平讨：弃置" + get.translation(trigger.target) + get.cnNumber(num) + "张牌", num, "he", trigger.target, true);
			}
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
				let card = arg.target.getEquip(2);
				return (
					card &&
					get.value(card) > 0 &&
					player.hasCard(cardx => {
						return lib.filter.cardDiscardable(cardx, player, "jsrgjuelie_discard") && get.value(cardx) < 5;
					})
				);
			},
		},
		group: "jsrgjuelie_pojun",
		subSkill: {
			pojun: {
				audio: ["jsrgjuelie1.mp3", "jsrgjuelie2.mp3"],
				trigger: { source: "damageBegin1" },
				filter(event, player) {
					if (!player.isMinHandcard() && !player.isMinHp()) {
						return false;
					}
					return event.getParent().name == "sha";
				},
				forced: true,
				locked: false,
				logTarget: "player",
				async content(event, trigger, player) {
					trigger.num++;
				},
			},
		},
	},
};

export const translate = {
	jsrg_sunjian: "起孙坚",
	jsrg_sunjian_prefix: "起",
	jsrgpingtao: "平讨",
	jsrgpingtao_info: "出牌阶段限一次。你可以令一名其他角色选择一项：1.交给你一张牌，然后你于此回合使用【杀】的次数上限+1；2.令你视为对其使用一张【杀】。",
	jsrgjuelie: "绝烈",
	jsrgjuelie_info: "①当你使用【杀】指定一名角色为目标后，你可以弃置任意张牌并弃置其等量的牌。②若你的手牌数或体力值为全场最小，则你使用【杀】造成的伤害+1。",
	"#jsrgpingtao1": "董贼势败在即，诸公何故不前。",
	"#jsrgpingtao2": "歃血为盟，誓诛此国贼。",
	"#jsrgjuelie1": "传令所部兵马，定绝董贼后路。",
	"#jsrgjuelie2": "今当夷汝三族，县示四海。",
	"#jsrgjuelie3": "洛阳已在眼下，莫让董贼轻逃。",
	"#jsrgjuelie4": "火势刻不容缓，全军速速进发。",
	"#jsrg_sunjian:die": "若违此誓，某必为万箭穿心！",
};

export const characterTitle = {
	jsrg_sunjian: "拨定烈志",
};

export const rank = "d";

export const rarity = "junk";
