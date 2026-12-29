import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	tw_zhenji: {
		sex: "female",
		group: "qun",
		hp: 3,
		skills: ["twbojian", "twjiwei"],
		dieAudios: ["mb_sp_zhenji"],
	},
};

export const skill = {
	//TW甄姬
	twbojian: {
		audio: "mbbojian",
		init(player, skill) {
			player.addSkill(skill + "_record");
		},
		onremove(player, skill) {
			player.removeTip(skill + "_record");
		},
		trigger: { player: "phaseUseEnd" },
		getPhaseData(event, player) {
			const history = player.getHistory("useCard", evt => evt.getParent("phaseUse") === event);
			const count = history.length;
			const suitCount = history.map(evt => get.suit(evt.card)).toUniqued().length;
			const [lastCount, lastSuitCount] = _status.twbojian?.[player.playerid] ?? [0, 0];
			return {
				count,
				suitCount,
				draw: count !== lastCount && suitCount !== lastSuitCount,
				cards: history.reduce((list, evt) => list.addArray(evt.cards.filterInD("d")), []),
			};
		},
		filter(event, player) {
			const { draw, cards } = get.info("twbojian").getPhaseData(event, player);
			return draw || cards.length > 0;
		},
		forced: true,
		async content(event, trigger, player) {
			const { draw, cards } = get.info("twbojian").getPhaseData(trigger, player);
			if (draw) {
				await player.draw();
				return;
			}
			if (!cards.length) {
				return;
			}
			const result = await player
				.chooseButtonTarget({
					createDialog: ["博鉴：请将其中一张牌交给一名角色", cards],
					forced: true,
					filterTarget: true,
					ai1(button) {
						return get.value(button.link);
					},
					canHidden: true,
					ai2(target) {
						const card = ui.selected.buttons[0].link;
						return card ? get.value(card, target) * get.attitude(get.player(), target) : 1;
					},
				})
				.forResult();
			if (result.bool) {
				await result.targets[0].gain({ cards: result.links, animate: "gain2" });
			}
		},
		subSkill: {
			record: {
				init(player, skill) {
					_status.twbojian ??= {};
					_status.twbojian[player.playerid] ??= [0, 0];
					player.addTip(skill, `${get.translation(skill)} 上次 ${_status.twbojian[player.playerid].join("/")}`);
					player.markSkill(skill);
				},
				onremove(player, skill) {
					player.removeTip(skill);
				},
				trigger: { player: "phaseUseAfter" },
				firstDo: true,
				charlotte: true,
				forced: true,
				popup: false,
				async content(event, trigger, player) {
					const { count, suitCount } = get.info("twbojian").getPhaseData(trigger, player);
					_status.twbojian[player.playerid] = [count, suitCount];
					player.addTip(event.name, `${get.translation(event.name)} 上次 ${count}/${suitCount}`);
					player.markSkill(event.name);
				},
				intro: {
					markcount: () => 0,
					content(storage, player) {
						const [count, suitCount] = _status.twbojian?.[player.playerid] ?? [0, 0];
						return `上个出牌阶段使用牌情况：①牌数：${count}；②花色数：${suitCount}`;
					},
				},
			},
		},
	},
	twjiwei: {
		audio: "mbjiwei",
		trigger: {
			player: "phaseZhunbeiBegin",
			global: "phaseEnd",
		},
		getNum(event, player) {
			let num = 0;
			if (game.countPlayer2(current => current.hasHistory("lose")) >= 1) {
				num++;
			}
			if (game.countPlayer2(current => current.hasHistory("damage")) >= 1) {
				num++;
			}
			if (event.name == "phase") {
				return num * 2;
			}
			if (game.hasPlayer2(current => !current.isAlive())) {
				return 114514;
			}
			return 5;
		},
		filter(event, player) {
			const num = get.info("twjiwei").getNum(event, player);
			if (event.name == "phaseZhunbei") {
				return player.countCards("h") >= num && game.hasPlayer(current => current != player);
			}
			return event.player != player && num > 0;
		},
		logAudio(event, player) {
			if (event.name === "phaseZhunbei") {
				return ["mbjiwei3.mp3", "mbjiwei4.mp3"];
			}
			return ["mbjiwei1.mp3", "mbjiwei2.mp3"];
		},
		forced: true,
		async content(event, trigger, player) {
			if (trigger.name === "phase") {
				await player.draw(get.info("twjiwei").getNum(trigger, player));
				return;
			}
			const handcards = player.getCards("h");
			const groups = ["red", "black", "none"].map(color => ({
				control: `${color}2`,
				cards: handcards.filter(card => get.color(card) === color),
			}));
			const max = Math.max(...groups.map(group => group.cards.length));
			const controls = groups.filter(group => group.cards.length === max).map(group => group.control);
			let control = controls[0];
			if (controls.length > 1) {
				const result = await player.chooseControl({ controls, prompt: "济危：请选择一个颜色" }).forResult();
				control = result.control;
			}
			const togive = groups.find(group => group.control === control).cards;
			if (_status.connectMode) {
				game.broadcastAll(() => {
					_status.noclearcountdown = true;
				});
			}
			const given = new Map();
			while (togive.length && game.hasPlayer(current => current !== player)) {
				const result = await player
					.chooseCardTarget({
						forced: true,
						togive,
						filterCard(card) {
							return get.event().togive.includes(card);
						},
						selectCard: [1, Infinity],
						position: "h",
						filterTarget: lib.filter.notMe,
						prompt: "济危：请选择要分配的卡牌和目标",
						ai1(card) {
							return !ui.selected.cards.length && card.name === "du" ? 1 : 0;
						},
						ai2(target) {
							const card = ui.selected.cards[0];
							return card ? get.value(card, target) * get.attitude(get.event().player, target) : 0;
						},
						allowChooseAll: true,
					})
					.forResult();
				if (!result.bool) {
					break;
				}
				const { cards, targets } = result;
				const target = targets[0];
				togive.removeArray(cards);
				if (!given.has(target)) {
					given.set(target, []);
				}
				given.get(target).push(...cards);
				player.addGaintag(cards, "twjiwei_given");
			}
			if (_status.connectMode) {
				game.broadcastAll(() => {
					delete _status.noclearcountdown;
					game.stopCountChoose();
				});
			}
			if (given.size) {
				player.removeGaintag("twjiwei_given");
				await game
					.loseAsync({
						gain_list: Array.from(given),
						player,
						cards: Array.from(given.values()).flat(),
						giver: player,
						animate: "giveAuto",
					})
					.setContent("gaincardMultiple");
			}
		},
	},
};

export const translate = {
	tw_zhenji: "TW甄宓",
	tw_zhenji_prefix: "TW",
	twbojian: "博鉴",
	twbojian_info: "锁定技，出牌阶段结束时，若你本阶段使用牌数与花色数与上个出牌阶段皆不同（没有上个出牌阶段则均视为0），你摸一张牌；否则你将一张弃牌堆中本阶段你因使用而失去的牌交给一名角色。",
	twjiwei: "济危",
	twjiwei_info: "锁定技。①其他角色的回合结束时，你摸2X张牌（X为本回合满足的项数：1.有角色失去过牌；2.有角色受到过伤害）。②准备阶段，若所有角色均存活且你的手牌数不小于5，你将手牌中颜色较多的牌分配给任意名其他角色。",
	twjiwei_given: "已分配",
};

export const characterTitle = {
	tw_zhenji: "明珠锦玉",
};

export const rank = "a";

export const rarity = "epic";
