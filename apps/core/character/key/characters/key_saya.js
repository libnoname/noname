import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	key_saya: {
		sex: "female",
		group: "key",
		hp: 3,
		skills: ["saya_shouji", "saya_powei"],
		names: "朱鹭户|彩",
	},
};

export const skill = {
	//朱鹭户沙耶
	saya_powei: {
		audio: 2,
		trigger: { player: "phaseAfter" },
		limited: true,
		locked: false,
		skillAnimation: true,
		animationColor: "metal",
		filter(event, player) {
			return (
				event.type != "saya_powei" &&
				game.hasPlayer(current => {
					return current.hp > player.hp;
				})
			);
		},
		async cost(event, trigger, player) {
			event.result = await player
				.chooseTarget(get.prompt2(event.skill), function (card, saya, kyousuke) {
					return kyousuke.hp > saya.hp;
				})
				.set("ai", target => {
					let player = _status.event.player;
					let att = get.attitude(player, target);
					if (att >= -2) {
						return 0;
					}
					if (target != get.zhu(target) && player.hasUnknown()) {
						return 0;
					}
					if (target.getEquip(3) && !player.getEquip(4)) {
						att /= 2;
					}
					if (player.hp <= 1) {
						att *= 1.5;
					}
					return -att;
				})
				.forResult();
		},
		async content(event, trigger, player) {
			const target = event.targets[0];
			player.awakenSkill(event.name);
			await game.delay(3);
			let next = game.createEvent("saya_powei_loop", false, trigger);
			next.playertrue = player;
			next.playerfalse = target;
			next.setContent(lib.skill.saya_powei.content2);
		},
		async content2(event, trigger, player) {
			let count = 0;
			let stat = true;
			let current = event["player" + stat];

			game.countPlayer2(current => {
				if (current != event.playertrue && current != event.playerfalse) {
					current.addSkill("saya_nodis");
				}
			});
			event.playertrue.addSkill("saya_judge");

			while (true) {
				count++;
				await current.phase().set("type", "saya_powei");

				if (count == 9 || event.playertrue.isDead() || event.playerfalse.isDead()) {
					game.countPlayer2(current => {
						current.removeSkill("saya_nodis");
						current.removeSkill("saya_judge");
					});
					break;
				}

				stat = !stat;
				current = event["player" + stat];
			}
		},
	},
	saya_nodis: {
		group: "undist",
		mark: true,
		intro: { content: "不计入距离和座次的计算" },
	},
	saya_judge: {
		trigger: { player: "phaseBegin" },
		forced: true,
		popup: false,
		filter(event, player) {
			return event.type == "saya_powei" && player == event.getParent().playertrue;
		},
		async content(event, trigger, player) {
			const result = await player
				.judge(card => (get.color(card) == "red" ? 5 : 0))
				.set("judge2", result => (result.bool ? true : false))
				.forResult();
			if (result.bool) {
				player.line(trigger.getParent().playerfalse);
				await trigger.getParent().playerfalse.damage();
			}
		},
	},
	saya_shouji: {
		audio: 2,
		trigger: { player: "useCardAfter" },
		filter(event, player) {
			return event.cards.filterInD().length > 0;
		},
		usable: 1,
		async cost(event, trigger, player) {
			const goon = (function () {
				let num = 0;
				let cards = trigger.cards.filterInD();
				for (let i = 0; i < cards.length; i++) {
					num += player.getUseValue(cards[i]);
				}
				return (
					player.countCards("h", card => {
						return player.getUseValue(card, null, true) > num;
					}) == 0
				);
			})();
			event.result = await player
				.chooseTarget(get.prompt2(event.skill), lib.filter.notMe)
				.set("ai", target => {
					if (!_status.event.goon) {
						return 0;
					}
					let player = _status.event.player;
					let cards = _status.event.getTrigger().cards.filterInD();
					let att = get.attitude(player, target);
					let num = 0;
					for (let i = 0; i < cards.length; i++) {
						num += target.getUseValue(cards[i]);
					}
					return Math.max(num, 0.1) * att;
				})
				.set("goon", goon)
				.forResult();
		},
		async content(event, trigger, player) {
			const target = event.targets[0],
				cards = trigger.cards.filterInD();
			await target.gain(cards, "gain2", "log");
			const result = await target
				.chooseToUse({
					cards: cards,
					filterCard(card) {
						if (get.itemtype(card) != "card" || !_status.event.cards || !_status.event.cards.includes(card)) {
							return false;
						}
						return lib.filter.filterCard.apply(this, arguments);
					},
					prompt: "是否使用得到的牌中的一张？",
				})
				.forResult();
			if (result.bool) {
				await player.draw();
			}
		},
	},
};

export const translate = {
	key_saya: "朱鹭户沙耶",
	//你不能以此法使用〖回魂〗
	saya_shouji: "授计",
	saya_shouji_info: "每回合限一次，当你使用的牌结算完成后，你可以将此牌对应的所有实体牌交给一名其他角色。其可以使用这些牌中的一张，若如此做，你摸一张牌。",
	saya_powei: "破围",
	saya_powei_info: "限定技，回合结束后，你可以选择一名体力值大于你的其他角色。你与其交替进行额外回合，直到你与其中的一名角色死亡或进行到九个回合。你于回合开始时进行判定，若结果为红色，则你对其造成1点伤害。此过程中其他角色不计入距离和座次计算。",
	saya_judge: "破围",
	saya_nodis: "破围",
	"#saya_shouji1": "じゃあ…Game Start!",
	"#saya_shouji2": "いくつかポイントがあるの",
	"#saya_powei1": "決して任務には失敗しないんだ！",
	"#saya_powei2": "ただ、もう一度だけトライさせてもらえるかしら",
	"#key_saya:die": "砰——",
};

export const rank = "a";

export const rarity = "legend";
