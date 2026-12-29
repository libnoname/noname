import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	vtb_xiaotao: {
		sex: "female",
		group: "qun",
		hp: 4,
		skills: ["vtbtaoyan", "vtbyanli"],
		names: "null|桃",
	},
};

export const skill = {
	//小桃
	vtbtaoyan: {
		audio: 1,
		trigger: {
			player: "phaseBegin",
		},
		direct: true,
		async content(event, trigger, player) {
			if (!_status.vtbtaoyan_count) {
				_status.vtbtaoyan_count = 6;
			}
			const result = await player
				.chooseTarget({
					prompt: get.prompt("vtbtaoyan"),
					prompt2: "令一或两名其他角色摸一张牌并从游戏外获得一张【桃】指示物",
					filterTarget: lib.filter.notMe,
					selectTarget: [1, 2],
					ai: target => get.recoverEffect(target, player, player) / 2 + get.attitude(player, target),
				})
				.forResult();
			if (!result.bool) {
				return;
			}
			const targets = result.targets.slice().sortBySeat();
			player.logSkill("vtbtaoyan", targets);
			game.broadcastAll(() => {
				if (!lib.inpile.includes("tao")) {
					lib.inpile.add("tao");
				}
			});
			player.addSkill("vtbtaoyan_remove");
			const nextEvents = [];
			for (const target of targets) {
				nextEvents.push(target.draw());
				if (!_status.vtbtaoyan_count) {
					continue;
				}
				if (!_status.vtbtaoyan_cards) {
					_status.vtbtaoyan_cards = [];
				}
				_status.vtbtaoyan_count--;
				const card = game.createCard("tao");
				_status.vtbtaoyan_cards.push(card.cardid);
				nextEvents.push(target.gain({ cards: [card], animate: "gain2" }));
			}
			for (const nextEvent of nextEvents) {
				await nextEvent;
			}
		},
		ai: {
			expose: 0.3,
			threaten: 3.2,
		},
		subSkill: {
			remove: {
				trigger: {
					global: ["loseAfter", "loseAsyncAfter", "cardsDiscardAfter", "equipAfter"],
				},
				forced: true,
				charlotte: true,
				popup: false,
				firstDo: true,
				forceDie: true,
				filter(event, player) {
					if (typeof _status.vtbtaoyan_count !== "number") {
						return false;
					}
					const cards = event.getd();
					return cards.some(card => _status.vtbtaoyan_cards.includes(card.cardid));
				},
				async content(event, trigger, player) {
					const cards = trigger.getd();
					const remove = [];
					for (const card of cards) {
						if (_status.vtbtaoyan_cards.includes(card.cardid)) {
							_status.vtbtaoyan_cards.remove(card.cardid);
							remove.push(card);
						}
					}
					if (!remove.length) {
						return;
					}
					for (const card of remove) {
						card.remove();
						_status.vtbtaoyan_count++;
					}
					game.log(remove, "被移出了游戏");
				},
			},
		},
	},
	vtbyanli: {
		audio: 1,
		trigger: {
			global: "dying",
		},
		filter(event, player) {
			if (player.hasSkill("vtbyanli_used")) {
				return false;
			}
			if (_status.currentPhase === player) {
				return false;
			}
			return event.player.hp <= 0;
		},
		check(event, player) {
			return get.recoverEffect(event.player, player, player) > 0;
		},
		logTarget: "player",
		async content(event, trigger, player) {
			player.addTempSkill("vtbyanli_used", "roundStart");
			const recoverEvent = trigger.player.recover(1 - trigger.player.hp);
			const drawEvent = trigger.player.draw();
			await recoverEvent;
			await drawEvent;
		},
		subSkill: {
			used: {
				charlotte: true,
			},
		},
	},
};

export const translate = {
	vtb_xiaotao: "小桃",
	vtbtaoyan: "桃宴",
	vtbtaoyan_info: "回合开始时，你可以令至多两名其他角色摸一张牌并于游戏外获得一张【桃】指示物（共六张）。",
	vtbyanli: "妍丽",
	vtbyanli_info: "每轮限一次。一名角色于你的回合外进入濒死状态时，你可以令其回复至1点体力，然后其摸一张牌。",
	"#vtbtaoyan1": "灿若桃花，琼华宴婉！",
	"#vtbyanli1": "妍姿秀丽，翩然如花。",
	"#vtb_xiaotao:die": "呜呜……你欺负人家……",
};

export const characterTitle = {
	vtb_xiaotao: "虚拟偶像",
};

export const rank = "a";

export const rarity = "legend";
