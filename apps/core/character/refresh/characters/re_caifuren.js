import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	re_caifuren: {
		sex: "female",
		group: "qun",
		hp: 3,
		skills: ["reqieting", "rexianzhou"],
		names: "蔡|null",
	},
};

export const skill = {
	//界蔡夫人
	reqieting: {
		audio: 2,
		trigger: { global: "phaseEnd" },
		direct: true,
		filter(event, player) {
			var target = event.player;
			if (player == target) {
				return false;
			}
			if (!target.getHistory("sourceDamage").length) {
				var cards = target.getCards("e");
				for (var i of cards) {
					if (player.canEquip(i)) {
						return true;
					}
				}
			}
			return (
				target.getHistory("useCard", function (evt) {
					return (
						evt.targets &&
						evt.targets.filter(function (i) {
							return i != target;
						}).length > 0
					);
				}).length == 0
			);
		},
		frequent: true,
		async content(event, trigger, player) {
			const target = trigger.player;
			let logged = false;
			let result;

			// step 0
			var list = [];
			if (!target.getHistory("sourceDamage").length) {
				var cards = target.getCards("e");
				for (var i of cards) {
					if (player.canEquip(i)) {
						list.push(i);
					}
				}
			}
			if (list.length) {
				result = await player
					.choosePlayerCard(target, "e", get.prompt("reqieting", target))
					.set("list", list)
					.set("filterButton", function (button) {
						return _status.event.list.includes(button.link);
					})
					.set("ai", function (button) {
						var evt = _status.event,
							val = get.value(button.link);
						if (evt.target.hasSkillTag("noe")) {
							val -= 4;
						}
						if (evt.att > 0 == val > 0) {
							return 0;
						}
						return get.effect(evt.player, button.link, evt.player, evt.player);
					})
					.set("att", get.attitude(player, target))
					.forResult();

				// step 1
				if (result.bool) {
					player.logSkill("reqieting", target);
					logged = true;
					var card = result.links[0];
					target.$give(card, player, false);
					await game.delay(0.5);
					player.equip(card);
				}
			}

			if (
				target.getHistory("useCard", function (evt) {
					return (
						evt.targets &&
						evt.targets.filter(function (i) {
							return i != target;
						}).length > 0
					);
				}).length != 0
			) {
				return;
			}

			// step 2
			result = await player.chooseBool("是否发动【窃听】摸一张牌？").set("frequentSkill", "reqieting").forResult();

			// step 3
			if (result.bool) {
				if (!logged) {
					player.logSkill("reqieting", target);
				}
				await player.draw().forResult();
			}
		},
	},
	rexianzhou: {
		audio: 2,
		enable: "phaseUse",
		limited: true,
		skillAnimation: true,
		animationColor: "gray",
		filter(event, player) {
			return player.countCards("e") > 0;
		},
		filterCard: true,
		position: "e",
		selectCard: -1,
		filterTarget: lib.filter.notMe,
		discard: false,
		lose: false,
		delay: false,
		async content(event, trigger, player) {
			const { cards, target } = event;
			player.awakenSkill(event.name);
			player.give(cards, target);
			player.recover(cards.length);
			const list = game.filterPlayer(function (current) {
				return target.inRange(current);
			});
			if (list.length) {
				const max = Math.min(list.length, cards.length);
				const result = await target
					.chooseTarget([1, max], "对至多" + get.cnNumber(max) + "名范围内的角色各造成1点伤害", function (card, player, target) {
						return _status.event.list.includes(target);
					})
					.set("list", list)
					.set("ai", function (target) {
						var player = _status.event.player;
						return get.damageEffect(target, player, player);
					})
					.forResult();
				if (result?.bool && result.targets?.length) {
					const targets = result.targets.sortBySeat();
					player.line(targets, "green");
					for (const i of targets) {
						i.damage({ source: target, nocard: true });
					}
				}
			} else {
				return;
			}
		},
		ai: {
			order: 1,
			result: {
				target: 1,
				player(player) {
					var bool = true,
						players = game.filterPlayer();
					for (var i = 0; i < players.length; i++) {
						if (players[i] != player && get.attitude(player, players[i]) > 2 && get.attitude(players[i], player) > 2) {
							bool = false;
							break;
						}
					}
					if (bool) {
						return -10;
					}
					if (player.hp == 1) {
						return 1;
					}
					if (game.phaseNumber < game.players.length) {
						return -10;
					}
					if (player.countCards("e") + player.hp <= player.maxHp) {
						return 1;
					}
					return -10;
				},
			},
		},
	},
};

export const translate = {
	re_caifuren: "界蔡夫人",
	re_caifuren_prefix: "界",
	reqieting: "窃听",
	reqieting_info: "其他角色的回合结束时，若其本回合内未造成过伤害，则你可将其装备区内的一张牌置于你的装备区内；若其本回合内未对其他角色使用过牌，则你可摸一张牌。",
	rexianzhou: "献州",
	rexianzhou_info: "限定技，出牌阶段，你可将装备区内的所有牌交给一名其他角色。你回复X点体力，然后对其攻击范围内的至多X名角色各造成1点伤害（X为你以此法给出的牌数）。",
	"#reqieting1": "谋略未定，窃听以察先机。",
	"#reqieting2": "所见相同，何必畏我？",
	"#rexianzhou1": "举州请降，高枕无忧。",
	"#rexianzhou2": "州固可贵，然不及我儿安危。",
	"#re_caifuren:die": "枉费妾身机关算尽……",
};

export const characterTitle = {
	re_caifuren: "襄江的蒲苇",
};

export const rank = "b";

export const rarity = "rare";
