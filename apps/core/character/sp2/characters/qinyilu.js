import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	qinyilu: {
		sex: "male",
		group: "qun",
		hp: 3,
		skills: ["piaoping", "tuoxian", "zhuili"],
	},
};

export const skill = {
	//秦宜禄
	piaoping: {
		audio: 2,
		trigger: { player: "useCard" },
		forced: true,
		zhuanhuanji: true,
		async content(event, trigger, player) {
			player.changeZhuanhuanji("piaoping");
			const num = Math.min(player.hp, player.getHistory("useSkill", evt => evt.skill === "piaoping").length);
			if (num <= 0) {
				return;
			}
			if (player.storage.piaoping === true) {
				await player.draw(num);
			} else if (player.hasCard(card => lib.filter.cardDiscardable(card, player, "piaoping"), "he")) {
				await game.delayx();
				await player.chooseToDiscard({ forced: true, position: "he", selectCard: num });
			}
		},
		mark: true,
		marktext: "☯",
		intro: {
			content(storage) {
				if (storage) {
					return "转换技，锁定技。当你使用一张牌时，你弃置X张牌。（X为你本阶段内发动过〖漂萍〗的次数且至多等于你的体力值）";
				}
				return "转换技，锁定技。当你使用一张牌时，你摸X张牌。（X为你本阶段内发动过〖漂萍〗的次数且至多等于你的体力值）";
			},
		},
	},
	tuoxian: {
		audio: 2,
		ai: { combo: "piaoping" },
		trigger: { player: "loseAfter" },
		marktext: "栗",
		filter(event, player) {
			return event.type == "discard" && event.getParent(3).name == "piaoping" && player.countMark("tuoxian") > player.countMark("tuoxian_used") && event.cards.filterInD("d").length > 0;
		},
		async cost(event, trigger, player) {
			const cards = trigger.cards.filterInD("d");
			event.result = await player
				.chooseTarget(lib.filter.notMe, get.prompt(event.skill), "令一名其他角色获得" + get.translation(cards))
				.set("ai", function (target) {
					const player = _status.event.player;
					let att = get.attitude(player, target);
					if (att < 0) {
						return 0;
					}
					if (target.hasSkillTag("nogain")) {
						att /= 10;
					}
					return att * Math.pow(1 + target.countCards("he"), 0.25);
				})
				.forResult();
			event.result.cards = cards;
		},
		async content(event, trigger, player) {
			const target = event.targets[0],
				cards = event.cards;
			player.addSkill(event.name + "_used");
			player.addMark(event.name + "_used", 1, false);
			await target.gain(cards, "gain2");
			const result = await target
				.chooseControl()
				.set("choiceList", ["弃置区域内的" + get.cnNumber(cards.length) + "张牌", "令" + get.translation(player) + "的〖漂萍〗于本回合内失效"])
				.set("ai", function () {
					const player = _status.event.player,
						target = _status.event.getParent().player;
					if (
						player.hasCard(function (card) {
							return get.effect(player, { name: card.viewAs || card.name }, player, player) < 0;
						}, "j") ||
						player.hasCard(function (card) {
							return get.value(card, player) <= 0;
						})
					) {
						return 0;
					}
					if (get.attitude(player, target) <= 0 || !target.isPhaseUsing()) {
						return 1;
					}
					if (
						!target.needsToDiscard() &&
						!target.hasCard(function (card) {
							return !target.hasValueTarget(card, null, true);
						}, "hs")
					) {
						return 1;
					}
					return 0;
				})
				.forResult();
			if (result.index == 0) {
				const num = Math.min(target.countCards("hej"), cards.length);
				if (target.countCards("j") > 0) {
					await target.discardPlayerCard(target, num, true, "hej");
				} else {
					await target.chooseToDiscard("he", true, num);
				}
			} else {
				player.tempBanSkill("piaoping");
			}
		},
		init(player) {
			player.addMark("tuoxian", 1, false);
		},
		onremove: true,
		intro: {
			name2: "栗",
			markcount(storage, player) {
				return player.countMark("tuoxian") - player.countMark("tuoxian_used");
			},
			content(storage, player) {
				return `剩余可用${player.countMark("tuoxian") - player.countMark("tuoxian_used")}次`;
			},
		},
		subSkill: {
			used: {
				charlotte: true,
				onremove: true,
			},
		},
	},
	zhuili: {
		audio: 2,
		trigger: { target: "useCardToTargeted" },
		forced: true,
		filter(event, player) {
			if (player === event.player || get.color(event.card) !== "black") {
				return false;
			}
			return player.hasSkill("piaoping", null, null, false);
		},
		async content(event, trigger, player) {
			if (player.storage.piaoping === true) {
				player.changeZhuanhuanji("piaoping");
			} else {
				player.addMark("tuoxian", 1, false);
				if (player.getAllHistory("useSkill", evt => evt.skill === "tuoxian").length > 3) {
					player.tempBanSkill("zhuili");
				}
			}
			await game.delayx();
		},
		ai: { combo: "piaoping" },
	},
};

export const translate = {
	qinyilu: "秦宜禄",
	piaoping: "漂萍",
	piaoping_info: `转换技，锁定技。当你使用一张牌时，阳：你摸X张牌。阴：你弃置X张牌。（X为你本阶段内发动过此技能的次数且至多等于你的体力值）。`,
	tuoxian: "托献",
	tuoxian_info: `每局游戏限一次。当你因执行${get.poptip("piaoping")}的效果而弃置牌后，你可令一名其他角色获得这些牌，然后令该角色选择一项：⒈弃置区域内等量的牌。⒉令你的${get.poptip("piaoping")}失效直到回合结束。`,
	zhuili: "惴栗",
	zhuili_info: `锁定技，当你成为其他角色使用黑色牌的目标后，若你的${get.poptip("piaoping")}：处于阴状态，则你将${get.poptip("piaoping")}转换至阳状态；处于阳状态，则你令${get.poptip("tuoxian")}发动次数+1，然后若${get.poptip("tuoxian")}发动次数大于3，则${get.poptip("zhuili")}于本回合内失效。`,
	"#piaoping1": "奔波四处，前途未明。",
	"#piaoping2": "辗转各地，功业难寻。",
	"#tuoxian1": "一贵一贱，其情乃见。",
	"#tuoxian2": "一死一生，乃知交情。",
	"#zhuili1": "近况艰难，何不忧愁？",
	"#zhuili2": "形势如此，惴惕难当。",
	"#qinyilu:die": "我竟落得如此下场……",
};

export const dynamicTranslate = {
	piaoping(player) {
		const bool = player.storage.piaoping;
		let yang = "你摸X张牌",
			yin = "你弃置X张牌";
		if (bool) {
			yin = `<span class='bluetext'>${yin}</span>`;
		} else {
			yang = `<span class='firetext'>${yang}</span>`;
		}
		let start = "转换技，锁定技。当你使用一张牌时，",
			end = `（X为你本阶段内发动过此技能的次数且至多等于你的体力值）。`;
		return `${start}阳：${yang}；阴：${yin}${end}`;
	},
	zhuili(player) {
		if (!player.hasSkill("piaoping", null, null, false)) {
			return `锁定技，当你成为其他角色使用黑色牌的目标后，若你的${get.poptip("piaoping")}：处于阳状态，则你将${get.poptip("piaoping")}转换至阴状态；处于阴状态，则你令${get.poptip("tuoxian")}发动次数+1，然后若${get.poptip("tuoxian")}发动次数大于3，则${get.poptip("zhuili")}于本回合内失效。`;
		}
		if (player.storage.piaoping) {
			return `锁定技，当你成为其他角色使用黑色牌的目标后，若你的${get.poptip("piaoping")}：<span class="bluetext">处于阳状态，则你将${get.poptip("piaoping")}转换至阴状态；</span>处于阴状态，则你令${get.poptip("tuoxian")}发动次数+1，然后若${get.poptip("tuoxian")}发动次数大于3，则${get.poptip("zhuili")}于本回合内失效。`;
		}
		return `锁定技，当你成为其他角色使用黑色牌的目标后，若你的${get.poptip("piaoping")}：处于阳状态，则你将${get.poptip("piaoping")}转换至阴状态；<span class="bluetext">处于阴状态，则你令${get.poptip("tuoxian")}发动次数+1，然后若${get.poptip("tuoxian")}发动次数大于3，则${get.poptip("zhuili")}于本回合内失效。</span>`;
	},
};

export const characterTitle = {
	qinyilu: "尘垢粃糠",
};

export const characterIntro = {
	qinyilu: "秦宜禄（？—200年），并州云中郡云中县人（今内蒙古自治区呼和浩特市托克托县古城镇）。东汉军阀吕布的部将。吕布战败后归降曹操，后为张飞所杀。",
};

export const rank = "b";

export const rarity = "rare";
