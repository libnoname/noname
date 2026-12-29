import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	caochong: {
		sex: "male",
		group: "wei",
		hp: 3,
		skills: ["chengxiang", "renxin"],
	},
};

export const skill = {
	chengxiang: {
		audio: 2,
		trigger: { player: "damageEnd" },
		filter(event, player) {
			return event.num > 0;
		},
		//模版继承会用到，别问，问就是四个称象合一起，全靠event.name分效果
		//能拿的牌的点数和
		maxNum: 13,
		//亮出牌的数量
		getNum(player, num) {
			return num;
		},
		//拿完牌之后的回调
		async callback(event, trigger, player) {
			return;
		},
		frequent: true,
		async content(event, trigger, player) {
			const num = get.info(event.name).getNum(player, 4);
			event.showCards ??= [];
			const cards = [];
			event.cards = cards;
			//给肌肉曹冲用的，修改称象亮出的牌
			await event.trigger("chengxiangShowBegin");
			cards.addArray(event.showCards);
			if (num > cards.length) {
				cards.addArray(get.cards(num - cards.length));
			}
			await player.showCards(cards, `${get.translation(player)}发动了〖${get.translation(event.name)}〗`, true).set("clearArena", false);
			const maxNum = get.info(event.name).maxNum;
			const result = await player
				.chooseCardButton(cards, `称象：选择任意张点数不大于${maxNum}的牌`, [1, Infinity], true)
				.set("filterButton", function (button) {
					let num = 0;
					for (const selectedButton of ui.selected.buttons) {
						num += get.number(selectedButton.link);
					}
					return num + get.number(button.link) <= _status.event.maxNum;
				})
				.set("maxNum", maxNum)
				.set("ai", function (button) {
					let player = _status.event.player,
						name = get.name(button.link),
						val = get.value(button.link, player);
					if (name === "tao") {
						return val + 2 * Math.min(3, 1 + player.getDamagedHp());
					}
					if (name === "jiu" && player.hp < 3) {
						return val + 2 * (2.8 - player.hp);
					}
					if (name === "wuxie" && player.countCards("j") && !player.hasWuxie()) {
						return val + 5;
					}
					if (player.hp > 1 && (player.hasSkill("renxin") || player.hasSkill("olrenxin")) && player.hasFriend() && get.type(button.link) === "equip") {
						return val + 4;
					}
					return val;
				})
				.forResult();
			game.broadcastAll(ui.clear);
			if (result.links?.length) {
				const { links } = result;
				event.cards2 = links;
				await player.gain(links, "gain2");
				await get.info(event.name).callback(event, trigger, player);
			}
		},
		ai: {
			maixie: true,
			maixie_hp: true,
			effect: {
				target(card, player, target) {
					if (get.tag(card, "damage")) {
						if (player.hasSkillTag("jueqing", false, target)) {
							return [1, -2];
						}
						if (!target.hasFriend()) {
							return;
						}
						if (target.hp >= 4) {
							return [1, 2];
						}
						if (target.hp == 3) {
							return [1, 1.5];
						}
						if (target.hp == 2) {
							return [1, 0.5];
						}
					}
				},
			},
		},
	},
	/*chengxiang: {
		audio: 2,
		trigger: { player: "damageEnd" },
		filter(event, player) {
			return event.num > 0;
		},
		frequent: true,
		async content(event, trigger, player) {
			let num = 4;
			if (!event.showCards) {
				event.showCards = [];
			}
			await event.trigger("chengxiangShowBegin");
			if (event.name == "olchengxiang") {
				let mark = player.countMark("olchengxiang");
				num += mark;
				player.removeMark("olchengxiang", mark, false);
			}
			const cards = [];
			if (num > event.showCards.length) {
				cards.addArray(get.cards(num - event.showCards.length));
				await game.cardsGotoOrdering(cards);
			}
			cards.addArray(event.showCards);
			const videoId = lib.status.videoId++;
			game.broadcastAll(
				function (player, id, cards, num) {
					var str;
					if (player == game.me && !_status.auto) {
						str = "称象：选择任意张点数不大于" + num + "的牌";
					} else {
						str = "称象";
					}
					var dialog = ui.create.dialog(str, cards);
					dialog.videoId = id;
				},
				player,
				videoId,
				cards,
				event.name == "oldchengxiang" ? 12 : 13
			);
			const time = get.utc();
			game.addVideo("showCards", player, ["称象", get.cardsInfo(cards)]);
			game.addVideo("delay", null, 2);
			const next = player.chooseButton([0, Infinity]);
			next.set("dialog", videoId);
			next.set("filterButton", function (button) {
				let num = 0;
				for (let i = 0; i < ui.selected.buttons.length; i++) {
					num += get.number(ui.selected.buttons[i].link);
				}
				return num + get.number(button.link) <= _status.event.maxNum;
			});
			next.set("maxNum", event.name == "oldchengxiang" ? 12 : 13);
			next.set("ai", function (button) {
				let player = _status.event.player,
					name = get.name(button.link),
					val = get.value(button.link, player);
				if (name === "tao") {
					return val + 2 * Math.min(3, 1 + player.getDamagedHp());
				}
				if (name === "jiu" && player.hp < 3) {
					return val + 2 * (2.8 - player.hp);
				}
				if (name === "wuxie" && player.countCards("j") && !player.hasWuxie()) {
					return val + 5;
				}
				if (player.hp > 1 && player.hasSkill("renxin") && player.hasFriend() && get.type(button.link) === "equip") {
					return val + 4;
				}
				return val;
			});
			const result = await next.forResult();
			let cards2 = [];
			if (result.bool && result.links) {
				for (let i = 0; i < result.links.length; i++) {
					cards2.push(result.links[i]);
					cards.remove(result.links[i]);
				}
			} else {
				return;
			}
			let timex = 1000 - (get.utc() - time);
			if (timex > 0) {
				await game.delay(0, timex);
			}
			game.broadcastAll("closeDialog", videoId);
			await player.gain(cards2, "gain2");
			if (event.name == "olchengxiang") {
				let num = cards2.reduce((num, i) => {
					return num + get.number(i, player);
				}, 0);
				if (num == 13) {
					player.addMark("olchengxiang", 1, false);
				}
			}
		},
		ai: {
			maixie: true,
			maixie_hp: true,
			effect: {
				target(card, player, target) {
					if (get.tag(card, "damage")) {
						if (player.hasSkillTag("jueqing", false, target)) {
							return [1, -2];
						}
						if (!target.hasFriend()) {
							return;
						}
						if (target.hp >= 4) {
							return [1, 2];
						}
						if (target.hp == 3) {
							return [1, 1.5];
						}
						if (target.hp == 2) {
							return [1, 0.5];
						}
					}
				},
			},
		},
	},*/
	oldrenxin: {
		audio: "renxin",
		trigger: { global: "dying" },
		//priority:6,
		filter(event, player) {
			return event.player != player && event.player.hp <= 0 && player.countCards("h") > 0;
		},
		check(event, player) {
			if (get.attitude(player, event.player) <= 0) {
				return false;
			}
			if (player.countCards("h", { name: ["tao", "jiu"] }) + event.player.hp < 0) {
				return false;
			}
			return true;
		},
		async content(event, trigger, player) {
			await player.turnOver();
			await player.give(player.getCards("h"), trigger.player);
			await trigger.player.recover();
		},
	},
	renxin: {
		trigger: { global: "damageBegin4" },
		audio: 2,
		audioname: ["re_caochong"],
		//priority:6,
		filter(event, player) {
			return event.player != player && event.player.hp == 1 && player.countCards("he", { type: "equip" }) > 0;
		},
		async cost(event, trigger, player) {
			event.result = await player
				.chooseToDiscard({
					prompt: get.prompt("renxin", trigger.player),
					prompt2: "弃置一张装备牌并将武将牌翻面，然后防止" + get.translation(trigger.player) + "受到的伤害",
					filterCard: get.filter({ type: "equip" }),
					position: "he",
					ai(card) {
						const player = get.player();
						if (get.attitude(player, _status.event.getTrigger().player) > 3) {
							return 11 - get.value(card);
						}
						return -1;
					},
				})
				.set("chooseonly", true)
				.forResult();
		},
		logTarget: "player",
		async content(event, trigger, player) {
			await player.discard({
				cards: event.cards,
				discarder: player,
			});
			await player.turnOver();
			trigger.cancel();
		},
		ai: {
			expose: 0.5,
		},
	},
};

export const translate = {
	caochong: "曹冲",
	chengxiang: "称象",
	renxin: "仁心",
	oldrenxin: "仁心",
	chengxiang_info: "当你受到伤害后，你可以亮出牌堆顶的四张牌。然后获得其中任意数量点数之和不大于13的牌。",
	renxin_info: "当体力值为1的一名其他角色受到伤害时，你可以将武将牌翻面并弃置一张装备牌，然后防止此伤害。",
	renxin_info_guozhan: "当体力值为1的一名其他角色受到伤害时，你可以将武将牌叠置并弃置一张装备牌，然后防止此伤害。",
	oldrenxin_info: "其他角色进入濒死状态时，你可以将所有手牌交给该角色并翻面，然后该角色回复1点体力。",
	"#chengxiang1": "依我看，小事一桩。",
	"#chengxiang2": "孰重孰轻，一称便知。",
	"#renxin1": "仁者爱人，人恒爱之。",
	"#renxin2": "有我在，别怕。",
	"#caochong:die": "子桓哥哥……",
};

export const characterTitle = {
	caochong: "仁爱的神童",
};

export const characterIntro = {
	caochong: "字仓舒，曹操之子。从小聪明仁爱，与众不同，深受曹操喜爱。留有“曹冲称象”的典故。曹操几次对群臣夸耀他，有让他继嗣之意。可惜曹冲在建安十三病逝，年仅13岁。",
};

export const rank = "bm";

export const rarity = "rare";
