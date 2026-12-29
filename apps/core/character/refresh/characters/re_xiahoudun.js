import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	re_xiahoudun: {
		sex: "male",
		group: "wei",
		hp: 4,
		skills: ["reganglie", "new_qingjian"],
		names: "夏侯|惇",
	},
};

export const skill = {
	new_qingjian: {
		audio: "qingjian",
		trigger: {
			player: "gainAfter",
			global: "loseAsyncAfter",
		},
		usable: 1,
		filter(event, player) {
			const evt = event.getParent("phaseDraw");
			if (evt?.player == player) {
				return false;
			}
			return event.getg(player).length > 0;
		},
		async cost(event, trigger, player) {
			event.result = await player
				.chooseCardTarget({
					position: "he",
					filterCard: true,
					selectCard: [1, Infinity],
					filterTarget: lib.filter.notMe,
					ai1(card) {
						const player = get.player();
						if (card.name != "du" && get.attitude(player, _status.currentPhase) < 0 && _status.currentPhase?.needsToDiscard()) {
							return -1;
						}
						for (var i = 0; i < ui.selected.cards.length; i++) {
							if (get.type(ui.selected.cards[i]) == get.type(card) || (ui.selected.cards[i].name == "du" && card.name != "du")) {
								return -1;
							}
						}
						if (card.name == "du") {
							return 20;
						}
						return player.countCards("h") - player.hp;
					},
					allowChooseAll: true,
					ai2(target) {
						const player = get.player();
						if (get.attitude(player, _status.currentPhase) < 0) {
							return -1;
						}
						const att = get.attitude(player, target);
						if (ui.selected.cards.length && ui.selected.cards[0].name == "du") {
							if (target.hasSkillTag("nodu")) {
								return 0;
							}
							return 1 - att;
						}
						if (target.countCards("h") > player.countCards("h")) {
							return 0;
						}
						return att - 4;
					},
					prompt: get.prompt2(event.name.slice(0, -5)),
				})
				.forResult();
		},
		async content(event, trigger, player) {
			const {
				targets: [target],
				cards,
			} = event;
			await player.showCards(cards);
			await player.give(cards, target);
			const current = _status.currentPhase;
			if (current?.isIn()) {
				current.addTempSkill("qingjian_add");
				current.addMark("qingjian_add", cards.map(card => get.type2(card)).toUniqued().length, false);
			}
		},
		ai: { expose: 0.3 },
	},
	qingjian_add: {
		mark: true,
		intro: { content: "手牌上限+#" },
		mod: {
			maxHandcard(player, num) {
				return num + player.countMark("qingjian_add");
			},
		},
		charlotte: true,
		onremove: true,
	},
	reganglie: {
		audio: 2,
		audioname2: { sxrm_caocao: "reganglie_sxrm_caocao", tw_sxrm_caocao: "reganglie_sxrm_caocao" },
		trigger: { player: "damageEnd" },
		getIndex(event, player, triggername) {
			if (get.mode() == "guozhan") {
				return 1;
			}
			return event.num;
		},
		filter(event) {
			return event.num > 0;
		},
		check(event, player) {
			if (!event.source?.isIn()) {
				return Math.random() < 0.5;
			}
			return get.attitude(player, event.source) <= 0;
		},
		prompt2(event, player) {
			let str = "你可以判定";
			if (event.source?.isIn()) {
				str += `，若结果为：红色，你对${get.translation(event.source)}造成1点伤害；黑色，你弃置${get.translation(event.source)}一张牌。`;
			} else {
				str += "。";
			}
			return str;
		},
		preHidden: true,
		async content(event, trigger, player) {
			const { source } = trigger;
			const result = await player
				.judge(card => {
					if (get.color(card) == "red") {
						return 1;
					}
					return 0;
				})
				.forResult();
			if (!source?.isIn()) {
				return;
			}
			switch (result?.color) {
				case "black":
					if (source.countDiscardableCards(player, "he")) {
						await player.discardPlayerCard(source, "he", true);
					}
					break;

				case "red":
					await source.damage();
					break;
				default:
					break;
			}
		},
		ai: {
			maixie_defend: true,
			expose: 0.4,
		},
	},
	qingjian: {
		audio: 2,
		trigger: { player: "gainAfter" },
		direct: true,
		usable: 4,
		filter(event, player) {
			var evt = event.getParent("phaseDraw");
			if (evt && evt.player == player) {
				return false;
			}
			return event.getg(player).length > 0;
		},
		async content(event, trigger, player) {
			let result;
			// step 0
			event.cards = trigger.getg(player);
			// step 1..n
			while (true) {
				result = await player
					.chooseCardTarget({
						filterCard(card) {
							return _status.event.getParent().cards.includes(card);
						},
						selectCard: [1, event.cards.length],
						filterTarget(card, player, target) {
							return player != target;
						},
						allowChooseAll: true,
						ai1(card) {
							if (ui.selected.cards.length > 0) {
								return -1;
							}
							if (card.name == "du") {
								return 20;
							}
							return _status.event.player.countCards("h") - _status.event.player.hp;
						},
						ai2(target) {
							var att = get.attitude(_status.event.player, target);
							if (ui.selected.cards.length && ui.selected.cards[0].name == "du") {
								if (target.hasSkillTag("nodu")) {
									return 0;
								}
								return 1 - att;
							}
							if (target.countCards("h") > _status.event.player.countCards("h")) {
								return 0;
							}
							return att - 4;
						},
						prompt: "请选择要送人的卡牌",
					})
					.forResult();

				// step 2
				if (result.bool) {
					player.storage.qingjian++;
					player.logSkill("qingjian", result.targets);
					await result.targets[0].gain(result.cards, player, "give");
					for (var i = 0; i < result.cards.length; i++) {
						event.cards.remove(result.cards[i]);
					}
					if (event.cards.length) {
						continue;
					}
					break;
				} else {
					player.storage.counttrigger.qingjian--;
					break;
				}
			}
		},
		ai: {
			expose: 0.3,
		},
	},
};

export const translate = {
	re_xiahoudun: "界夏侯惇",
	re_xiahoudun_prefix: "界",
	new_qingjian: "清俭",
	new_qingjian_info: "每回合限一次。当你于摸牌阶段外得到牌后，你可以展示任意张牌并交给一名其他角色。然后，当前回合角色本回合的手牌上限+X（X为你给出的牌中包含的类别数）。",
	qingjian_add: "清俭",
	qingjian_add_info: "",
	reganglie: "刚烈",
	qingjian: "清俭",
	qingjian_info: "每当你于摸牌阶段外得到牌时，你可以将其中任意牌以任意顺序交给其他角色，每回合最多发动四次。",
	reganglie_info: "当你受到1点伤害后，你可进行判定，若结果为：红色，你对伤害来源造成1点伤害；黑色，你弃置伤害来源一张牌。",
	reganglie_info_guozhan: "当你受到伤害后，你可进行判定，若结果为：红色，你对伤害来源造成1点伤害；黑色，你弃置伤害来源一张牌。",
	"#reganglie1": "伤我者，十倍奉还！",
	"#reganglie2": "哪个敢动我！",
	"#qingjian1": "钱财，乃身外之物。",
	"#qingjian2": "福生于清俭，德生于卑退。",
	"#re_xiahoudun:die": "诸多败绩，有负丞相重托……",
};

export const characterTitle = {
	re_xiahoudun: "高安乡侯",
};

export const rank = "bm";

export const rarity = "rare";
