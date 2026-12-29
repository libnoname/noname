import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	guyong: {
		sex: "male",
		group: "wu",
		hp: 3,
		skills: ["shenxing", "olbingyi"],
	},
};

export const skill = {
	//顾雍
	olbingyi: {
		audio: "bingyi",
		trigger: {
			player: "loseAfter",
			global: "loseAsyncAfter",
		},
		filter(event, player) {
			return event.type == "discard" && event.getl(player).cards2.length > 0 && player.hasCards("h") && !player.hasSkill("olbingyi_blocker", null, null, false);
		},
		prompt2(event, player) {
			let str = "展示所有手牌，然后";
			const hs = player.getCards("h");
			const colors = hs.map(card => get.color(card)).toUniqued();
			if (colors.length != 1) {
				return str + "无事发生";
			}
			str += "令至多" + get.cnNumber(hs.length) + "名其他角色和自己各摸一张牌";
			return str;
		},
		check(event, player) {
			const colors = player
				.getCards("h")
				.map(card => get.color(card))
				.toUniqued();
			return colors.length == 1;
		},
		async content(event, trigger, player) {
			player.addTempSkill("olbingyi_blocker", ["phaseZhunbeiAfter", "phaseJudgeAfter", "phaseDrawAfter", "phaseUseAfter", "phaseDiscardAfter", "phaseJieshuAfter"]);

			const cards = player.getCards("h");
			await player.showCards(cards, `${get.translation(player)}发动了【秉壹】`);

			const colors = cards.map(card => get.color(card)).toUniqued();
			if (colors.length != 1) {
				return;
			}

			const num = cards.length;
			const result = !game.hasPlayer(current => current !== player)
				? { bool: false }
				: await player
						.chooseTarget({
							prompt: `秉壹：令至多${get.cnNumber(num)}名其他角色也各摸一张牌`,
							filterTarget(card, player, target) {
								return player !== target;
							},
							selectTarget: [1, num],
							ai(target) {
								const player = get.player();
								let att = get.attitude(player, target) / Math.sqrt(1 + target.countCards("h"));
								if (target.hasSkillTag("nogain")) {
									att /= 10;
								}
								return att;
							},
						})
						.forResult();

			if (!result?.bool || !result.targets?.length) {
				await player.draw();
				return;
			}

			const targets = result.targets;
			player.line(targets, "green");
			targets.push(player);
			await game.asyncDraw(targets.sortBySeat());
			await game.delayx();
		},
		subSkill: {
			blocker: {
				charlotte: true,
			},
		},
	},
	shenxing: {
		audio: 2,
		enable: "phaseUse",
		position: "he",
		filterCard: lib.filter.cardDiscardable,
		selectCard: 2,
		prompt: "弃置两张牌并摸一张牌",
		check(card) {
			var player = _status.event.player;
			if (!player.hasSkill("olbingyi") || player.hasSkill("olbingyi_blocker", null, null, false)) {
				return 4 - get.value(card);
			}
			var red = 0,
				black = 0,
				hs = player.getCards("h");
			for (var i of hs) {
				if (ui.selected.cards.includes(i)) {
					continue;
				}
				var color = get.color(i, player);
				if (color == "red") {
					red++;
				}
				if (color == "black") {
					black++;
				}
			}
			if (red > 2 && black > 2) {
				return 4 - get.value(card);
			}
			if (red == 0 || black == 0) {
				return 8 - get.value(card);
			}
			var color = get.color(card);
			if (black <= red) {
				return (color == "black" && get.position(card) == "h" ? 8 : 4) - get.value(card);
			}
			return (color == "red" && get.position(card) == "h" ? 8 : 4) - get.value(card);
		},
		async content(event, trigger, player) {
			await player.draw();
		},
		ai: {
			order: 9,
			result: {
				player(player, target) {
					if (!ui.selected.cards.length) {
						return 1;
					}
					if (!player.hasSkill("olbingyi") || player.hasSkill("olbingyi_blocker", null, null, false)) {
						return 1;
					}
					var red = 0,
						black = 0,
						hs = player.getCards("h");
					for (var i of hs) {
						if (ui.selected.cards.includes(i)) {
							continue;
						}
						var color = get.color(i);
						if (color == "red") {
							red++;
						}
						if (color == "black") {
							black++;
						}
					}
					var val = 0;
					for (var i of ui.selected.cards) {
						val += get.value(i, player);
					}
					if (red == 0 || black == 0) {
						if (red + black == 0) {
							return 0;
						}
						var num =
							Math.min(
								red + black,
								game.countPlayer(function (current) {
									return current != player && get.attitude(player, current) > 0 && !current.hasSkillTag("nogain");
								})
							) + 1;
						if (num * 7 > val) {
							return 1;
						}
					}
					if (val < 8) {
						return 1;
					}
					return 0;
				},
			},
		},
	},
	bingyi: {
		audio: 2,
		audioname: ["xin_guyong"],
		trigger: { player: "phaseJieshuBegin" },
		filter(event, player) {
			return player.countCards("h") > 0;
		},
		filterx(event, player) {
			var cards = player.getCards("h");
			if (cards.length < 1) {
				return false;
			}
			var color = get.color(cards[0]);
			for (var i = 1; i < cards.length; i++) {
				if (get.color(cards[i]) != color) {
					return false;
				}
			}
			return true;
		},
		async cost(event, trigger, player) {
			if (lib.skill.bingyi.filterx(trigger, player)) {
				event.result = await player
					.chooseTarget({
						prompt: get.prompt("bingyi"),
						prompt2: "展示所有手牌，并令至多" + get.cnNumber(player.countCards("h")) + "名角色各摸一张牌",
						filterTarget: lib.filter.all,
						selectTarget: [1, player.countCards("h")],
						ai(target) {
							return get.attitude(_status.event.player, target);
						},
					})
					.forResult();
			} else {
				event.result = await player
					.chooseBool({
						prompt: get.prompt("bingyi"),
						prompt2: "展示所有手牌",
						ai() {
							return false;
						},
					})
					.forResult();
			}
		},
		async content(event, trigger, player) {
			await player.showHandcards(get.translation(player) + "发动了【秉壹】");
			const targets = event.targets;
			if (targets?.length) {
				player.line(targets, "green");
				targets.sortBySeat();
				await game.asyncDraw(targets);
			}
		},
		ai: {
			expose: 0.1,
		},
	},
};

export const translate = {
	guyong: "顾雍",
	shenxing: "慎行",
	shenxing_info: "出牌阶段，你可以弃置两张牌，然后摸一张牌。",
	bingyi: "秉壹",
	bingyi_info: "结束阶段开始时，你可以展示所有手牌，若这些牌颜色均相同，则你令至多X名角色各摸一张牌(X为你的手牌数)。",
	olbingyi: "秉壹",
	olbingyi_info: "每阶段限一次。当你因弃置而失去牌后，你可以展示所有手牌。若这些牌的颜色均相同，则你可以与至多X名其他角色各摸一张牌（X为你的手牌数）。",
	"#shenxing1": "审时度势，乃容万变。",
	"#shenxing2": "此需斟酌一二。",
	"#bingyi1": "公正无私，秉持如一。",
	"#bingyi2": "诸君看仔细了！",
	"#guyong:die": "病躯渐重，国事难安……",
};

export const characterTitle = {
	guyong: "庙堂的玉磬",
};

export const characterIntro = {
	guyong: "为蔡邕之徒。其为人少言语，不饮酒，严厉正大，被张纮推荐仕于孙权。孙权任命他为会稽郡丞，行太守事，后不断升迁，官至吴国丞相。顾雍为官，多进良言，有功于吴。",
};

export const rank = "b";

export const rarity = "rare";
