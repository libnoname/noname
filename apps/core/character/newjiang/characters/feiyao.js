import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	feiyao: {
		sex: "male",
		group: "wei",
		hp: 4,
		skills: ["zhenfeng"],
	},
};

export const skill = {
	//费曜
	zhenfeng: {
		audio: 2,
		trigger: { global: "useCard" },
		usable: 1,
		filter(event, player) {
			return event.player != player && event.player == _status.currentPhase && event.player.countCards("h") <= event.player.getHp();
		},
		check(event, player) {
			const target = event.player;
			const att = get.attitude(player, target);
			const sha = get.autoViewAs({ name: "sha", isCard: true }, []);
			const plaEff = get.effect_use(target, sha, player, player),
				tarEff = get.effect_use(player, sha, target, player);
			if (plaEff >= 0 || tarEff >= 0) {
				return true;
			} else if (att <= 0) {
				return true;
			}
			if (target.isAllCardsKnown(player) && (target.getHp() >= 3 || target.mayHaveShan(player, "use"))) {
				return true;
			} else if (player.hasShan("use") && 1.5 * target.getHp() + 0.8 * target.countCards("h") > 6 - player.countMark("zhenfeng")) {
				return true;
			}
			return false;
		},
		async cost(event, trigger, player) {
			const target = trigger.player;
			const choices = Array.from({ length: target.countCards("h") + 1 }).map((_, i) => get.cnNumber(i, true));
			const type = get.type2(trigger.card, target);
			const result = await player
				.chooseControl(choices, "cancel2")
				.set("prompt", `镇锋：猜测其手牌中的${get.translation(type)}牌数`)
				.set("ai", () => {
					return _status.event.choice;
				})
				.set(
					"choice",
					(function () {
						if (!get.info("zhenfeng").check(trigger, player)) {
							return "cancel2";
						}
						const num = target.countCards("h");
						const knownNum = target.countKnownCards(player, card => get.type2(card) == type);
						if (target.isAllCardsKnown(player)) {
							return knownNum;
						}
						const restNum = num - knownNum;
						let numx;
						if (type == "basic") {
							numx = knownNum + Math.floor(Math.random() * (restNum + 1));
						} else if (type == "trick") {
							if (num > 2) {
								numx = 2;
							} else {
								numx = 1;
							}
							if (Math.random() < 0.5) {
								numx += Math.random() > 0.5 ? 1 : -1;
							}
						} else {
							numx = Math.random() < 0.4 ? 1 : 0;
						}
						if (numx < knownNum) {
							numx = knownNum;
						} else if (numx >= choices.length) {
							numx = choices.length - 1;
						}
						return numx;
					})()
				)
				.forResult();
			event.result = {
				bool: result?.control != "cancel2",
				cost_data: result.index,
			};
		},
		logTarget: "player",
		async content(event, trigger, player) {
			const target = event.targets[0];
			const guessedNum = event.cost_data;
			const type = get.type2(trigger.card, target);
			player.chat("我猜" + get.cnNumber(guessedNum) + "张");
			game.log(player, "猜测", target, "有", get.cnNumber(guessedNum) + "张" + get.translation(type) + "牌");
			await game.delay();
			const count = target.countCards("h", card => get.type2(card) == type);
			if (count == guessedNum) {
				player.popup("洗具");
				game.log(player, "猜测", "#g正确");
				if (player.countMark("zhenfeng") < 5) {
					player.addMark("zhenfeng", 1, false);
				}
				await player.draw(player.countMark("zhenfeng"));
				if (player.canUse("sha", target, false)) {
					await player.useCard({ name: "sha", isCard: true }, target);
				}
			} else {
				player.popup("杯具");
				game.log(player, "猜测", "#y错误");
				player.clearMark("zhenfeng");
				if (Math.abs(count - guessedNum) > 1 && target.canUse("sha", player, false)) {
					await target.useCard({ name: "sha", isCard: true }, player, false, "noai");
				}
			}
		},
		onremove: true,
		intro: { content: "已连续猜对#次" },
	},
	//新杀小加强 李严
	dcduliang: {
		enable: "phaseUse",
		usable: 1,
		filterTarget(card, player, target) {
			return player != target && target.countCards("he") > 0;
		},
		audio: "duliang",
		async content(event, trigger, player) {
			const { target } = event;
			await player.gainPlayerCard(target, "he", true);
			const name = get.translation(target);
			const result = await player
				.chooseControl(function () {
					return Math.random() < 0.5 ? "选项一" : "选项二";
				})
				.set("prompt", "督粮：请选择一项")
				.set("choiceList", ["你观看牌堆顶的两张牌，然后令" + name + "获得其中的一或两张基本牌", "令" + name + "于下回合的摸牌阶段额外摸一张牌"])
				.forResult();
			if (result.control == "选项一") {
				const cards = get.cards(2, true);
				let bool = false;
				await game.cardsGotoOrdering(cards);
				for (const card of cards) {
					if (get.type(card) == "basic") {
						bool = true;
						break;
					}
				}
				const result = await player
					.chooseButton(["督粮：选择令" + get.translation(target) + "获得的牌", cards], [1, 2], bool)
					.set("filterButton", button => {
						return get.type(button.link) == "basic";
					})
					.set("ai", button => {
						return _status.event.sgn * get.value(button.link);
					})
					.set("sgn", get.sgnAttitude(player, target) > 0)
					.forResult();
				if (result.links?.length) {
					const cardsx = result.links;
					await target.gain(cardsx, "draw");
					game.log(target, "获得了" + get.cnNumber(cardsx.length) + "张牌");
					cards.removeArray(cardsx);
					await game.cardsGotoPile(cards.reverse(), "insert");
				}
			} else {
				target.addTempSkill("dcduliang2", { player: "phaseAfter" });
				target.addMark("dcduliang2", 1, false);
			}
		},
		ai: {
			order: 4,
			result: {
				target: -1,
				player: 0.1,
			},
		},
	},
	dcduliang2: {
		trigger: { player: "phaseDrawBegin" },
		forced: true,
		mark: true,
		audio: false,
		onremove: true,
		charlotte: true,
		intro: {
			content: "下回合的摸牌阶段额外摸#张牌",
		},
		sourceSkill: "dcduliang",
		async content(event, trigger, player) {
			trigger.num += player.countMark("dcduliang2");
		},
	},
};

export const translate = {
	dcduliang: "督粮",
	dcduliang2: "督粮",
	dcduliang_info: "出牌阶段限一次。你可以获得一名其他角色的一张牌，然后选择一项：1.你观看牌堆顶的两张牌，然后令其获得其中的一或两张基本牌；2.令其于下回合的摸牌阶段额外摸一张牌。",
	feiyao: "费曜",
	zhenfeng: "镇锋",
	zhenfeng_info: "每回合限一次。当其他角色于其回合内使用牌时，若其手牌数不大于其体力值，你可以猜测其手牌中与此牌类别相同的牌数。若你猜对，你摸X张牌并视为对其使用一张【杀】（X为你连续猜对的次数且至多为5）；若你猜错且差值大于1，其视为对你使用一张【杀】。",
	"#zhenfeng1": "河西诸贼作乱，吾当驱万里之远。",
	"#zhenfeng2": "可折诸葛之锋而御者，独我其谁。",
	"#feiyao:die": "姜维，你果然是蜀军内应！",
};

export const characterTitle = {
	feiyao: "后将军",
};

export const characterIntro = {
	feiyao: "费曜（生卒年不详），又作费瑶、费繇，三国时期曹魏将领。魏初，参与平河西之乱。明帝时官任后将军，跟随曹真、司马懿多次对抗蜀汉。《三国演义》中作“费耀”，随曹真和诸葛亮的第二次北伐军作战。怀疑姜维作内应是假，自告奋勇替曹真出征，结果被事先埋伏的姜维包围，自尽而死。",
};

export const rank = "b";

export const rarity = "rare";
