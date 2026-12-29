import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	zhangyi: {
		sex: "male",
		group: "shu",
		hp: 4,
		skills: ["wurong", "shizhi"],
	},
};

export const skill = {
	shizhi: {
		mod: {
			cardname(card, player, name) {
				if (card.name == "shan" && player.hp == 1) {
					return "sha";
				}
			},
		},
		ai: {
			skillTagFilter(player) {
				if (!player.countCards("h", "shan")) {
					return false;
				}
				if (player.hp != 1) {
					return false;
				}
			},
			respondSha: true,
			neg: true,
		},
		audio: 2,
		trigger: { player: ["useCard1", "respond"] },
		firstDo: true,
		forced: true,
		filter(event, player) {
			return event.card.name == "sha" && !event.skill && event.cards.length == 1 && event.cards[0].name == "shan";
		},
		async content(event, trigger, player) {},
	},
	wurong: {
		audio: 2,
		enable: "phaseUse",
		usable: 1,
		filter(event, player) {
			return player.countCards("h") > 0;
		},
		filterTarget(card, player, target) {
			return target.countCards("h") > 0 && target != player;
		},
		async content(event, trigger, player) {
			const { target } = event;
			if (target.countCards("h") == 0 || player.countCards("h") == 0) {
				return;
			}

			const sendback = () => {
				if (_status.event !== event) {
					return () => {
						event.resultOL = _status.event.resultOL;
					};
				}
			};
			if (player.isOnline()) {
				player.wait(sendback);
				event.ol = true;
				player.send(() => {
					game.me
						.chooseCard(true)
						.set("glow_result", true)
						.set("ai", () => Math.random());
					game.resume();
				});
			} else {
				event.localPlayer = true;
				const result = await player
					.chooseCard(true)
					.set("glow_result", true)
					.set("ai", () => Math.random())
					.forResult();
				event.card1 = result.cards[0];
			}
			if (target.isOnline()) {
				target.wait(sendback);
				event.ol = true;
				target.send(() => {
					const rand = Math.random() < 0.4;
					game.me
						.chooseCard(true)
						.set("glow_result", true)
						.set("ai", card => {
							if (rand) {
								return card.name == "shan" ? 1 : 0;
							}
							return card.name == "shan" ? 0 : 1;
						});
					game.resume();
				});
			} else {
				event.localTarget = true;
				const rand = Math.random() < 0.4;
				const result = await target
					.chooseCard(true)
					.set("glow_result", true)
					.set("ai", card => {
						if (rand) {
							return card.name == "shan" ? 1 : 0;
						}
						return card.name == "shan" ? 0 : 1;
					})
					.forResult();
				event.card2 = result.cards[0];
			}

			if (!event.resultOL && event.ol) {
				await game.pause();
			}
			try {
				if (!event.card1) {
					event.card1 = event.resultOL[player.playerid].cards[0];
				}
				if (!event.card2) {
					event.card2 = event.resultOL[target.playerid].cards[0];
				}
				if (!event.card1 || !event.card2) {
					throw new Error("err");
				}
			} catch (e) {
				console.log(e);
				return;
			}
			game.broadcastAll(
				(card1, card2) => {
					card1.classList.remove("glow");
					card2.classList.remove("glow");
				},
				event.card1,
				event.card2
			);

			game.broadcastAll(() => {
				ui.arena.classList.add("thrownhighlight");
			});
			game.addVideo("thrownhighlight1");
			player.$compare(event.card1, target, event.card2);
			await game.delay(4);

			let next = game.createEvent("showCards");
			next.player = player;
			next.cards = [event.card1];
			next.setContent("emptyEvent");
			game.log(player, "展示了", event.card1);
			await next;

			next = game.createEvent("showCards");
			next.player = target;
			next.cards = [event.card2];
			next.setContent("emptyEvent");
			game.log(target, "展示了", event.card2);
			await next;

			const name1 = get.name(event.card1);
			const name2 = get.name(event.card2);
			if (name1 == "sha" && name2 != "shan") {
				await player.discard(event.card1).set("animate", false);
				target.$gain2(event.card2);
				const clone = event.card1.clone;
				if (clone) {
					clone.style.transition = "all 0.5s";
					clone.style.transform = "scale(1.2)";
					clone.delete();
					game.addVideo("deletenode", player, get.cardsInfo([clone]));
				}
				game.broadcast(card => {
					const clone = card.clone;
					if (clone) {
						clone.style.transition = "all 0.5s";
						clone.style.transform = "scale(1.2)";
						clone.delete();
					}
				}, event.card1);
				await target.damage("nocard");
			} else if (name1 != "sha" && name2 == "shan") {
				await player.discard(event.card1).set("animate", false);
				target.$gain2(event.card2);
				const clone = event.card1.clone;
				if (clone) {
					clone.style.transition = "all 0.5s";
					clone.style.transform = "scale(1.2)";
					clone.delete();
					game.addVideo("deletenode", player, get.cardsInfo([clone]));
				}
				game.broadcast(card => {
					const clone = card.clone;
					if (clone) {
						clone.style.transition = "all 0.5s";
						clone.style.transform = "scale(1.2)";
						clone.delete();
					}
				}, event.card1);
				await player.gainPlayerCard(target, true, "he");
			} else {
				player.$gain2(event.card1);
				target.$gain2(event.card2);
			}
			game.broadcastAll(() => {
				ui.arena.classList.remove("thrownhighlight");
			});
			game.addVideo("thrownhighlight2");
		},
		ai: {
			order: 6,
			result: {
				target: -1,
			},
		},
	},
};

export const translate = {
	zhangyi: "张嶷",
	wurong: "怃戎",
	wurong_info: "出牌阶段限一次，你可以令一名其他角色与你同时展示一张手牌：若你展示的是【杀】且该角色展示的不是【闪】，则你弃置此【杀】并对其造成1点伤害；若你展示的不是【杀】且该角色展示的是【闪】，则你弃置你展示的牌并获得其一张牌。",
	shizhi: "矢志",
	shizhi_info: "锁定技，当你的体力值为1时，你的【闪】均视为【杀】。",
	"#wurong1": "兵不血刃，亦可先声夺人！",
	"#wurong2": "从，则安之；犯，则诛之。",
	"#shizhi1": "捐躯赴难，视死如归。",
	"#shizhi2": "矢志于国，至死不渝。",
	"#zhangyi:die": "大丈夫当战死沙场，马革裹尸而还。",
};

export const characterTitle = {
	zhangyi: "通壮逾古",
};

export const characterIntro = {
	zhangyi: "曾随诸葛亮南征孟获，七擒孟获的战斗中立下赫赫战功，与祝融夫人单挑。诸葛亮病死五丈原，告诉姜维张嶷忠贞勇猛，经验丰富，是可以依靠的武将，后于征伐魏国时为掩护姜维撤退阵亡。",
};

export const rank = "c";

export const rarity = "junk";
