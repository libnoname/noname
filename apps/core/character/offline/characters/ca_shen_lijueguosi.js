import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	ca_shen_lijueguosi: {
		sex: "male",
		group: "shen",
		hp: 5,
		skills: ["caweijue", "cachuxiong"],
		names: "李|傕-郭|汜",
	},
};

export const skill = {
	//神李郭
	caweijue: {
		forced: true,
		trigger: {
			player: "phaseZhunbeiBegin",
		},
		async content(event, trigger, player) {
			let target = player.getNext();
			while (target !== player) {
				if (!target.countCards("h")) {
					target = target.getNext();
					continue;
				}
				const result = await target
					.chooseCard("h", "将任意张手牌当作“威”置于武将牌上", [1, Infinity], true, "allowChooseAll")
					.set("ai", () => -1)
					.forResult();
				if (result.bool) {
					const cards = result.cards;
					const next = target.addToExpansion(cards, "giveAuto", target);
					next.gaintag.add("caweijue_tag");
					await next;
					target.addSkill("caweijue_tag");
				}
				target = target.getNext();
			}
		},
		mod: {
			inRangeOf(from, to) {
				const num1 = from.countExpansions("caweijue_tag");
				const num2 = from.countCards("h");
				if (num1 <= num2) {
					return true;
				}
			},
			inRange(from, to) {
				const num1 = to.countExpansions("caweijue_tag");
				const num2 = to.countCards("h");
				if (num1 <= num2) {
					return true;
				}
			},
		},
		subSkill: {
			tag: {
				trigger: {
					global: "phaseEnd",
				},
				forced: true,
				popup: false,
				charlotte: true,
				filter(event, player) {
					return player.getExpansions("caweijue_tag").length > 0;
				},
				async content(event, trigger, player) {
					const cards = player.getExpansions("caweijue_tag");
					await player.gain(cards, "draw");
					game.log(player, `收回了${get.cnNumber(cards.length)}张“威”牌`);
					player.removeSkill("caweijue_tag");
				},
				marktext: "威",
				intro: {
					content: "expansion",
					markcount: "expansion",
				},
			},
		},
	},
	cachuxiong: {
		trigger: {
			player: "phaseUseBegin",
		},
		filter(event, player) {
			return player.countCards("h");
		},
		check(event, player) {
			const colors = player
				.getCards("h")
				.map(card => get.color(card, player))
				.toUniqued();
			for (const color of colors) {
				if (lib.skill.cachuxiong.getVal(color, player) > 0) {
					return true;
				}
			}
			return false;
		},
		getVal(color, player) {
			let val = 0;
			const cards = player.getCards("h", { color: color });
			val -= cards.length;
			if (color === "black") {
				val += Math.min(
					cards.length,
					game.players.reduce((sum, current) => {
						if (get.attitude(player, current) > 0) {
							return sum;
						}
						return sum + current.countExpansions("caweijue_tag");
					}, 0)
				);
				val++;
			} else if (color === "red") {
				val += game.players.reduce((sum, current) => {
					if (!player.inRange(current) || player === current) {
						return sum;
					}
					return sum + get.damageEffect(current, player, player);
				}, 0);
			}
			return val;
		},
		async content(event, trigger, player) {
			await player.showHandcards(`${get.translation(player)}发动了【除凶】`);
			const colors = player
				.getCards("h")
				.map(card => get.color(card, player))
				.toUniqued();
			if (!colors.length) {
				return;
			}
			colors.sort((a, b) => lib.skill.cachuxiong.getVal(b, player) - lib.skill.cachuxiong.getVal(a, player));
			const result = await player
				.chooseControl(colors)
				.set("prompt", "弃置一种颜色的所有手牌")
				.set("resultC", colors[0])
				.set("ai", () => get.event().resultC)
				.forResult();
			if (result.control) {
				const color = result.control;
				const cards = player.getDiscardableCards(player, "h").filter(card => get.color(card, player) === color);
				if (cards.length) {
					await player.discard(cards);
				}
				if (color === "black") {
					let num = cards.length;
					while (num > 0) {
						if (!game.hasPlayer(current => current.countExpansions("caweijue_tag") > 0)) {
							break;
						}
						const result2 = await player
							.chooseTarget("获得一名角色的“威”", true, (card, player, target) => target.countExpansions("caweijue_tag"))
							.set("ai", target => {
								const player = get.player();
								return -get.attitude(player, target);
							})
							.forResult();
						if (!result2.bool) {
							break;
						}
						const target = result2.targets[0];
						const result3 = await player.chooseCardButton(`选择获得至多${get.cnNumber(num)}张“威”`, [1, num], target.getExpansions("caweijue_tag"), true).forResult();
						if (!result3.bool) {
							break;
						}
						const cards = result3.links;
						player.line(target);
						await player.gain(cards, "give", target, "bySelf");
						num -= cards.length;
					}
				} else if (color === "red") {
					const targets = game.filterPlayer(current => current !== player && player.inRange(current)).sortBySeat();
					if (targets.length) {
						for (const target of targets) {
							await target.damage();
						}
					}
				}
			}
		},
	},
};

export const translate = {
	ca_shen_lijueguosi: "长安神李傕郭汜",
	ca_shen_lijueguosi_prefix: "长安神",
	caweijue: "威傕",
	caweijue_info: "锁定技，准备阶段，从你的下家开始所有其他角色依次将任意张手牌置于武将牌上直到回合结束，称为“威”；若一名角色的“威”不大于其手牌数，你与其视为在彼此攻击范围内。",
	cachuxiong: "除凶",
	cachuxiong_info: "出牌阶段开始时，你可以展示所有手牌并弃置其中一种颜色的所有牌，若你以此法弃置的牌颜色为：黑色，你获得等量张“威”；红色，你对攻击范围内的所有其他角色依次造成1点伤害。",
};

export const characterTitle = {
	ca_shen_lijueguosi: "大破长安",
};

export const rank = "bp";

export const rarity = "epic";
