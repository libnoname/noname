import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	tw_gongsunfan: {
		sex: "male",
		group: "qun",
		hp: 4,
		skills: ["twhuiyuan", "twshoushou"],
		names: "公孙|范",
	},
};

export const skill = {
	//公孙范
	twhuiyuan: {
		audio: 2,
		trigger: { player: "useCardAfter" },
		filter(event, player) {
			const evt = event.getParent("phaseUse");
			if (!evt || evt.player !== player) {
				return false;
			}
			const type = get.type2(event.card);
			return !player.hasHistory("gain", evtx => {
				if (evtx.getParent("phaseUse") !== evt) {
					return false;
				}
				return evtx.cards.some(card => get.type2(card) === type);
			});
		},
		async cost(event, trigger, player) {
			const prompt2 = `展示一名角色的一张手牌。若展示牌为${get.translation(get.type2(trigger.card))}牌，则你获得之，否则其弃置之并摸一张牌。然后若其在你的攻击范围内，且你不在其攻击范围内，你对其造成1点伤害`;
			event.result = await player
				.chooseTarget({
					prompt: get.prompt(event.skill),
					prompt2,
					filterTarget: (card, player, target) => target.hasCards("h"),
					ai: target => {
						const player = _status.event.player;
						const att = get.attitude(player, target);
						return -att + (player.inRange(target) && !target.inRange(player) ? get.damageEffect(target, player, player) / 3 : 0);
					},
				})
				.forResult();
		},
		async content(event, trigger, player) {
			const target = event.targets[0];
			const cardResult = await player
				.choosePlayerCard({
					target,
					position: "h",
					forced: true,
					prompt: `回援：展示${get.translation(target)}一张手牌`,
				})
				.forResult();
			if (!cardResult.bool) {
				return;
			}
			const card = cardResult.cards[0];
			await target.showCards([card], `${get.translation(target)}【回援】展示`);
			if (get.type2(card) === get.type2(trigger.card)) {
				if (lib.filter.canBeGained(card, target, player)) {
					await player.gain({
						cards: [card],
						source: target,
						animate: "giveAuto",
						bySelf: true,
					});
				}
			} else if (lib.filter.canBeDiscarded(card, target, player)) {
				await target.discard({
					cards: [card],
					discarder: player,
				});
				await target.draw();
			}
			if (player.inRange(target) && !target.inRange(player)) {
				game.log(player, "触发了", "#y搏击", "效果");
				player.line(target);
				await target.damage({});
			}
		},
		ai: {
			expose: 0.2,
			threaten: 3,
		},
	},
	twshoushou: {
		audio: 2,
		trigger: {
			player: "gainAfter",
			global: "loseAsyncAfter",
		},
		filter(event, player) {
			var cards = event.getg(player);
			if (!cards.length) {
				return false;
			}
			return (
				game.hasPlayer(current => {
					return event.getl(current).cards2.length;
				}) &&
				game.hasPlayer(current => {
					return current.inRange(player);
				})
			);
		},
		forced: true,
		locked: false,
		group: "twshoushou_damage",
		onremove(player) {
			if (player.countMark("twshoushou_plus") - player.countMark("twshoushou_minus") == 0) {
				player.removeSkill("twshoushou_distance");
			}
		},
		async content(event, trigger, player) {
			player.addSkill("twshoushou_distance");
			player.addMark("twshoushou_plus", 1, false);
		},
		ai: {
			neg: true,
		},
		subSkill: {
			damage: {
				audio: "twshoushou",
				trigger: {
					player: "damageEnd",
					source: "damageSource",
				},
				filter(event, player) {
					return game.hasPlayer(current => {
						return current != player && !current.inRange(player);
					});
				},
				forced: true,
				locked: false,
				async content(event, trigger, player) {
					player.addSkill("twshoushou_distance");
					player.addMark("twshoushou_minus", 1, false);
				},
			},
			distance: {
				mark: true,
				marktext: "绶",
				intro: {
					markcount(storage, player) {
						return player.countMark("twshoushou_plus") - player.countMark("twshoushou_minus");
					},
					content(storage, player) {
						var dis = player.countMark("twshoushou_plus") - player.countMark("twshoushou_minus");
						return "其他角色至你的距离" + (dis >= 0 ? "+" : "") + dis;
					},
				},
				mod: {
					globalTo(from, to, distance) {
						return distance + to.countMark("twshoushou_plus") - to.countMark("twshoushou_minus");
					},
				},
			},
		},
	},
};

export const translate = {
	tw_gongsunfan: "公孙范",
	twhuiyuan: "回援",
	twhuiyuan_info: `当你于出牌阶段使用牌结算结束后，若你未于此阶段获得过此类型的牌，你可以展示一名角色的一张手牌，若此牌与你使用的牌类型相同，你获得此牌，否则你弃置此牌，然后其摸一张牌。${get.poptip("rule_youji")}：对其造成1点伤害。`,
	twshoushou: "收绶",
	twshoushou_info: "①当你获得其他角色的牌时，若你在任意角色的攻击范围内，其他角色至你的距离+1。②当你造成或受到伤害后，若你不在任意其他角色的攻击范围内，其他角色至你的距离-1。",
	"#twhuiyuan1": "起渤海之兵，襄吾兄成事！",
	"#twhuiyuan2": "发一州之力，随手足之势！",
	"#twshoushou1": "此印既授，吾自当收之！",
	"#twshoushou2": "本初虽已示弱，此仇亦不能饶！",
	"#tw_gongsunfan:die": "公孙氏之业，终付之一炬……",
};

export const characterTitle = {
	tw_gongsunfan: "助瓒讨袁",
};
