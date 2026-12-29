import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	key_hiroto: {
		sex: "male",
		group: "key",
		hp: 3,
		skills: ["hiroto_huyu", "hiroto_tuolao"],
		names: "铃木|央人",
	},
};

export const skill = {
	//铃木央人
	hiroto_huyu: {
		trigger: { global: "phaseUseEnd" },
		noHidden: true,
		filter(event, player) {
			return player != event.player && player.hasSkill("hiroto_huyu") && !player.hasSkill("hiroto_zonglve") && event.player.countCards("h") > 0;
		},
		async cost(event, trigger, player) {
			event.result = await trigger.player
				.chooseCard(2, "h", "是否对" + get.translation(player) + "发动【虎驭】？", "将两张手牌交给该角色，然后令其获得〖纵略〗并于下回合获得该角色得到的所有牌")
				.set(
					"goon",
					(function () {
						let source = trigger.player;
						if (get.attitude(source, player) > 0) {
							return 7;
						}
						if (source.hp > 2) {
							return 4;
						}
						return 0;
					})()
				)
				.set("ai", card => {
					return _status.event.goon - get.value(card);
				})
				.forResult();
		},
		async content(event, trigger, player) {
			const { cards } = event;
			const target = trigger.player;
			await target.give(cards, player);
			player.storage.hiroto_huyu2 = target;
			player.addSkills("hiroto_zonglve");
			player.addSkill("hiroto_huyu2");
		},
		derivation: "hiroto_zonglve",
	},
	hiroto_huyu2: {
		trigger: { player: "phaseEnd" },
		forced: true,
		popup: false,
		charlotte: true,
		async content(event, trigger, player) {
			player.removeSkill("hiroto_huyu2");
			await player.removeSkills("hiroto_zonglve");
			player.removeGaintag("hiroto_huyu2");
			let target = player.storage.hiroto_huyu2;
			if (target && target.isIn()) {
				let cards = [];
				player.getHistory("gain", function (evt) {
					cards.addArray(evt.cards);
				});
				let he = player.getCards("he");
				cards = cards.filter(card => {
					return he.includes(card);
				});
				if (cards.length) {
					target.gain(cards, player, "giveAuto", "bySelf");
				}
			}
		},
		mark: "character",
		intro: { content: "已成为$的工具人" },
		group: "hiroto_huyu_gain",
	},
	hiroto_huyu_gain: {
		trigger: { player: "gainBegin" },
		silent: true,
		filter(event, player) {
			if (player == _status.currentPhase) {
				event.gaintag.add("hiroto_huyu2");
			}
			return false;
		},
	},
	hiroto_zonglve: {
		enable: "phaseUse",
		usable: 1,
		filter(event, player) {
			return (
				player.countCards("h") > 0 &&
				game.hasPlayer(current => {
					return current != player && current.countCards("h") > 0;
				})
			);
		},
		filterTarget(card, player, target) {
			return target != player && target.countCards("h") > 0;
		},
		filterCard: true,
		delay: false,
		charlotte: true,
		position: "h",
		discard: false,
		lose: false,
		async content(event, trigger, player) {
			const { target, cards } = event;
			const chooseResult = await player.choosePlayerCard(true, target, "h").forResult();
			const targetCard = chooseResult.cards[0];
			player.$compare(cards[0], target, targetCard);
			game.log(player, "展示了", cards[0]);
			game.log(target, "展示了", targetCard);
			await game.delay(3.5);
			game.broadcastAll(ui.clear);
			if (get.color(cards[0], player) == get.color(targetCard, target)) {
				await target.damage("nocard");
				await target.discard(targetCard).set("animate", false);
			} else {
				await player.gainPlayerCard(target, true, 2, "hej");
			}
		},
		mod: {
			maxHandcard(player, num) {
				return num + 3;
			},
		},
		ai: {
			order: 7,
			result: {
				target: -1,
			},
		},
	},
	hiroto_tuolao: {
		trigger: { player: "phaseAfter" },
		forced: true,
		juexingji: true,
		skillAnimation: true,
		animationColor: "water",
		filter(event, player) {
			return (
				player.phaseNumber > 1 &&
				!player.getHistory("lose", function (evt) {
					return evt.getParent(2).name == "hiroto_huyu2";
				}).length
			);
		},
		async content(event, trigger, player) {
			player.awakenSkill(event.name);
			await player.draw(3);
			await player.changeSkills(["hiroto_zonglve"], ["hiroto_huyu"]);
		},
	},
};

export const translate = {
	key_hiroto: "铃木央人",
	hiroto_huyu: "虎驭",
	hiroto_huyu2: "虎驭",
	hiroto_huyu_info: `其他角色的出牌阶段结束时，若你没有技能${get.poptip("hiroto_zonglve")}，则其可将两张手牌交给你。若如此做，你获得${get.poptip("hiroto_zonglve")}。你的下回合结束时，你失去${get.poptip("hiroto_zonglve")}并将本回合内得到的所有牌交给该角色。`,
	hiroto_zonglve: "纵略",
	hiroto_zonglve_info: "异能技，你的手牌上限+3。出牌阶段限一次，你可以将一张手牌背面朝下放置，并展示一名其他角色的一张手牌。若这两张牌：颜色相同，你对其造成1点伤害并弃置其展示的牌。颜色不同，你获得该角色区域内的两张牌。",
	hiroto_zonglve_append: `<span style="font-family:yuanli">异能技：带有Charlotte标签，带有该标签的技能不受【技能失效】效果以及【技能失去】效果的影响</span>`,
	hiroto_tuolao: "脱牢",
	hiroto_tuolao_info: `觉醒技，回合结束后，若此回合不是你的第一个回合且你此回合未因${get.poptip("hiroto_huyu")}失去过牌，则你摸三张牌，失去${get.poptip("hiroto_huyu")}并获得${get.poptip("hiroto_zonglve")}。`,
};

export const rank = "a";

export const rarity = "epic";
