import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	sunziliufang: {
		sex: "male",
		group: "wei",
		hp: 3,
		skills: ["guizao", "jiyu"],
		names: "孙|资-刘|放",
	},
};

export const skill = {
	guizao: {
		audio: 2,
		trigger: { player: "phaseDiscardEnd" },
		direct: true,
		filter(event, player) {
			if (event.cards && event.cards.length > 1) {
				var suits = [];
				for (var i = 0; i < event.cards.length; i++) {
					var suit = get.suit(event.cards[i]);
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
			player.chooseDrawRecover({
				prompt: get.prompt("guizao"),
				prompt2: "摸一张牌或回复1点体力",
			}).logSkill = "guizao";
		},
	},
	jiyu: {
		audio: 2,
		enable: "phaseUse",
		locked: false,
		filter(event, player) {
			if (!player.getStat().skill.jiyu || !player.storage.jiyu2) {
				return true;
			}
			var hs = player.getCards("h");
			for (var i = 0; i < hs.length; i++) {
				if (!player.storage.jiyu2.includes(get.suit(hs[i]))) {
					return true;
				}
			}
			return false;
		},
		filterTarget(card, player, target) {
			return target.countCards("h") > 0 && (!player.storage.jiyu || !player.storage.jiyu.includes(target));
		},
		async content(event, trigger, player) {
			const { target } = event;
			let result;
			const evt = event.getParent("phaseUse");
			if (evt && evt.name == "phaseUse" && !evt.jiyu) {
				evt.jiyu = true;
				const next = game.createEvent("jiyu_clear");
				_status.event.next.remove(next);
				evt.after.push(next);
				next.player = player;
				next.setContent(async (event, trigger, player) => {
					game.broadcastAll(player => {
						delete player.storage.jiyu;
						delete player.storage.jiyu2;
					}, player);
				});
			}
			player.storage.jiyu ??= [];
			player.storage.jiyu.push(target);
			let spade = true;
			if (player.isTurnedOver() || get.attitude(target, player) > 0 || target.hp <= 2) {
				spade = false;
			}
			result = await target
				.chooseToDiscard({
					position: "h",
					forced: true,
					ai(card) {
						if (get.suit(card) == "spade") {
							if (_status.event.spade) {
								return 10 - get.value(card);
							}
							return -10 - get.value(card);
						}
						if (_status.event.getParent().player.storage.jiyu2 && _status.event.getParent().player.storage.jiyu2.includes(get.suit(card))) {
							return -3 - get.value(card);
						}
						return -get.value(card);
					},
				})
				.set("spade", spade)
				.forResult();
			if (!result.cards || !result.cards.length) {
				return;
			}
			const card = result.cards[0];
			if (get.suit(card, target) === "spade") {
				await player.turnOver();
				await target.loseHp();
			}
			player.storage.jiyu2 ??= [];
			player.storage.jiyu2.add(get.suit(card));
		},
		onremove: ["jiyu", "jiyu2"],
		ai: {
			order: 9,
			result: {
				target(player, target) {
					if (player.isTurnedOver() || target.countCards("h") <= 3) {
						return -1;
					}
					return 0;
				},
			},
		},
		mod: {
			cardEnabled(card, player) {
				if (player.storage.jiyu2 && player.storage.jiyu2.includes(get.suit(card))) {
					return false;
				}
			},
			cardSavable(card, player) {
				if (player.storage.jiyu2 && player.storage.jiyu2.includes(get.suit(card))) {
					return false;
				}
			},
		},
	},
	jiyu2: {
		trigger: { player: ["phaseUseBegin", "phaseUseAfter"] },
		silent: true,
		sourceSkill: "jiyu",
		async content(event, trigger, player) {
			player.storage.jiyu = [];
			player.storage.jiyu2 = [];
		},
	},
};

export const translate = {
	sunziliufang: "孙资刘放",
	guizao: "瑰藻",
	guizao_info: "弃牌阶段结束时，若你于此阶段弃置牌的数量不小于2且它们的花色各不相同，你可以回复1点体力或摸一张牌。",
	jiyu: "讥谀",
	jiyu_info: `出牌阶段限一次，你可以令一名角色弃置一张手牌。若如此做，你不能使用与之相同花色的牌，直到回合结束。若其以此法弃置的牌为黑桃，你翻面并令其失去1点体力。若你有未被此技能限制的手牌，则你可以继续发动此技能，但不能选择本回合已经选择过的目标。`,
	"#guizao1": "这都是陛下的恩泽呀。",
	"#guizao2": "陛下盛宠，臣万莫敢忘。",
	"#jiyu1": "陛下，此人不堪大用。",
	"#jiyu2": "尔等玩忽职守，依诏降职处置。",
	"#sunziliufang:die": "唉，树倒猢狲散，鼓破众人捶呀……",
};

export const characterTitle = {
	sunziliufang: "服谗搜慝",
};

export const characterIntro = {
	sunziliufang: "孙资在曹操手下历任县令，参丞相军事；刘放曾有劝王松归顺曹操之举，为曹操所欣赏，遂招为司空府官，又外放历任几处县令。魏国初建之际，孙资与刘放俱任秘书郎。曹丕继位后，二人一同掌握机密。曹睿病危时，二人力荐曹爽，又推荐招回司马懿辅政。最后，曹睿独召曹爽、司马懿、刘放、孙资同受诏命，而免去曹宇、夏侯献、曹肇、秦朗的官职。",
};

export const rank = "bm";

export const rarity = "rare";
