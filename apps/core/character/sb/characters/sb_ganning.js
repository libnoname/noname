import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	sb_ganning: {
		sex: "male",
		group: "wu",
		hp: 4,
		skills: ["sbqixi", "sbfenwei"],
	},
};

export const skill = {
	//甘宁
	sbqixi: {
		audio: 2,
		enable: "phaseUse",
		usable: 1,
		filter(event, player) {
			return player.hasCards("h");
		},
		filterTarget: lib.filter.notMe,
		async content(event, trigger, player) {
			const target = event.target;
			const allSuits = lib.suit.slice();
			const cards = player.iterableGetCards("h");
			const map = new Map();
			let max = -Infinity;
			for (const card of cards) {
				const suit = get.suit(card, player);
				if (!map.has(suit)) {
					map.set(suit, 0);
				}
				let num = map.get(suit);
				++num;
				if (num > max) {
					max = num;
				}
				map.set(suit, num);
			}
			const suits = [];
			for (const [suit, count] of map) {
				if (count === max) {
					suits.push(suit);
				}
			}
			let num = 0;
			while (allSuits.length) {
				const { control } = await target
					.chooseControl({
						controls: [...allSuits],
						prompt: `奇袭：猜测${get.translation(player)}手牌中最多的花色`,
						ai() {
							const event = get.event();
							const controls = event.controls;

							const parent = event.getParent();
							if (parent != null) {
								const player = parent.player;
								if (player.countCards("h") <= 3 && controls.includes("diamond") && Math.random() < 0.3) {
									return "diamond";
								}
							}
							return controls.randomGet();
						},
					})
					.forResult();
				target.chat(`我猜是${get.translation(control)}！`);
				game.log(target, "猜测为", `#y${control}`);
				if (!event.isMine() && !event.isOnline()) {
					await game.delayx();
				}
				if (suits.includes(control)) {
					player.chat(num === 0 ? "这么准？" : "猜对了！");
					game.log(target, "猜测", "#g正确");
					await player.showHandcards();
					break;
				}
				player.chat("猜错了！");
				game.log(target, "猜测", "#y错误");
				num++;
				allSuits.remove(control);
				const { bool } = await player
					.chooseBool({
						prompt: "是否令其重新选择一个花色继续猜测？",
						ai: () => true,
					})
					.forResult();
				if (!bool) {
					break;
				}
			}
			if (num > 0 && target.hasDiscardableCards(player, "hej")) {
				const max = Math.min(num, target.countDiscardableCards(player, "hej"));
				player.line(target);
				await player.discardPlayerCard({
					target,
					selectButton: max,
					forced: true,
					position: "hej",
				});
			}
		},
		ai: {
			order: 10,
			result: {
				player: 1,
				target(player, target) {
					return get.effect(target, { name: "guohe" }, player, target) * (5 - get.attitude(player, target) / 2);
				},
			},
		},
	},
	sbfenwei: {
		audio: 2,
		enable: "phaseUse",
		filter(event, player) {
			return player.hasCards("he");
		},
		skillAnimation: true,
		animationColor: "wood",
		limited: true,
		position: "he",
		filterCard: true,
		selectCard: [1, 3],
		filterTarget: true,
		selectTarget() {
			return ui.selected.cards.length;
		},
		delay: false,
		discard: false,
		lose: false,
		complexSelect: true,
		filterOk() {
			return ui.selected.targets.length === ui.selected.cards.length;
		},
		multitarget: true,
		multiline: true,
		check(card) {
			return 7 - get.value(card);
		},
		async content(event, trigger, player) {
			const { cards, targets } = event;
			player.awakenSkill(event.name);
			for (const [index, card] of cards.entries()) {
				await targets[index].addToExpansion({
					cards: [card],
					source: player,
					animate: "give",
					gaintag: ["sbfenwei_effect"],
				});
			}
			player.addSkill("sbfenwei_effect");
			await player.draw(cards.length);
		},
		intro: {
			content: "limited",
		},
		ai: {
			order: 6.9,
			result: {
				target(player, target) {
					if (game.hasPlayer(current => (!get.rawAttitude || get.rawAttitude(player, current) > 0) && current !== player && get.attitude(player, current) <= 0) && game.countPlayer(current => get.attitude(player, current) > 0) <= 2) {
						return 0;
					}
					return 1;
				},
			},
		},
		subSkill: {
			effect: {
				audio: "sbfenwei",
				trigger: {
					global: "useCardToTarget",
				},
				charlotte: true,
				forced: true,
				filter(event, player) {
					return event.target.getExpansions("sbfenwei_effect").length > 0 && get.type2(event.card) === "trick";
				},
				async content(event, trigger, player) {
					const choiceList = [`令${get.translation(trigger.target)}获得其“威”`, `移去${get.translation(trigger.target)}的“威”，取消${get.translation(trigger.card)}对其的目标`];
					const { index } = await player
						.chooseControl({
							choiceList,
							prompt: "奋威：请选择一项",
							ai: () => {
								const player = _status.event.player;
								const evt = _status.event.getTrigger();
								if (get.effect(evt.target, evt.card, evt.player, player) < -10) {
									return 1;
								}
								return 0;
							},
						})
						.forResult();
					const cards = trigger.target.getExpansions("sbfenwei_effect");
					if (index === 0) {
						await trigger.target.gain({ cards, animate: "gain2", fromStorage: true });
						return;
					}
					const loseEvent = trigger.target.loseToDiscardpile({ cards });
					trigger.targets.remove(trigger.target);
					trigger.getParent().triggeredTargets2.remove(trigger.target);
					trigger.untrigger();
					await loseEvent;
				},
				marktext: "威",
				intro: {
					name: "威",
					markcount: "expansion",
					content: "expansion",
				},
			},
		},
	},
};

export const translate = {
	sb_ganning_prefix: "谋",
	sb_ganning: "谋甘宁",
	sbqixi: "奇袭",
	sbqixi_info: `出牌阶段限一次。若你有手牌，你可以令一名其他角色猜测你手牌中最多的花色。若其猜对，你展示所有手牌；若其猜错，你可令其从其未选择过的花色中再次猜测，重复此流程。然后你弃置其区域内的X张牌（X为其于本次〖奇袭〗中猜错的次数）。`,
	sbfenwei: "奋威",
	sbfenwei_info: "限定技。①出牌阶段，你可以将至多三张牌分别置于等量名角色的武将牌上，称为“威”，然后你摸等量牌。②当一名角色成为锦囊牌的目标时，若其有“威”，你须选择：1.令其获得其“威”；2.令其移去“威”，并取消此目标。",
	"#sbqixi1": "击敌不备，奇袭拔寨！",
	"#sbqixi2": "轻羽透重铠，奇袭溃坚城！",
	"#sbfenwei1": "舍身护主，扬吴将之风！",
	"#sbfenwei2": "袭军挫阵，奋江东之威！",
	"#sb_ganning:die": "蛮将休得猖狂！呃啊！",
};

export const characterTitle = {
	sb_ganning: "兴王定霸",
};

export const rank = "bm";

export const rarity = "junk";
