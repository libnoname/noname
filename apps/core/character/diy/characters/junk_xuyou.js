import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	junk_xuyou: {
		sex: "male",
		group: "qun",
		hp: 3,
		skills: ["nzry_chenglve", "junkshicai", "nzry_cunmu"],
	},
};

export const skill = {
	//手杀削弱版许攸
	junkshicai: {
		audio: "nzry_shicai_2",
		trigger: { player: "useCardAfter" },
		filter(event, player) {
			if (!event.cards.filterInD("oe").length) {
				return false;
			}
			return player.getHistory("useCard", evt => get.type2(evt.card) == get.type2(event.card)).indexOf(event) == 0;
		},
		prompt2(event, player) {
			const cards = event.cards.filterInD("oe");
			return "你可以将" + get.translation(cards) + (cards.length > 1 ? "以任意顺序" : "") + "置于牌堆顶，然后摸一张牌";
		},
		async content(event, trigger, player) {
			let result;
			let cards = trigger.cards.filterInD("oe");
			/** @type {[Player, Card[]][]} */
			const loseList = [];

			for (const card of cards) {
				const owner = get.owner(card);
				if (!owner) {
					continue;
				}
				const existed = loseList.find(item => item[0] == owner);
				if (existed) {
					existed[1].push(card);
				} else {
					loseList.push([owner, [card]]);
				}
			}

			if (loseList.length) {
				await game
					.loseAsync({
						lose_list: loseList,
					})
					.setContent("chooseToCompareLose");
			}

			if (cards.length > 1) {
				result = await player
					.chooseToMove({ prompt: "恃才：将牌按顺序置于牌堆顶" })
					.set("list", [["牌堆顶", cards]])
					.set("reverse", _status.currentPhase?.next ? get.attitude(player, _status.currentPhase.next) > 0 : false)
					.set("processAI", list => {
						const sorted = list[0][1].slice(0);
						sorted.sort((a, b) => {
							return (_status.event.reverse ? 1 : -1) * (get.value(b) - get.value(a));
						});
						return [sorted];
					})
					.forResult();

				if (result.bool && result.moved && result.moved[0].length) {
					cards = result.moved[0].slice(0);
				}
			}

			cards.reverse();
			await game.cardsGotoPile(cards, "insert");
			game.log(player, "将", cards, "置于了牌堆顶");
			await player.draw();
		},
		ai: {
			reverseOrder: true,
			skillTagFilter(player) {
				if (
					player.getHistory("useCard", function (evt) {
						return get.type(evt.card) == "equip";
					}).length > 0
				) {
					return false;
				}
			},
		},
	},
	//削弱版段煨
	junklangmie: {
		audio: "langmie",
		trigger: { global: "phaseJieshuBegin" },
		direct: true,
		filter(event, player) {
			if (player == event.player || player.countCards("he") == 0) {
				return false;
			}
			var num = 0;
			if (
				event.player.hasHistory("sourceDamage", function (evt) {
					num += evt.num;
					return num >= 2;
				})
			) {
				return true;
			}
			var map = {};
			return event.player.hasHistory("useCard", function (i) {
				var name = get.type2(i.card, false);
				if (!map[name]) {
					map[name] = true;
					return false;
				}
				return true;
			});
		},
		async content(event, trigger, player) {
			let result;

			// step 0
			const list = [];
			let num = 0;
			const target = trigger.player;
			event.target = target;
			event.choices = [];
			const map = {};

			if (
				target.hasHistory("useCard", i => {
					const name = get.type2(i.card, false);
					if (!map[name]) {
						map[name] = true;
						return false;
					}
					return true;
				})
			) {
				list.push("弃置一张牌，然后摸两张牌");
				event.choices.push("draw");
			}

			if (
				target.hasHistory("sourceDamage", evt => {
					num += evt.num;
					return num >= 2;
				})
			) {
				list.push("弃置一张牌，对" + get.translation(target) + "造成1点伤害");
				event.choices.push("damage");
			}

			result = await player
				.chooseControl("cancel2")
				.set("choiceList", list)
				.set("ai", function () {
					const player = _status.event.player;
					const choices = _status.event.getParent().choices.slice(0);
					choices.push("cancel");
					const choicex = choices.slice(0);
					const getx = function (a) {
						switch (a) {
							case "draw":
								return 2 * get.effect(player, { name: "draw" }, player, player);
							case "damage":
								return get.damageEffect(_status.event.getParent().target, player, player);
							default:
								return 0;
						}
					};
					choices.sort(function (a, b) {
						return getx(b) - getx(a);
					});
					return choicex.indexOf(choices[0]);
				})
				.set("prompt", get.prompt("junklangmie", target))
				.forResult();

			// step 1
			if (result.control == "cancel2") {
				return;
			}

			event.choice = event.choices[result.index];
			result = await player
				.chooseToDiscard("he")
				.set("ai", card => 7 - get.value(card))
				.set("logSkill", event.choice == "draw" ? "junklangmie" : ["junklangmie", target])
				.forResult();

			// step 2
			if (result.bool) {
				if (event.choice == "draw") {
					await player.draw(2);
				} else {
					await target.damage();
				}
			}
		},
	},
};

export const translate = {
	junklangmie: "狼灭",
	junklangmie_info: "其他角色的结束阶段开始时，你可以选择一项：⒈若其本回合内使用过某种类型的牌超过一张，则你弃置一张牌并摸两张牌。⒉若其本回合累计造成过的伤害大于1，则你弃置一张牌，然后对其造成1点伤害。",
	junkshicai: "恃才",
	junkshicai_info: "当你使用牌结算完毕后，若此牌与你本回合使用的牌类型均不同，则你可以将此牌置于牌堆顶，然后摸一张牌。",
	junk_xuyou: "手杀许攸",
	junk_xuyou_prefix: "手杀",
};

export const rank = "bp";

export const rarity = "junk";
