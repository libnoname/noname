import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	star_zhangrang: {
		sex: "male",
		group: "qun",
		hp: 3,
		skills: ["starduhai", "starlingse"],
	},
};

export const skill = {
	//星张让
	starduhai: {
		audio: 2,
		trigger: { target: "useCardToTargeted" },
		filter(event, player) {
			return event.player != player && event.player.isIn() && event.player.getStorage("starduhai_debuff").length < 4;
		},
		logTarget: "player",
		async cost(event, trigger, player) {
			const suits = lib.suit.slice().filter(suit => !trigger.player.getStorage("starduhai_debuff").includes(suit));
			if (!suits.length) {
				return;
			}
			const result = await player
				.chooseControl(suits, "cancel2")
				.set("prompt", get.prompt2(event.skill, trigger.player))
				.set("ai", () => {
					const player = get.player(),
						target = get.event().targetx;
					if (get.attitude(player, target) > 0) {
						return "cancel2";
					}
					return get.event().choices.randomGet();
				})
				.set("targetx", trigger.player)
				.set("choices", suits)
				.forResult();
			if (result?.control != "cancel2") {
				event.result = {
					bool: true,
					cost_data: result.control,
				};
			}
		},
		async content(event, trigger, player) {
			const suit = event.cost_data,
				skill = event.name + "_debuff",
				target = trigger.player;
			player.addTempSkill(skill, { player: "dieAfter" });
			target.markAuto(skill, [suit]);
			game.log(target, "获得了一个", `#g【蠹】(${get.translation(suit)})`);
		},
		subSkill: {
			debuff: {
				onremove(player, skill) {
					if (!game.hasPlayer(target => target != player && target.hasSkill("starduhai"))) {
						game.players.forEach(target => {
							target.unmarkAuto(skill, target.getStorage(skill));
							delete target.storage[skill];
						});
					}
				},
				charlotte: true,
				forced: true,
				intro: {
					content: storage => `已获得标记：<span class=thundertext>${storage.reduce((str, suit) => str + get.translation(suit), "")}</span>`,
				},
				trigger: { global: "phaseEnd" },
				filter(event, player) {
					return event.player.hasCard(card => event.player.getStorage("starduhai_debuff").includes(get.suit(card, event.player)), "h");
				},
				logTarget: "player",
				async content(event, trigger, player) {
					const skill = event.name,
						target = trigger.player,
						suits = target.getStorage(skill).filter(suit => target.hasCard(card => get.suit(card, target) == suit, "h"));
					await target.loseHp(suits.length);
					if (!target?.isIn()) {
						return;
					}
					target.unmarkAuto(skill, suits);
					game.log(target, "移去了", get.cnNumber(suits.length), "个", `#g【蠹】(${suits.reduce((str, suit) => str + get.translation(suit), "")})`);
				},
			},
		},
	},
	starlingse: {
		audio: 2,
		enable: "phaseUse",
		usable: 1,
		filter(event, player) {
			return player.countCards("he") && game.hasPlayer(target => target != player);
		},
		filterCard: true,
		filterTarget: lib.filter.notMe,
		lose: false,
		discard: false,
		delay: false,
		check(card) {
			return 6 - get.value(card);
		},
		async content(event, trigger, player) {
			const card = event.cards[0],
				type = get.type2(card, false),
				target = event.targets[0];
			await player.give(card, target);
			const cards = target.getCards("he", cardx => get.type2(cardx) == type),
				sha = get.autoViewAs({ name: "sha", isCard: true });
			let gain = [];
			if (cards.length > 0 && cards.length <= 2) {
				gain = cards.slice();
			} else if (cards.length > 2) {
				gain = cards.randomGets(2);
			}
			await player.gain(gain, target, "giveAuto", "bySelf");
			if (cards.length < 2 && target.canUse(sha, player, false, false)) {
				await target.useCard(sha, player, false);
				if (player.hasHistory("damage", evt => evt.getParent(3) == event)) {
					delete player.getStat("skill")[event.name];
					game.log(player, "重置了", "#g【令色】");
				}
			}
		},
		ai: {
			order: 5,
			result: {
				target: -1,
			},
		},
	},
};

export const translate = {
	star_zhangrang: "星张让",
	star_zhangrang_prefix: "星",
	starduhai: "蠹害",
	starduhai_info: "你成为其他角色使用牌的目标后，你可以选择一种花色，然后令其增加此花色的「蠹」标记。该角色的回合结束时，若其手牌中有与「蠹」花色相同的牌，则其失去对应花色数点体力，然后移去这些花色的「蠹」。",
	starlingse: "令色",
	starlingse_info: "出牌阶段限一次，你可交给一名其他角色一张牌，然后随机获得该角色与此牌类型相同的两张牌，不足两张则视为其对你使用一张【杀】 。若此【杀】造成伤害，则此技能视为未发动过。",
	"#starduhai1": "朝堂好似大染缸，进来了，休想清白出去！",
	"#starduhai2": "后生，你也配打咱家主意？",
	"#starlingse1": "陛下尚唤咱家一声阿耶，你怎得张不开嘴？",
	"#starlingse2": "这宫里的水深的很，你呀，把握不住！",
	"#star_zhangrang:die": "先皇呀，小陛下他拿咱不当人！",
};

export const characterTitle = {
	star_zhangrang: "斗筲穿窬",
};

export const rank = "b";

export const rarity = "rare";
