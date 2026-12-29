import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	zumao: {
		sex: "male",
		group: "wu",
		hp: 4,
		skills: ["yinbing", "juedi"],
	},
};

export const skill = {
	yinbing: {
		trigger: { player: "phaseJieshuBegin" },
		direct: true,
		audio: 2,
		preHidden: true,
		filter(event, player) {
			return player.countCards("he", { type: "basic" }) < player.countCards("he");
		},
		marktext: "兵",
		async content(event, trigger, player) {
			const result = await player
				.chooseCard(
					[1, player.countCards("he") - player.countCards("he", { type: "basic" })],
					"he",
					get.prompt("yinbing"),
					function (card) {
						return get.type(card) != "basic";
					},
					"allowChooseAll"
				)
				.set("ai", function (card) {
					return 6 - get.value(card);
				})
				.setHiddenSkill("yinbing")
				.forResult();
			if (result.bool) {
				player.logSkill("yinbing");
				const addNext = player.addToExpansion(result.cards, player, "give");
				addNext.gaintag.add("yinbing");
				await addNext;
			}
		},
		onremove(player, skill) {
			var cards = player.getExpansions(skill);
			if (cards.length) {
				player.loseToDiscardpile(cards);
			}
		},
		intro: {
			content: "expansion",
			markcount: "expansion",
		},
		ai: {
			effect: {
				target(card, player, target, current) {
					if (card.name == "sha" || card.name == "juedou") {
						if (current < 0) {
							return 1.2;
						}
					}
				},
			},
			threaten(player, target) {
				if (target.getExpansions("yinbing").length) {
					return 2;
				}
				return 1;
			},
			combo: "juedi",
		},
		subSkill: {
			discard: {
				audio: "yinbing",
				trigger: { player: "damageEnd" },
				forced: true,
				filter(event, player) {
					return event.card && player.getExpansions("yinbing").length > 0 && (event.card.name == "sha" || event.card.name == "juedou");
				},
				async content(event, trigger, player) {
					const result = await player.chooseCardButton("移去一张引兵牌", true, player.getExpansions("yinbing")).forResult();
					if (result.bool) {
						await player.loseToDiscardpile(result.links);
					}
				},
			},
		},
		group: "yinbing_discard",
	},
	juedi: {
		trigger: { player: "phaseZhunbeiBegin" },
		filter(event, player) {
			return player.getExpansions("yinbing").length > 0;
		},
		forced: true,
		audio: 2,
		async content(event, trigger, player) {
			const result = await player
				.chooseTarget(get.prompt2("juedi"), true, function (card, player, target) {
					return player.hp >= target.hp;
				})
				.set("ai", function (target) {
					var player = _status.event.player;
					var att = get.attitude(player, target);
					if (att < 2) {
						return att - 10;
					}
					var num = att / 10;
					if (target == player) {
						num += player.maxHp - player.countCards("h") + 0.5;
					} else {
						num += _status.event.n2 * 2;
						if (target.isDamaged()) {
							if (target.hp == 1) {
								num += 3;
							} else if (target.hp == 2) {
								num += 2;
							} else {
								num += 0.5;
							}
						}
					}
					if (target.hasJudge("lebu")) {
						num /= 2;
					}
					return num;
				})
				.set("n2", player.getExpansions("yinbing").length)
				.forResult();
			if (result.bool) {
				player.line(result.targets[0], "green");
				const cards = player.getExpansions("yinbing");
				if (result.targets[0] == player) {
					const loseNext = player.loseToDiscardpile(cards);
					const num = player.maxHp - player.countCards("h");
					await loseNext;
					if (num > 0) {
						await player.draw(num);
					}
				} else {
					const target = result.targets[0];
					await target.recover();
					await player.give(cards, target, "give");
					await target.draw(cards.length);
				}
			}
		},
		ai: {
			combo: "yinbing",
		},
	},
};

export const translate = {
	zumao: "祖茂",
	yinbing: "引兵",
	yinbing_info: "结束阶段开始时，你可以将至少一张非基本牌置于武将牌上。每当你受到【杀】或【决斗】的伤害后，你移去一张「引兵」牌。",
	juedi: "绝地",
	juedi_info: "锁定技，准备阶段，若你的武将牌上有「引兵」牌，你选择一项：1.移去「引兵」牌，将手牌补至体力上限数；2.将「引兵」牌交给一名体力值不大于你的其他角色，其回复1点体力并摸等量的牌。",
	"#yinbing1": "将军走此小道，追兵交我应付！",
	"#yinbing2": "追兵凶猛，末将断后！",
	"#juedi1": "提起武器，最后一搏！",
	"#juedi2": "困兽之斗，以全忠义！",
	"#zumao:die": "孙将军，已经，安全了吧……",
};

export const characterTitle = {
	zumao: "碧血染赤帻",
};

export const characterIntro = {
	zumao: "字大荣，吴郡富春人，使用双刀。孙坚在汜水关被华雄击败，祖茂为保护主公而主动提出与孙坚交换头盔，孙坚因此得脱。祖茂将孙坚的赤帻挂在柱子上，准备以此引诱华雄，趁机偷袭，却反被华雄所杀。",
};

export const rank = "bm";

export const rarity = "rare";
