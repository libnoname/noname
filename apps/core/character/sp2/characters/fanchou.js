import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	fanchou: {
		sex: "male",
		group: "qun",
		hp: 4,
		skills: ["xinxingluan"],
	},
};

export const skill = {
	//樊稠
	xinxingluan: {
		audio: "xinfu_xingluan",
		usable: 1,
		trigger: { player: "useCardAfter" },
		filter(event, player) {
			return player.isPhaseUsing();
		},
		async cost(event, trigger, player) {
			const choiceList = ["观看牌堆中两张点数为6的牌并获得其中一张", "令一名其他角色弃置一张点数为6的牌或交给你一张牌", "获得场上一张点数为6的牌"];
			const choices = ["选项一"];
			if (game.hasPlayer(current => current !== player && current.countCards("he") > 0)) {
				choices.push("选项二");
			} else {
				choiceList[1] = `<span style="opacity:0.5">${choiceList[1]}</span>`;
			}
			if (game.hasPlayer(current => current.hasCard(card => get.number(card) === 6 && lib.filter.canBeGained(card, current, player), "ej"))) {
				choices.push("选项三");
			} else {
				choiceList[2] = `<span style="opacity:0.5">${choiceList[2]}</span>`;
			}
			const result = await player
				.chooseControl({
					controls: [...choices, "cancel2"],
					choiceList,
					prompt: get.prompt(event.skill),
					ai: () => {
						if (
							game.hasPlayer(current => {
								if (current === player) {
									return false;
								}
								const att = -get.sgn(get.attitude(player, current) - 0.1);
								return current.hasCard(card => get.number(card) === 6 && lib.filter.canBeGained(card, current, player) && get.sgn(get.useful(card, current)) === att, "ej");
							})
						) {
							return "选项三";
						}
						if (
							game.hasPlayer(target => {
								if (target === player) {
									return false;
								}
								const att = get.attitude(player, target);
								return att < 0 && target.countCards("he") > 0 && !target.hasCard(card => get.value(card, target) <= 0, "he");
							})
						) {
							return "选项二";
						}
						return "选项一";
					},
				})
				.forResult();
			if (result.control === "cancel2") {
				return;
			}
			const results = { bool: true, cost_data: { index: choices.indexOf(result.control) } };
			if (results.cost_data.index === 1) {
				const { targets } = await player
					.chooseTarget({
						prompt: "令一名其他角色弃置一张点数为6的牌，否则交给你一张牌",
						forced: true,
						filterTarget: (_card, player, current) => current !== player && current.countCards("he") > 0,
						ai: target => {
							const att = get.attitude(player, target);
							if (att >= 0) {
								return 0;
							}
							if (!target.hasCard(card => get.value(card, target) <= 0, "he")) {
								return -att / Math.sqrt(target.countCards("he"));
							}
							return 0;
						},
					})
					.forResult();
				results.targets = targets;
			} else if (results.cost_data.index === 2) {
				const { targets } = await player
					.chooseTarget({
						prompt: "获得一名角色装备区或判定区内点数为6的牌",
						forced: true,
						filterTarget: (_card, player, current) => current.hasCard(card => get.number(card) === 6 && lib.filter.canBeGained(card, current, player), "ej"),
						ai: target => {
							const att = -get.sgn(get.attitude(player, target) - 0.1);
							const cards = target.getCards("ej", card => get.number(card) === 6 && lib.filter.canBeGained(card, target, player));
							let max = 0;
							for (const card of cards) {
								const num = get.useful(card, target) * att;
								if (num > max) {
									max = num;
								}
								return max;
							}
						},
					})
					.forResult();
				results.targets = targets;
			}
			event.result = results;
		},
		async content(event, trigger, player) {
			const { index } = event.cost_data;
			if (index === 2) {
				const target = event.targets[0];
				await player.gainPlayerCard({
					target,
					position: "ej",
					forced: true,
					filterButton: button => get.number(button.link) === 6,
				});
				return;
			}
			if (index === 1) {
				const target = event.targets[0];
				const discardResult = await target
					.chooseToDiscard({
						position: "he",
						prompt: `弃置一张点数为6的牌，否则交给${get.translation(player)}一张牌`,
						filterCard: card => get.number(card) === 6,
						ai: card => 8 - get.value(card),
					})
					.forResult();
				if (discardResult.bool) {
					return;
				}
				const giveResult = await target
					.chooseCard({
						position: "he",
						forced: true,
						prompt: `交给${get.translation(player)}一张牌`,
					})
					.forResult();
				if (giveResult.bool) {
					await target.give(giveResult.cards, player, "giveAuto");
				}
				return;
			}
			const cards = [];
			for (let i = 0; i < 2; i++) {
				const card = get.cardPile2(card => !cards.includes(card) && get.number(card) === 6);
				if (!card) {
					break;
				}
				cards.push(card);
			}
			if (!cards.length) {
				await player.draw(6);
				return;
			}
			let gainCards = cards;
			if (cards.length > 1) {
				const buttonResult = await player
					.chooseButton({
						createDialog: ["兴乱：选择获得其中一张", cards],
						forced: true,
						ai: button => get.value(button.link, player),
					})
					.forResult();
				if (!buttonResult.bool) {
					return;
				}
				gainCards = buttonResult.links;
			}
			await player.gain({ cards: gainCards, animate: "gain2" });
		},
	},
	rexingluan: {
		audio: "xinfu_xingluan",
		usable: 1,
		trigger: { player: "useCardAfter" },
		filter(event, player) {
			return event.targets && event.targets.length === 1 && typeof get.number(event.card, false) === "number" && player.isPhaseUsing();
		},
		async cost(event, trigger, player) {
			const num = get.number(trigger.card, false);
			const nums = get.strNumber(num);
			const list = game.filterPlayer(current => current.hasCard(card => get.number(card) === num && lib.filter.canBeGained(card, current, player), "ej"));
			let result;
			if (list.length) {
				result = await player
					.chooseTarget({
						prompt: get.prompt(event.skill),
						prompt2: `获得一名角色装备区或判定区内的一张点数为${nums}的牌，或直接从牌堆中获得一张点数为${nums}的牌`,
						selectTarget: [0, 1],
						filterTarget: (_card, _player, target) => list.includes(target),
						ai: target => {
							if (!target) {
								return 1;
							}
							const att = -get.sgn(get.attitude(player, target));
							if (target.hasCard(card => get.number(card) === num && get.effect(target, card, target, player) < 0, "j")) {
								return 1.2 * Math.abs(get.attitude(player, target));
							}
							if (target.hasCard(card => get.number(card) === num && get.sgn(get.value(card, target) + 0.1) === att, "e")) {
								return Math.abs(get.attitude(player, target));
							}
							return 0;
						},
					})
					.forResult();
			} else {
				result = await player
					.chooseBool({
						prompt: get.prompt(event.skill),
						prompt2: `从牌堆中获得一张点数为${nums}的牌`,
						ai: () => true,
					})
					.forResult();
			}
			result.cost_data = num;
			event.result = result;
		},
		async content(event, trigger, player) {
			const num = event.cost_data;
			if (event.targets?.length) {
				const target = event.targets[0];
				await player.gainPlayerCard({
					target,
					position: "ej",
					forced: true,
					filterButton: button => get.number(button.link) === num,
				});
				return;
			}
			const card = get.cardPile2(i => get.number(i, false) === num, "random");
			if (!card) {
				return;
			}
			await player.gain({ cards: [card], animate: "gain2" });
		},
	},
	xinfu_xingluan: {
		usable: 1,
		audio: 2,
		trigger: {
			player: "useCardAfter",
		},
		filter(event, player) {
			if (!player.isPhaseUsing()) {
				return false;
			}
			if (get.type(event.card) === undefined) {
				return false;
			}
			return event.targets && event.targets.length === 1;
		},
		async content(event, trigger, player) {
			const card = get.cardPile2(card => card.number === 6, "random");
			if (!card) {
				player.chat("无牌可得了吗");
				game.log("但是牌堆里面已经没有点数为6的牌了！");
				return;
			}
			await player.gain({ cards: [card], animate: "gain2" });
		},
	},
};

export const translate = {
	fanchou: "樊稠",
	xinfu_xingluan: "兴乱",
	xinfu_xingluan_info: "每回合限一次。当你于出牌阶段内使用的仅指定一个目标的牌结算完成后，你可以从牌堆中随机获得一张点数为6的牌。",
	rexingluan: "兴乱",
	rexingluan_info: "出牌阶段限一次，当你使用的仅指定一个目标的牌结算完成后，你可以获得场上一张与此牌点数相同的牌，或获得牌堆中随机一张点数与此牌相同的牌。",
	xinxingluan: "兴乱",
	xinxingluan_info: "每回合限一次。当你于出牌阶段内使用牌结算结束后，你可选择一项：①观看牌堆中的两张点数为6的牌并获得其中一张（没有则改为摸六张牌）；②令一名其他角色弃置一张点数为6的牌或交给你一张牌；③获得场上的一张点数为6的牌。",
	"#xinfu_xingluan1": "大兴兵争，长安当乱。",
	"#xinfu_xingluan2": "勇猛兴军，乱世当立。",
	"#fanchou:die": "唉，稚然疑心，甚重……",
};

export const characterTitle = {
	fanchou: "庸生变难",
};

export const characterIntro = {
	fanchou: "樊稠（？—195年），凉州金城（治今甘肃永靖西北）人。东汉末年军阀、将领。官至右将军，封万年侯。 原为董卓部将，董卓死后，伙同李傕、郭汜、张济等人合众十余万反扑长安，败吕布、杀王允，把持朝政。后马腾因与李傕有隙，于是联合韩遂举兵进攻，李傕派樊稠、郭汜等与其交战，大败马腾、韩遂于长平观下。樊稠追至陈仓，与韩遂友好罢兵，却遭李傕猜疑。兴平二年（195年），李傕让外甥骑都尉胡封在会议上将樊稠刺死（一说趁醉用杖击杀）。",
};

export const rank = "bm";

export const rarity = "rare";
