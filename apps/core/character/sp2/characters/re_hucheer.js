import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	re_hucheer: {
		sex: "male",
		group: "qun",
		hp: 4,
		skills: ["redaoji", "fuzhong"],
	},
};

export const skill = {
	//胡车儿
	redaoji: {
		audio: 2,
		trigger: { global: "useCard" },
		filter(event, player) {
			if (player === event.player || get.subtype(event.card, false) !== "equip1" || (event.player.isDead() && !event.cards.filterInD().length)) {
				return false;
			}
			const all = event.player.getAllHistory("useCard");
			for (const evt of all) {
				if (get.subtype(evt.card, false) === "equip1") {
					return evt === event;
				}
			}
			return false;
		},
		async cost(event, trigger, player) {
			const cards = trigger.cards.filterInD();
			const list = [];
			const addIndex = cards.length ? 0 : 1;
			if (cards.length) {
				list.push(`获得${get.translation(cards)}`);
			}
			if (trigger.player.isIn()) {
				list.push(`令${get.translation(trigger.player)}本回合不能使用或打出【杀】`);
			}
			const result = await player
				.chooseControl({
					controls: ["cancel2"],
					choiceList: list,
					prompt: get.prompt(event.skill, trigger.player),
					ai: () => {
						if (addIndex === 0) {
							const choice = get.attitude(player, trigger.player) < 0 ? 1 : "cancel2";
							if (player.countMark("fuzhong") === 3) {
								return choice;
							}
							if (get.effect(trigger.targets[0], trigger.card, trigger.player, player) <= 0) {
								return 0;
							}
							return choice;
						}
						return get.attitude(player, trigger.player) < 0 ? 0 : "cancel2";
					},
				})
				.forResult();
			event.result = {
				bool: result.control !== "cancel2",
				targets: [trigger.player],
				cost_data: {
					index: result.index + addIndex,
					cards,
				},
			};
		},
		async content(event, trigger, player) {
			await game.delayx();
			if (event.cost_data.index === 0) {
				await player.gain({ cards: event.cost_data.cards, animate: "gain2" });
				return;
			}
			trigger.player.addTempSkill("redaoji2");
		},
	},
	redaoji2: {
		charlotte: true,
		mark: true,
		mod: {
			cardEnabled(card) {
				if (card.name === "sha") {
					return false;
				}
			},
			cardRespondable(card) {
				if (card.name === "sha") {
					return false;
				}
			},
		},
		intro: {
			content: "本回合不能使用或打出杀",
		},
	},
	fuzhong: {
		audio: 2,
		trigger: { player: "phaseJieshuBegin" },
		forced: true,
		filter(event, player) {
			return player.countMark("fuzhong") > 3;
		},
		async content(event, trigger, player) {
			const result = await player
				.chooseTarget({
					filterTarget: lib.filter.notMe,
					prompt: "对一名其他角色造成1点伤害",
					forced: true,
					ai: target => {
						const player = _status.event.player;
						return get.damageEffect(target, player, player);
					},
				})
				.forResult();
			if (result.bool) {
				const target = result.targets[0];
				player.line(target);
				await target.damage({ nocard: true });
			}
			player.removeMark("fuzhong", 4);
		},
		marktext: "重",
		intro: { content: "mark" },
		group: ["fuzhong_gain", "fuzhong_yingzi"],
		mod: {
			maxHandcard(player, num) {
				if (player.countMark("fuzhong") > 2) {
					return num + 3;
				}
			},
			globalFrom(player, target, num) {
				if (player.countMark("fuzhong") > 1) {
					return num - 2;
				}
			},
		},
		subSkill: {
			gain: {
				audio: "fuzhong",
				trigger: {
					player: "gainAfter",
					global: "loseAsyncAfter",
				},
				forced: true,
				filter(event, player) {
					return player !== _status.currentPhase && event.getg(player).length > 0;
				},
				async content(event, trigger, player) {
					player.addMark("fuzhong", 1);
				},
			},
			yingzi: {
				audio: "fuzhong",
				trigger: { player: "phaseDrawBegin2" },
				forced: true,
				filter(event, player) {
					return !event.numFixed && player.countMark("fuzhong") > 0;
				},
				async content(event, trigger, player) {
					trigger.num++;
				},
			},
		},
	},
};

export const translate = {
	re_hucheer: "胡车儿",
	redaoji: "盗戟",
	redaoji2: "盗戟",
	redaoji_info: "其他角色第一次使用武器牌时，你可选择一项：①获得此牌。②令其本回合内不能使用或打出【杀】。",
	fuzhong: "负重",
	fuzhong_info: "锁定技，当你于回合外得到牌后，你获得一枚“重”标记。若X：大于0，你于摸牌阶段开始时令额定摸牌数+1；大于1，你至其他角色的距离-2；大于2，你的手牌上限+3；大于3，结束阶段开始时，你对一名其他角色造成1点伤害，然后移去4枚“重”（X为“重”数）。",
	"#redaoji1": "典韦勇猛，盗戟可除。",
	"#redaoji2": "你的，就是我的。",
	"#fuzhong1": "身负重任，绝无懈怠。",
	"#fuzhong2": "勇冠其军，负重前行。",
	"#re_hucheer:die": "好快的涯角枪！",
};

export const characterTitle = {
	re_hucheer: "惩奸除恶",
};

export const rank = "bm";

export const rarity = "junk";
