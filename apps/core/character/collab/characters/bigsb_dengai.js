import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	bigsb_dengai: {
		sex: "male",
		group: "wei",
		hp: 3,
		maxHp: 5,
		skills: ["olandu", "olqiqi"],
	},
};

export const skill = {
	//谋谋邓艾
	olandu: {
		audio: 2,
		init(player, skill) {
			player.addSkill("olandu_mark");
		},
		onremove(player, skill) {
			player.removeSkill("olandu_mark");
		},
		isYinping(card) {
			const actualCardName = new Map([
					...lib.actualCardName,
					["借刀杀人", "借刀"], //给OL借刀开门
				]),
				name = get.translation(typeof card == "string" ? card : get.name(card, false));
			const trueName = actualCardName.has(name) ? actualCardName.get(name) : name,
				pinyins = get.pinyin(trueName);
			if (!pinyins.length) {
				return false;
			}
			const check = pinyin => {
				const yunmu = get.yunmu(pinyin);
				if (!yunmu?.length) {
					return false;
				}
				return yunmu.split("").containsSome("ā", "ē", "ī", "ō", "ū", "ǖ");
			};
			return check(pinyins[0]) || check(pinyins[pinyins.length - 1]);
		},
		trigger: {
			player: "useCardAfter",
		},
		filter(event, player, name, card) {
			if (!get.info("olandu").isYinping(card)) {
				return false;
			}
			return game.hasPlayer(current => current != player && current.countCards("h", card => get.info("olandu").isYinping(card)));
		},
		locked: true,
		getIndex(event, player) {
			return event.cards ?? [];
		},
		async cost(event, trigger, player) {
			const cards = game
				.filterPlayer(current => current != player)
				.reduce((cards, current) => {
					return [...cards, ...current.getCards("h", card => get.info(event.skill).isYinping(card))];
				}, []);
			if (cards?.length) {
				const card = cards.randomGet();
				event.result = {
					bool: true,
					targets: [get.owner(card)],
					cost_data: card,
				};
			}
		},
		async content(event, trigger, player) {
			const { cost_data: card } = event;
			await player.gain(card, "giveAuto");
		},
		subSkill: {
			mark: {
				init(player, skill) {
					get.info(skill).initTag(player, skill, player.getCards("h"));
				},
				initTag(player, skill, cards) {
					cards = cards.filter(card => {
						return get.info("olandu").isYinping(card) && !card.hasGaintag(skill);
					});
					if (cards?.length) {
						player.addGaintag(cards, skill);
					}
				},
				onremove(player, skill) {
					player.removeGaintag(skill);
				},
				trigger: {
					player: "gainAfter",
					global: ["loseAfter", "loseAsyncAfter", "gameDrawAfter"],
				},
				filter(event, player) {
					if (event.name == "gameDraw") {
						return true;
					}
					return event.getg?.(player)?.length;
				},
				charlotte: true,
				async cost(event, trigger, player) {
					const cards = trigger.name == "gameDraw" ? player.getCards("h") : trigger.getg(player);
					get.info(event.skill).initTag(player, event.skill, cards);
				},
			},
		},
	},
	olqiqi: {
		audio: 2,
		trigger: {
			player: "useCardToPlayer",
		},
		round: 1,
		filter(event, player) {
			return event.isFirstTarget && get.cardNameLength(event.card) >= player.hp;
		},
		async content(event, trigger, player) {
			await player.draw(2);
			trigger.getParent().effectCount++;
			player
				.when({ player: "useCardAfter" })
				.filter(evt => evt.card == trigger.card)
				.step(async (event2, trigger, player) => {
					game.broadcastAll(
						(skill1, skill2) => {
							lib.translate[skill1] = lib.translate[skill2];
						},
						event2.name,
						event.name
					);
					const result = await player
						.judge(card => {
							return get.suit(card) == "heart" ? -2 : 2;
						})
						.forResult();
					if (result.suit == "heart") {
						await player.loseMaxHp();
					}
				});
		},
	},
};

export const translate = {
	bigsb_dengai: "OL乐邓艾",
	bigsb_dengai_prefix: "OL乐",
	olandu: "暗度",
	olandu_info: `锁定技，你使用一张“${get.poptip({
		id: "andu_yinping",
		name: "阴平",
		type: "character",
		info: "若一张牌的牌名中，第一个字或最后一个字的读音为阴平（一声，如ā、ē、ī），此牌称为“阴平”牌",
	})}”牌结算后，随机获得一名其他角色手牌中的“${get.poptip("andu_yinping")}”牌。`,
	olandu_mark: "阴平",
	olqiqi: "期期",
	olqiqi_info: "每轮限一次，你使用牌指定目标时，若牌名字数不小于你的体力值，你可以摸两张牌并令此牌额外结算一次，然后此牌结算后进行判定：若结果为♥，你减少1点体力上限。",
	"#olandu1": "关关难过关关过，阳平今已度，当渡阴平！",
	"#olandu2": "学海行舟指阴平，真日上竿头，否去泰来。",
	"#olqiqi1": "凤兮凤兮，故是一凤。",
	"#olqiqi2": "艾虽不善言辞，最信勤能补拙。",
	"#bigsb_dengai:die": "起家寒门而立功立事，我无憾也……",
};

export const rank = "a";

export const rarity = "epic";
