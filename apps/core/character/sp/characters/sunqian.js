import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	sunqian: {
		sex: "male",
		group: "shu",
		hp: 3,
		skills: ["qianya", "shuimeng"],
	},
};

export const skill = {
	shuimeng: {
		audio: 2,
		trigger: { player: "phaseUseAfter" },
		direct: true,
		filter(event, player) {
			return player.countCards("h");
		},
		async content(event, trigger, player) {
			const result = await player
				.chooseTarget(get.prompt2("shuimeng"), function (card, player, target) {
					return player.canCompare(target);
				})
				.set("ai", function (target) {
					if (!_status.event.goon) {
						return 0;
					}
					return -get.attitude(_status.event.player, target);
				})
				.set(
					"goon",
					player.needsToDiscard() ||
						player.hasCard(function (card) {
							var val = get.value(card);
							if (val < 0) {
								return true;
							}
							if (val <= 5) {
								return card.number >= 11;
							}
							if (val <= 6) {
								return card.number >= 12;
							}
							return false;
						})
				)
				.forResult();
			if (result.bool) {
				player.logSkill("shuimeng", result.targets);
				event.target = result.targets[0];
				const result2 = await player.chooseToCompare(event.target).forResult();
				if (result2.bool) {
					await player.chooseUseTarget({ name: "wuzhong", isCard: true }, true);
				} else {
					await event.target.useCard({ name: "guohe", isCard: true }, player);
				}
			} else {
				event.finish();
				return;
			}
		},
	},
	qianya: {
		audio: 2,
		trigger: { target: "useCardToTargeted" },
		filter(event, player) {
			return get.type(event.card, "trick") == "trick" && player.countCards("h");
		},
		async cost(event, trigger, player) {
			let nh = player.countCards("h");
			event.result = await player
				.chooseCardTarget({
					filterCard: true,
					filterTarget(card, player, target) {
						return target != player;
					},
					selectCard: [1, nh],
					allowChooseAll: true,
					ai1(card) {
						var player = _status.event.player;
						var cardname = _status.event.cardname;
						if (_status.event.du) {
							return -get.value(card, player, "raw");
						} else if (_status.event.shuimeng) {
							if (cardname == "wuzhong") {
								if (
									player.needsToDiscard(2, (i, player) => {
										return !ui.selected.cards.includes(i) && !player.canIgnoreHandcard(i);
									})
								) {
									return 10 - get.value(card, player, "raw");
								}
							} else if (cardname == "guohe") {
								if (
									player.needsToDiscard(-1, (i, player) => {
										return !ui.selected.cards.includes(i) && !player.canIgnoreHandcard(i);
									})
								) {
									return 10 - get.value(card, player, "raw");
								}
							}
							return 0;
						} else if (cardname == "lebu") {
							if (
								player.needsToDiscard(1, (i, player) => {
									return !ui.selected.cards.includes(i) && !player.canIgnoreHandcard(i);
								})
							) {
								return 8 - get.value(card, player, "raw");
							} else {
								if (!ui.selected.cards.length) {
									return 6 - get.value(card, player, "raw");
								}
								return 0;
							}
						} else if (cardname == "shunshou") {
							if (_status.event.nh <= 2) {
								return get.value(card, player, "raw");
							}
						} else if (cardname == "huogong") {
							if (player.hp == 1) {
								return get.value(card, player, "raw");
							}
						}
						if (ui.selected.cards.length) {
							return 0;
						}
						return 7 - get.value(card, player, "raw");
					},
					ai2(target) {
						var att = get.attitude(_status.event.player, target);
						var nh2 = target.countCards("h");
						var num = Math.sqrt(1 + nh2);
						var cardname = _status.event.cardname;
						if (_status.event.du) {
							return 0.5 - att;
						} else if (_status.event.shuimeng) {
							return att / num;
						} else if (cardname == "lebu") {
							return att / num;
						} else if (cardname == "shunshou") {
							if (_status.event.nh <= 2) {
								return att / num;
							}
						} else if (cardname == "huogong") {
							if (_status.event.player.hp == 1) {
								return att / num;
							}
						}
						if (_status.event.nh > nh2 + 1) {
							return att / num;
						}
						return 0;
					},
					du: player.hasCard(function (card) {
						return get.value(card, player, "raw") < 0;
					}),
					shuimeng: (function () {
						if (trigger.card.name == "guohe") {
							return trigger.getParent(2).name == "shuimeng";
						}
						if (trigger.card.name == "wuzhong") {
							return trigger.getParent(3).name == "shuimeng";
						}
					})(),
					nh: nh,
					cardname: trigger.card.name,
					prompt: get.prompt2(event.skill),
				})
				.forResult();
		},
		async content(event, trigger, player) {
			player.give(event.cards, event.targets[0]);
		},
	},
};

export const translate = {
	sunqian: "孙乾",
	qianya: "谦雅",
	qianya_info: "当你成为锦囊牌的目标后，你可以将任意张手牌交给一名其他角色。",
	shuimeng: "说盟",
	shuimeng_info: "出牌阶段结束时，你可以与一名角色拼点，若你赢，视为你使用【无中生有】；若你没赢，视为其对你使用【过河拆桥】。",
	"#qianya1": "君子不妄动，动必有道。",
	"#qianya2": "哎！将军过誉了！",
	"#shuimeng1": "你我唇齿相依，共御外敌，何如？",
	"#shuimeng2": "今兵薄势寡，可遣某为使往说之。",
	"#sunqian:die": "恨不能……得见皇叔早登大宝，咳咳咳……",
};

export const characterTitle = {
	sunqian: "折冲樽俎",
};

export const characterIntro = {
	sunqian: "孙乾（？—约215年），字公祐。北海郡（治今山东昌乐西）人。东汉末年刘备的幕僚。最初被大儒郑玄推荐于州里。刘备领徐州，以孙乾为从事。自徐州跟随刘备，多次作为刘备的使臣。刘备定益州后，拜孙乾为秉忠将军，其待遇仅次于糜竺，与简雍相同。不久后便病逝。",
};

export const rank = "bm";

export const rarity = "junk";
