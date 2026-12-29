import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	xuezong: {
		sex: "male",
		group: "wu",
		hp: 3,
		skills: ["funan", "jiexun"],
	},
};

export const skill = {
	funan: {
		audio: 2,
		trigger: { global: ["respond", "useCard"] },
		filter(event, player) {
			if (!event.respondTo) {
				return false;
			}
			if (event.player == player) {
				return false;
			}
			if (player != event.respondTo[0]) {
				return false;
			}
			if (!player.hasSkill("funan_jiexun")) {
				const cards = [];
				if (get.itemtype(event.respondTo[1]) == "card") {
					cards.push(event.respondTo[1]);
				} else if (event.respondTo[1].cards) {
					cards.addArray(event.respondTo[1].cards);
				}
				return cards.filterInD("od").length > 0;
			} else {
				return event.cards.filterInD("od").length > 0;
			}
		},
		check(event, player) {
			if (player.hasSkill("funan_jiexun") || get.attitude(player, event.player) > 0) {
				return true;
			}
			let cards = [];
			if (get.itemtype(event.respondTo[1]) == "card") {
				cards.push(event.respondTo[1]);
			} else if (event.respondTo[1].cards) {
				cards.addArray(event.respondTo[1].cards);
			}
			return (
				event.cards.filterInD("od").reduce((acc, card) => {
					return acc + get.value(card);
				}, 0) -
				cards.filterInD("od").reduce((acc, card) => {
					return acc + get.value(card);
				})
			);
		},
		logTarget: "player",
		async content(event, trigger, player) {
			if (!player.hasSkill("funan_jiexun")) {
				let cards = [];
				if (get.itemtype(trigger.respondTo[1]) == "card") {
					cards.push(trigger.respondTo[1]);
				} else if (trigger.respondTo[1].cards) {
					cards.addArray(trigger.respondTo[1].cards);
				}
				cards = cards.filterInD("od");
				trigger.player.addTempSkill("funan_use");
				await trigger.player.gain({
					cards,
					animate: "gain2",
					log: true,
					gaintag: ["funan"],
				});
			}

			const cards = trigger.cards.filterInD("od");
			await player.gain({
				cards,
				animate: "gain2",
				log: true,
			});
		},
		subSkill: {
			jiexun: {
				charlotte: true,
				mark: true,
				marktext: "复",
				intro: {
					content: "你发动“复难”时，无须令其他角色获得你使用的牌",
				},
			},
			use: {
				onremove(player) {
					player.removeGaintag("funan");
				},
				charlotte: true,
				mod: {
					cardEnabled2(card, player) {
						if (get.itemtype(card) == "card" && card.hasGaintag("funan")) {
							return false;
						}
					},
				},
			},
		},
	},
	jiexun: {
		intro: { content: "已经发动过了#次" },
		audio: 2,
		trigger: { player: "phaseJieshuBegin" },
		onremove: true,
		async cost(event, trigger, player) {
			const num1 = game
				.filterPlayer()
				.map(current => current.countCards("ej", { suit: "diamond" }))
				.reduce((a, b) => a + b, 0);
			const num2 = player.countMark("jiexun");

			let prompt = `令目标摸${get.cnNumber(num1)}张牌`;
			if (num2 > 0) {
				prompt = `${prompt}，然后弃置${get.cnNumber(num2)}张牌；若目标因此法弃置了所有牌，则你失去“诫训”，然后你发动“复难”时，无须令其获得你使用的牌`;
			}

			event.result = await player
				.chooseTarget({
					prompt: get.prompt("jiexun"),
					prompt2: prompt,
					filterTarget(card, player, target) {
						return target !== player;
					},
					ai(target) {
						const { player, coeff } = get.event();
						return coeff * get.attitude(player, target);
					},
				})
				.set("coeff", num1 >= num2 ? 1 : -1)
				.forResult();

			event.result.cost_data = {
				num1,
				num2,
			};
		},
		logTarget: "targets",
		async content(event, trigger, player) {
			const target = event.targets[0];
			const { num1, num2 } = event.cost_data;

			if (num1) {
				await target.draw(num1);
			}
			player.addMark("jiexun", 1, false);

			if (!num2) {
				return;
			}

			const result = await target
				.chooseToDiscard({
					selectCard: num2,
					position: "he",
					forced: true,
				})
				.forResult();
			if (result?.cards?.length > 0 && result.autochoose && result.cards?.length === result.rawcards?.length) {
				await player.removeSkills("jiexun");
				player.addSkill("funan_jiexun");
			}
		},
	},
	xinjiexun: {
		audio: "jiexun",
		trigger: { player: "phaseJieshuBegin" },
		onremove: true,
		async cost(event, trigger, player) {
			const num1 = game
				.filterPlayer()
				.map(current => current.countCards("ej", { suit: "diamond" }))
				.reduce((a, b) => a + b, 0);
			const num2 = player.countMark("xinjiexun");

			let prompt = `令目标摸${get.cnNumber(num1)}张牌`;
			if (num2 > 0) {
				prompt = `${prompt}，然后弃置${get.cnNumber(num2)}张牌`;
			}

			event.result = await player
				.chooseTarget({
					prompt: get.prompt("xinjiexun"),
					prompt2: prompt,
					filterTarget(card, player, target) {
						return target !== player;
					},
					ai(target) {
						const { player, coeff } = get.event();
						return coeff * get.attitude(player, target);
					},
				})
				.set("coeff", num1 >= num2 ? 1 : -1)
				.forResult();

			event.result.cost_data = {
				num1,
				num2,
			};
		},
		logTarget: "targets",
		async content(event, trigger, player) {
			const target = event.targets[0];
			const { num1, num2 } = event.cost_data;
			if (num1) {
				await target.draw(num1);
			}
			player.addMark("xinjiexun", 1, false);

			if (num2) {
				const result = await target
					.chooseToDiscard({
						selectCard: num2,
						position: "he",
						forced: true,
					})
					.forResult();

				if (result?.cards?.length > 0 && result.autochoose && result.cards?.length === result.rawcards?.length) {
					player.clearMark("xinjiexun", false);
					player.addSkill("funan_jiexun");
				}
			}
		},
		intro: { content: "已经发动过了#次" },
	},
};

export const translate = {
	xuezong: "薛综",
	funan_jiexun: "诫训",
	funan: "复难",
	funan_info: "其他角色使用或打出牌响应你使用的牌时，你可令其获得你使用的牌（其本回合不能使用或打出这些牌），然后你获得其使用或打出的牌。",
	jiexun: "诫训",
	jiexun_info: `结束阶段，你可令一名其他角色摸等同于场上方块牌数的牌，然后弃置X张牌（X为此前该技能发动过的次数）。若有角色因此法弃置了所有牌，则你失去${get.poptip("jiexun")}，然后你发动${get.poptip("funan")}时，无须令对方获得你使用的牌。`,
	xinjiexun: "诫训",
	xinjiexun_info: `结束阶段，你可令一名其他角色摸等同于场上方块牌数的牌，然后弃置X张牌（X为此前该技能发动过的次数）。若有角色因此法弃置了所有牌，则你将X归零，然后你发动${get.poptip("funan")}时，无须令对方获得你使用的牌。`,
	"#funan1": "礼尚往来，乃君子风范。",
	"#funan2": "以子之矛，攻子之盾。",
	"#jiexun1": "帝王应以社稷为重，以大观为主。",
	"#jiexun2": "吾冒昧进谏，只求陛下思虑。",
	"#xuezong:die": "尔等，竟做如此有辱斯文之事……",
};

export const dynamicTranslate = {
	funan(player) {
		if (player.hasSkill("funan_jiexun")) {
			return "其他角色使用或打出牌响应你使用的牌时，你可获得其使用或打出的牌。";
		}
		return "其他角色使用或打出牌响应你使用的牌时，你可令其获得你使用的牌（其本回合不能使用或打出这些牌），然后你获得其使用或打出的牌。";
	},
};

export const characterTitle = {
	xuezong: "彬彬之玊",
};

export const characterIntro = {
	xuezong: "薛综（？―243年），字敬文，沛郡竹邑（今安徽濉溪）人，三国时期吴国名臣。少时避乱至交州，师从刘熙。士燮归附孙权，召其为五官中郎将，出任合浦、交阯太守。后从征至九真，回朝任谒者仆射。232年，升任尚书仆射。240年，改任选曹尚书。242年，担任太子少傅，兼任选部职任。243年，薛综去世。薛综是当时名儒，著有诗赋难论数万言，集为《私载》，并著有《五宗图述》、《二京解》。",
};

export const rank = "d";

export const rarity = "junk";
