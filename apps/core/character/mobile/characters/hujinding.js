import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	hujinding: {
		sex: "female",
		group: "shu",
		hp: 2,
		maxHp: 6,
		skills: ["renshi", "wuyuan", "huaizi"],
	},
};

export const skill = {
	renshi: {
		audio: 2,
		trigger: { player: "damageBegin4" },
		forced: true,
		filter(event, player) {
			return player.isDamaged() && event.card && event.card.name == "sha";
		},
		async content(event, trigger, player) {
			trigger.cancel();
			if (trigger.cards) {
				const cards = trigger.cards.filterInD();
				if (cards.length) {
					await player.gain(cards, "gain2", "log");
				}
			}
			await player.loseMaxHp();
		},
		ai: {
			halfneg: true,
			filterDamage: true,
			skillTagFilter(player, tag, arg) {
				if (arg && arg.card && arg.card.name == "sha") {
					return true;
				}
				return false;
			},
		},
	},
	wuyuan: {
		audio: 2,
		enable: "phaseUse",
		usable: 1,
		filter(event, player) {
			return player.countCards("h", "sha") > 0;
		},
		filterCard: { name: "sha" },
		filterTarget: lib.filter.notMe,
		check(card) {
			var player = _status.event.player;
			if (
				get.color(card) == "red" &&
				game.hasPlayer(function (current) {
					return current != player && current.isDamaged() && get.attitude(player, current) > 2;
				})
			) {
				return 2;
			}
			if (get.natureList(card).length) {
				return 1.5;
			}
			return 1;
		},
		discard: false,
		lose: false,
		delay: false,
		async content(event, trigger, player) {
			const {
				cards,
				targets: [target],
			} = event;
			await player.give(cards, target, "give");
			await player.recover();
			const num = 1 + (get.natureList(cards[0]).length ? 1 : 0);
			await target.draw(num);
			if (get.color(cards[0]) == "red") {
				await target.recover();
			}
		},
		ai: {
			order: 1,
			result: {
				player(player, target) {
					if (player.isDamaged()) {
						return 1;
					}
					return 0;
				},
				target(player, target) {
					if (ui.selected.cards.length) {
						var num = 1;
						if (get.natureList(ui.selected.cards[0]).length) {
							num++;
						}
						if (target.hasSkillTag("nogain")) {
							num = 0;
						}
						if (get.color(ui.selected.cards[0]) == "red") {
							return num + 2;
						} else {
							return num + 1;
						}
					}
					return 1;
				},
			},
		},
	},
	huaizi: {
		mod: {
			maxHandcardBase(player, num) {
				return player.maxHp;
			},
		},
		//audio:2,
		//trigger:{player:'phaseDiscardBegin'},
		forced: true,
		firstDo: true,
		filter(event, player) {
			return player.isDamaged() && player.countCards("h") > player.hp;
		},
		async content(event, trigger, player) {},
	},
	rexushen: {
		derivation: ["new_rewusheng", "redangxian"],
		audio: "xinfu_xushen",
		limited: true,
		enable: "phaseUse",
		filter(event, player) {
			return game.hasPlayer(function (current) {
				return current.hasSex("male");
			});
		},
		skillAnimation: true,
		animationColor: "fire",
		async content(event, trigger, player) {
			player.addSkill("rexushen2");
			player.awakenSkill(event.name);
			player.loseHp(
				game.countPlayer(function (current) {
					return current.hasSex("male");
				})
			);
		},
		ai: {
			order: 10,
			result: {
				player(player) {
					if (
						player.hp !=
						game.countPlayer(function (current) {
							return current.hasSex("male");
						})
					) {
						return 0;
					}
					return game.hasPlayer(function (current) {
						return get.attitude(player, current) > 4 && current.countCards("h", "tao");
					})
						? 1
						: 0;
				},
			},
		},
	},
	rexushen2: {
		charlotte: true,
		subSkill: {
			count: {
				trigger: {
					player: "recoverBegin",
				},
				forced: true,
				silent: true,
				popup: false,
				filter(event, player) {
					if (!event.source) {
						return false;
					}
					if (!player.isDying()) {
						return false;
					}
					var evt = event.getParent("dying").getParent(2);
					return evt.name == "rexushen" && evt.player == player;
				},
				async content(event, trigger, player) {
					trigger.rexushen = true;
				},
				sub: true,
			},
		},
		group: ["rexushen2_count"],
		trigger: {
			player: "recoverAfter",
		},
		sourceSkill: "rexushen",
		filter(event, player) {
			if (player.isDying()) {
				return false;
			}
			return event.rexushen == true;
		},
		direct: true,
		silent: true,
		popup: false,
		async content(event, trigger, player) {
			player.removeSkill("rexushen2");
			const result = await player
				.chooseBool("是否令" + get.translation(trigger.source) + "获得技能〖武圣〗和〖当先〗")
				.set("ai", function () {
					return get.attitude(player, trigger.source) > 0;
				})
				.forResult();
			if (result.bool) {
				player.line(trigger.source, "fire");
				trigger.source.addSkills(["new_rewusheng", "redangxian"]);
			}
		},
	},
	rezhennan: {
		audio: "xinfu_zhennan",
		trigger: { target: "useCardToTargeted" },
		filter(event, player) {
			return event.player != player && event.targets && event.targets.length && event.targets.length > event.player.hp;
		},
		direct: true,
		async content(event, trigger, player) {
			const result = await player
				.chooseToDiscard(get.prompt("rezhennan", trigger.player), "弃置一张牌并对其造成1点伤害", "he")
				.set("logSkill", ["rezhennan", trigger.player])
				.set("ai", function (card) {
					var player = _status.event.player;
					var target = _status.event.getTrigger().player;
					if (get.damageEffect(target, player, player) > 0) {
						return 7 - get.value(card);
					}
					return -1;
				})
				.forResult();
			if (result.bool) {
				await trigger.player.damage();
			}
		},
	},
};

export const translate = {
	rexushen: "许身",
	rexushen_info: `限定技，出牌阶段，你可以失去X点体力（X为场上男性角色的数量）。若你以此法进入了濒死状态，则当你因一名角色而脱离此濒死状态后，你可以令其获得${get.poptip("new_rewusheng")}和${get.poptip("redangxian")}。`,
	rezhennan: "镇南",
	rezhennan_info: "当你成为其他角色使用的牌的目标后，若此牌的目标数大于该角色的体力值，则你可以弃置一张牌并对其造成1点伤害。",
	hujinding: "手杀胡金定",
	hujinding_prefix: "手杀",
	huaizi: "怀子",
	huaizi_info: "锁定技，你的手牌上限为你的体力上限。",
	renshi: "仁释",
	renshi_info: "锁定技，当你受到【杀】的伤害时，若你已受伤，则你防止此伤害并获得此【杀】对应的所有实体牌，然后减1点体力上限。",
	wuyuan: "武缘",
	wuyuan_info: "出牌阶段限一次，你可将一张【杀】交给一名其他角色，然后你回复1点体力，其摸一张牌。若此【杀】为：红色【杀】，其回复1点体力；属性【杀】，其改为摸两张牌。",
	"#renshi1": "巾帼于乱世，只能飘零如尘。",
	"#renshi2": "还望您可以手下留情！",
	"#wuyuan1": "夫君，此次出征，还望您记挂妾身！",
	"#wuyuan2": "云长，一定要平安归来啊！",
	"#hujinding:die": "云长，重逢不久，又要相别么……",
};

export const characterTitle = {
	hujinding: "怀子求怜",
};

export const characterIntro = {
	hujinding: "胡金定，女，传说中关羽之妻。关索之母，配偶关羽，出处《花关索传》和元代《三国志评话》民间传说人物。",
};

export const rank = "am";

export const rarity = "epic";
