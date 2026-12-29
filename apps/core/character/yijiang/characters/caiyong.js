import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	caiyong: {
		sex: "male",
		group: "qun",
		hp: 3,
		skills: ["bizhuan", "tongbo"],
	},
};

export const skill = {
	bizhuan: {
		audio: 2,
		trigger: {
			player: "useCard",
			target: "useCardToTargeted",
		},
		filter(event, player) {
			if (event.name != "useCard" && event.player == event.target) {
				return false;
			}
			if (player.getExpansions("bizhuan").length >= 4) {
				return false;
			}
			return get.suit(event.card) == "spade";
		},
		intro: {
			content: "expansion",
			markcount: "expansion",
		},
		frequent: true,
		locked: false,
		async content(event, trigger, player) {
			await player.addToExpansion({
				cards: get.cards(),
				animate: "gain2",
				gaintag: ["bizhuan"],
			});
		},
		mod: {
			maxHandcard(player, num) {
				return num + player.getExpansions("bizhuan").length;
			},
		},
		ai: {
			notemp: true,
		},
	},
	tongbo: {
		audio: 2,
		trigger: { player: "phaseDrawAfter" },
		direct: true,
		filter(event, player) {
			return player.getExpansions("bizhuan").length > 0 && player.countCards("he") > 0;
		},
		async content(event, trigger, player) {
			let result;
			let four = false;
			const nofour = !player.hasFriend();
			const expansions = player.getExpansions("bizhuan");
			if (expansions.length == 4) {
				const suits = new Set(["club", "spade", "heart", "diamond"]);
				const list = player.getCards("he").concat(expansions);
				for (const card of list) {
					suits.delete(get.suit(card));
					if (suits.size == 0) {
						four = true;
						break;
					}
				}
			}
			const chooseMoveEvent = player.chooseToMove({ prompt: "通博：是否交换“书”和手牌？" }).set("four", four).set("nofour", nofour);
			chooseMoveEvent.set("list", [
				[get.translation(player) + "（你）的“书”", expansions],
				["你的牌", player.getCards("he")],
			]);
			chooseMoveEvent.set("filterMove", (from, to) => typeof to != "number");
			chooseMoveEvent.set("processAI", list => {
				const player = _status.event.player;
				const cards = list[0][1].concat(list[1][1]);
				let cards2 = [];
				if (_status.event.four) {
					const sorted = [[], [], [], []];
					for (const card of cards) {
						const index = lib.suit.indexOf(get.suit(card, false));
						if (sorted[index]) {
							sorted[index].push(card);
						}
					}
					if (_status.event.nofour) {
						sorted.sort((a, b) => a.length - b.length);
						const cards3 = cards.slice(0).sort((a, b) => get.useful(a) - get.useful(b));
						cards3.removeArray(sorted[0]);
						cards2 = cards3.slice(0, 4);
						cards.removeArray(cards2);
					} else {
						for (const i of sorted) {
							cards2.push(i.randomGet());
							cards.remove(cards2);
						}
					}
				} else {
					cards.sort((a, b) => get.useful(a) - get.useful(b));
					cards2 = cards.splice(0, player.getExpansions("bizhuan").length);
				}
				return [cards2, cards];
			});
			result = await chooseMoveEvent.forResult();

			if (result.bool) {
				const pushs = result.moved[0];
				const gains = result.moved[1];
				pushs.removeArray(player.getExpansions("bizhuan"));
				gains.removeArray(player.getCards("he"));
				if (!pushs.length || pushs.length != gains.length) {
					return;
				}
				player.logSkill("tongbo");
				await player.addToExpansion({
					cards: pushs,
					animate: "give",
					source: player,
					gaintag: ["bizhuan"],
				});
				await player.gain({
					cards: gains,
					animate: "gain2",
				});
			}

			const suits2 = new Set(["club", "spade", "heart", "diamond"]);
			const expansions2 = player.getExpansions("bizhuan");
			for (const expansion of expansions2) {
				suits2.delete(get.suit(expansion));
			}
			if (suits2.size > 0) {
				return;
			}

			const cards = player.getExpansions("bizhuan").slice(0);
			while (cards.length) {
				if (cards.length > 1) {
					result = await player
						.chooseCardButton({
							prompt: "将所有“书”交给任意名其他角色",
							forced: true,
							cards,
							select: [1, cards.length],
							ai(button) {
								if (ui.selected.buttons.length == 0) {
									return 1;
								}
								return 0;
							},
						})
						.forResult();
				} else {
					result = { links: cards.slice(0), bool: true };
				}
				if (!result.bool) {
					return;
				}

				for (const link of result.links) {
					cards.remove(link);
				}
				const togive = result.links.slice(0);
				result = await player
					.chooseTarget({
						prompt: `将${get.translation(result.links)}交给一名其他角色`,
						filterTarget(card, player, target) {
							return target !== player;
						},
						forced: true,
						ai(target) {
							const att = get.attitude(_status.event.player, target);
							if (_status.event.enemy) {
								return -att;
							}
							if (att > 0) {
								return att / (1 + target.countCards("h"));
							}
							return att / 100;
						},
					})
					.set("enemy", get.value(togive[0], player, "raw") < 0)
					.forResult();

				if (!result.targets?.length) {
					return;
				}

				const gainEvent = result.targets[0].gain({ cards: togive, animate: "draw" });
				gainEvent.giver = player;
				await gainEvent;
				player.line(result.targets[0], "green");
				game.log(result.targets[0], "获得了" + get.cnNumber(togive.length) + "张", "#g“书”");
			}
		},
		ai: {
			combo: "bizhuan",
		},
	},
};

export const translate = {
	caiyong: "蔡邕",
	bizhuan: "辟撰",
	bizhuan_bg: "书",
	bizhuan_info: "当你使用黑桃牌后，或你成为其他角色使用黑桃牌的目标后，你可以将牌堆顶的一张牌置于武将牌上，称为“书”；你至多拥有四张“书”，你每有一张“书” ，手牌上限+1。",
	tongbo: "通博",
	tongbo_info: "摸牌阶段摸牌后，你可以用任意张牌替换等量的“书”，然后若你的“书”包含四种花色，你将所有“书”交给任意名其他角色。",
	"#bizhuan1": "无墨不成书，无识不成才。",
	"#bizhuan2": "笔可抒情，亦可诛心。",
	"#tongbo1": "读万卷书，行万里路。",
	"#tongbo2": "博学而不穷，笃行而不倦。",
	"#caiyong:die": "感叹世事，何罪之有？",
};

export const characterTitle = {
	caiyong: "大鸿儒",
};

export const characterIntro = {
	caiyong: "蔡邕（133年－192年），字伯喈。陈留郡圉县（今河南杞县南）人。东汉时期名臣，文学家、书法家，才女蔡文姬之父。蔡邕早年拒朝廷征召之命，后被征辟为司徒掾属，任河平长、郎中、议郎等职，曾参与续写《东观汉记》及刻印熹平石经。后因罪被流放朔方，几经周折，避难江南十二年。董卓掌权时，强召蔡邕为祭酒。三日之内，历任侍御史、治书侍御史、尚书、侍中、左中郎将等职，封高阳乡侯，世称“蔡中郎”。董卓被诛杀后，蔡邕因在王允座上感叹而被下狱，不久便死于狱中，年六十。",
};

export const rank = "d";

export const rarity = "junk";
