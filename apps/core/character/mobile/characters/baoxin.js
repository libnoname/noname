import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	baoxin: {
		sex: "male",
		group: "qun",
		hp: 4,
		skills: ["mutao", "yimou"],
		dieAudios: ["tw_baoxin"],
	},
};

export const skill = {
	//鲍信
	mutao: {
		audio: "twmutao",
		inherit: "twmutao",
		filterTarget(card, player, target) {
			return target.countCards("h");
		},
		async content(event, trigger, player) {
			const source = event.target;
			const cards = source.getCards("h", { name: "sha" });
			if (!cards.length) {
				game.log("但", source, "没有", "#y杀", "！");
				return;
			}
			const next = source.addToExpansion(cards, source, "give");
			next.gaintag.add("mutao");
			await next;
			let togive = source;
			while (source.getExpansions("mutao").length) {
				togive = togive.getNext();
				await source.give(source.getExpansions("mutao").randomGet(), togive);
			}
			source.line(togive);
			let num = togive.countCards("h", { name: "sha" });
			if (num) {
				await togive.damage(Math.min(2, num), source);
			}
		},
		intro: {
			content: "expansion",
			markcount: "expansion",
		},
	},
	yimou: {
		audio: ["twyimou1.mp3", "yimou.mp3"],
		filter(event, player) {
			return event.player.isIn() && get.distance(event.player, player) <= 1;
		},
		inherit: "twyimou",
		async content(event, trigger, player) {
			if (trigger.player != player) {
				player.addExpose(0.3);
			}
			var target = get.translation(trigger.player);
			var choiceList = ["令" + target + "获得牌堆里的一张【杀】", "令" + target + "将一张手牌交给另一名角色，然后" + target + "摸一张牌"];
			var list = ["选项一"];
			if (trigger.player.countCards("h") && game.hasPlayer(t => t !== trigger.player)) {
				list.push("选项二");
			} else {
				choiceList[1] = '<span style="opacity:0.5">' + choiceList[1] + "</span>";
			}
			var choice = (
				await player
					.chooseControl(list)
					.set("prompt", "毅谋：请选择一项")
					.set("choiceList", choiceList)
					.set("ai", function () {
						var evt = _status.event.getTrigger(),
							list = _status.event.list;
						var player = _status.event.player;
						var target = evt.player;
						if (target.countCards("h") && list.includes("选项二")) {
							return "选项二";
						}
						return "选项一";
					})
					.set("list", list)
					.forResult()
			).control;
			if (choice != "选项二") {
				var card = get.cardPile2(function (card) {
					return card.name == "sha";
				});
				if (card) {
					await trigger.player.gain(card, "gain2");
				} else {
					game.log("但牌堆里已经没有", "#y杀", "了！");
				}
				if (choice == "选项一") {
					return;
				}
			}
			if (trigger.player.countCards("h") && game.hasPlayer(t => t !== trigger.player)) {
				const result = await trigger.player
					.chooseCardTarget({
						prompt: "毅谋：将一张手牌交给另一名其他角色",
						filterCard: true,
						forced: true,
						filterTarget: lib.filter.notMe,
						ai1(card) {
							return 1 / Math.max(0.1, get.value(card));
						},
						ai2(target) {
							var player = _status.event.player,
								att = get.attitude(player, target);
							if (target.hasSkillTag("nogain")) {
								att /= 9;
							}
							return 4 + att;
						},
					})
					.forResult();
				if (!result?.bool || !result.cards?.length || !result.targets?.length) {
					return;
				}
				var target = result.targets[0];
				trigger.player.line(target);
				await trigger.player.give(result.cards, target);
				await trigger.player.draw();
			}
		},
	},
};

export const translate = {
	baoxin: "鲍信",
	mutao: "募讨",
	mutao_info: "出牌阶段限一次。你可以选择一名角色，令其将手牌中所有的【杀】置于武将牌上，然后将这些牌依次随机交给其下家开始的每一名角色。然后其对最后一名以此法获得【杀】的角色A造成X点伤害（X为A手牌中【杀】的数量且至多为2）。",
	yimou: "毅谋",
	yimou_info: "当与你距离1以内的一名角色受到伤害后，你可以选择一项：1.令其从牌堆中获得一张【杀】；2.令其将一张手牌交给另一名角色，然后摸一张牌。",
	"#yimou": "绍因权专利，久必生变，不若屯军以观。",
	"#baoxin:die": "区区黄巾流寇，如何挡我？呃啊……",
};

export const characterTitle = {
	baoxin: "坚朴的忠相",
};

export const rank = "bp";

export const rarity = "epic";
