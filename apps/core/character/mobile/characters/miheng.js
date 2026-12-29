import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	miheng: {
		sex: "male",
		group: "qun",
		hp: 3,
		skills: ["kuangcai", "shejian"],
	},
};

export const skill = {
	kuangcai: {
		audio: 2,
		trigger: { player: "phaseUseBegin" },
		filter(event, player) {
			return !event.player.isMad();
		},
		async content(event, trigger, player) {
			game.broadcastAll(function (player) {
				if (!player.forceCountChoose) {
					player.forceCountChoose = {};
				}
				player.forceCountChoose.phaseUse = 5;
			}, player);
			player.addSkill("kuangcai_use");
			player.addSkill("kuangcai_cancel");
			//ui.auto.hide();
		},
		subSkill: {
			use: {
				mod: {
					cardUsable(card) {
						if (get.info(card) && get.info(card).forceUsable) {
							return;
						}
						return Infinity;
					},
					targetInRange() {
						return true;
					},
					aiOrder(player, card, num) {
						var name = get.name(card);
						if (name == "tao") {
							return num + 7 + Math.pow(player.getDamagedHp(), 2);
						}
						if (name == "sha") {
							return num + 6;
						}
						if (get.subtype(card) == "equip2") {
							return num + get.value(card) / 3;
						}
					},
				},
				trigger: { player: "useCard" },
				forced: true,
				charlotte: true,
				silent: true,
				popup: false,
				filter(event, player) {
					if (!player.forceCountChoose || !player.forceCountChoose.phaseUse) {
						return false;
					}
					return true;
				},
				async content(event, trigger, player) {
					player.draw();
					if (player.forceCountChoose.phaseUse == 1) {
						var evt = event.getParent("phaseUse");
						if (evt) {
							evt.skipped = true;
						}
					} else {
						game.broadcastAll(function (player) {
							player.forceCountChoose.phaseUse--;
						}, player);
					}
				},
			},
			cancel: {
				trigger: { player: "phaseUseEnd" },
				firstDo: true,
				silent: true,
				charlotte: true,
				async content(event, trigger, player) {
					game.broadcastAll(function (player) {
						delete player.forceCountChoose;
					}, player);
					//ui.auto.show();
					player.removeSkill("kuangcai_use");
					player.removeSkill("kuangcai_cancel");
				},
			},
		},
		ai: {
			threaten: 4.5,
		},
	},
	shejian: {
		audio: 2,
		trigger: { player: "phaseDiscardEnd" },
		direct: true,
		filter(event, player) {
			var cards = [];
			player.getHistory("lose", function (evt) {
				if (evt.type == "discard" && evt.getParent("phaseDiscard") == event) {
					cards.addArray(evt.cards2);
				}
			});
			if (cards) {
				if (cards.length < 2) {
					return false;
				}
				var suits = [];
				for (var i = 0; i < cards.length; i++) {
					var suit = get.suit(cards[i]);
					if (suits.includes(suit)) {
						return false;
					} else {
						suits.push(suit);
					}
				}
				return true;
			}
			return false;
		},
		async content(event, trigger, player) {
			const result = await player
				.chooseTarget(get.prompt("shejian"), "弃置一名其他角色的一张牌", function (card, player, target) {
					if (player == target) {
						return false;
					}
					return target.countDiscardableCards(player, "he") > 0;
				})
				.set("ai", function (target) {
					return -get.attitude(player, target);
				})
				.forResult();
			if (result.bool) {
				player.logSkill("shejian", result.targets);
				await player.discardPlayerCard(result.targets[0], "he", true);
			}
		},
	},
};

export const translate = {
	kuangcai: "狂才",
	kuangcai_info: "出牌阶段开始时，你可以令你此阶段内的主动出牌时间变为5秒。若如此做，你于此阶段内使用牌没距离和次数限制，且每当你于此阶段内使用牌时，你摸一张牌且主动出牌时间-1秒。若主动出牌时间减至0，则你结束出牌阶段。",
	shejian: "舌剑",
	shejian_info: "弃牌阶段结束时，若你于此阶段弃置过至少两张牌且这些牌花色均不相同，则你可以弃置一名其他角色的一张牌。",
	miheng: "手杀祢衡",
	miheng_prefix: "手杀",
	"#kuangcai1": "博古揽今，信手拈来。",
	"#kuangcai2": "功名为尘，光阴为金。",
	"#shejian1": "尔等竖子，不堪为伍！",
	"#shejian2": "请君洗耳，听我之言。",
	"#miheng:die": "呵呵呵呵……这天地都容不下我！……",
};

export const characterTitle = {
	miheng: "鸷鹗啄孤凤",
};

export const rank = "bm";

export const rarity = "rare";
