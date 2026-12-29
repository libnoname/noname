import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	chenlin: {
		sex: "male",
		group: "wei",
		hp: 3,
		skills: ["bifa", "songci"],
	},
};

export const skill = {
	bifa: {
		trigger: { player: "phaseJieshuBegin" },
		direct: true,
		audio: 2,
		filter(event, player) {
			return player.countCards("h") > 0;
		},
		async content(event, trigger, player) {
			const result = await player
				.chooseCardTarget({
					filterCard: true,
					filterTarget(card, player, target) {
						return player != target && !target.getExpansions("bifa2").length;
					},
					ai1(card) {
						return 7 - get.value(card);
					},
					ai2(target) {
						var num = target.hasSkillTag("maixie") ? 2 : 0;
						return -get.attitude(_status.event.player, target) - num;
					},
					prompt: get.prompt2("bifa"),
				})
				.forResult();
			if (result.bool) {
				event.forceDie = true;
				const target = result.targets[0];
				event.target = target;
				player.logSkill("bifa", result.targets[0]);
				event.card = result.cards[0];
				target.storage.bifa2 = [result.cards[0], player];
				if (!_status.connectMode && player.isUnderControl(true)) {
					player.$giveAuto(result.cards[0], target, false);
				} else {
					player.$give(1, target, false);
				}
				const expandNext = target.addToExpansion(result.cards[0]);
				expandNext.gaintag.add("bifa2");
				await expandNext;
				if (target.getExpansions("bifa2").includes(event.card)) {
					target.addSkill("bifa2");
				} else {
					delete target.storage.bifa2;
				}
			} else {
				event.finish();
			}
		},
		ai: {
			threaten: 1.7,
			expose: 0.3,
		},
	},
	bifa2: {
		trigger: { player: "phaseZhunbeiBegin" },
		forced: true,
		charlotte: true,
		audio: false,
		sourceSkill: "bifa",
		filter(event, player) {
			return player.storage.bifa2 && player.getExpansions("bifa2").includes(player.storage.bifa2[0]);
		},
		async content(event, trigger, player) {
			let result;
			if (player.storage.bifa2[1].isIn() && player.countCards("h")) {
				result = await player
					.chooseCard(get.translation(player.storage.bifa2[1]) + "的笔伐牌为：", function (card) {
						return get.type(card, "trick") == _status.event.type;
					})
					.set("ai", function (card) {
						return 8 - get.value(card);
					})
					.set("type", get.type(player.storage.bifa2[0], "trick"))
					.set("promptx", [[player.storage.bifa2[0]], "请交给其一张与此牌类别相同的手牌，否则失去1点体力"])
					.forResult();
			} else {
				event.directfalse = true;
				result = event._result;
			}
			if (result.bool && !event.directfalse) {
				const giveNext = player.give(result.cards, player.storage.bifa2[1]);
				const gainNext = player.gain(player.storage.bifa2[0], "draw");
				await giveNext;
				await gainNext;
			} else {
				await player.loseHp();
			}
			player.removeSkill("bifa2");
		},
		marktext: "檄",
		intro: {
			markcount: () => 1,
			name: "笔伐",
			content: "已成为〖笔伐〗的目标",
		},
		onremove(player, skill) {
			var cards = player.getExpansions(skill);
			if (cards.length) {
				player.loseToDiscardpile(cards);
			}
			delete player.storage[skill];
		},
	},
	songci: {
		onChooseToUse(event) {
			event.targetprompt2.add(target => {
				if (event.skill !== "songci" || !target.classList.contains("selectable")) {
					return;
				}
				if (target.countCards("h") > target.hp) {
					return "弃牌";
				} else {
					return "摸牌";
				}
			});
		},
		audio: 2,
		enable: "phaseUse",
		filter(event, player) {
			return game.hasPlayer(current => get.info("songci").filterTarget(null, player, current));
		},
		filterTarget(card, player, target) {
			return !player.getStorage("songci").includes(target);
		},
		logAudio(event, player) {
			const target = event.targets[0],
				goon = target.countCards("h") > target.hp;
			return goon ? "songci2.mp3" : "songci1.mp3";
		},
		async content(event, trigger, player) {
			const { target } = event,
				goon = target.countCards("h") > target.hp;
			player.markAuto(event.name, [target]);
			if (goon) {
				await target.chooseToDiscard(2, "he", true);
			} else {
				await target.draw(2);
			}
		},
		intro: { content: "已对$发动过〖颂词〗" },
		ai: {
			order: 7,
			threaten: 1.6,
			expose: 0.2,
			result: {
				target(player, target) {
					if (target.countCards("h") <= target.hp) {
						return 1;
					} else if (target.countCards("h") > target.hp) {
						return -1;
					}
				},
			},
		},
		group: "songci_draw",
		subSkill: {
			draw: {
				audio: "songci",
				trigger: { player: "phaseDiscardEnd" },
				forced: true,
				filter(event, player) {
					return !game.hasPlayer(current => {
						return !player.getStorage("songci").includes(current);
					});
				},
				async content(event, trigger, player) {
					await player.draw();
				},
			},
		},
	},
};

export const translate = {
	chenlin: "陈琳",
	bifa: "笔伐",
	bifa2: "笔伐",
	songci: "颂词",
	bifa_info: "结束阶段开始时，你可以将一张手牌移出游戏并指定一名其他角色。该角色的准备阶段开始时，其观看你移出游戏的牌并选择一项：交给你一张与此牌类型相同的手牌并获得此牌；或将此牌置入弃牌堆，然后失去1点体力。",
	songci_info: "①出牌阶段，你可以选择一名未以此法选择过的角色。若其手牌数：大于其体力值，其弃置两张牌；不大于其体力值，其摸两张牌。②弃牌阶段结束时，若你已对场上所有存活角色发动过〖颂词①〗，则你摸一张牌。",
	"#bifa1": "笔墨纸砚，皆兵器也！",
	"#bifa2": "汝德行败坏，人所不齿也！",
	"#songci1": "将军德才兼备，大汉之栋梁也！",
	"#songci2": "汝窃国奸贼，人人得而诛之！",
	"#chenlin:die": "来人……我的笔呢……",
};

export const characterTitle = {
	chenlin: "破竹之咒",
};

export const characterIntro = {
	chenlin: "陈琳（？－217年），字孔璋，广陵射阳（今江苏宝应）人。东汉末年著名文学家，“建安七子”之一。",
};

export const rank = "am";

export const rarity = "epic";
