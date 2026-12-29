import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	sp_huaman: {
		sex: "female",
		group: "shu",
		hp: 4,
		skills: ["spxiangzhen", "spfangzong", "spxizhan"],
		names: "孟|null",
	},
};

export const skill = {
	//花蔓
	spxiangzhen: {
		trigger: { target: "useCardToBefore" },
		forced: true,
		audio: 2,
		filter(event, player) {
			return event.card.name === "nanman";
		},
		async content(event, trigger, player) {
			trigger.cancel();
		},
		group: "spxiangzhen_draw",
		subSkill: {
			draw: {
				audio: "spxiangzhen",
				trigger: { global: "useCardAfter" },
				forced: true,
				filter(event, player) {
					return event.card.name === "nanman" && game.hasPlayer2(current => current.hasHistory("damage", evt => evt.card === event.card));
				},
				async content(event, trigger, player) {
					let sources = game.filterPlayer(cur => cur.hasHistory("sourceDamage", evt => evt.card === trigger.card));
					sources.push(player);
					await game.asyncDraw(sources.sortBySeat());
					game.delayx();
				},
			},
		},
	},
	spfangzong: {
		audio: 2,
		trigger: { player: "phaseJieshuBegin" },
		forced: true,
		filter(event, player) {
			return player.countCards("h") < Math.min(8, game.countPlayer());
		},
		async content(event, trigger, player) {
			await player.drawTo(Math.min(8, game.countPlayer()));
		},
		mod: {
			playerEnabled(card, player, target) {
				if (player.isPhaseUsing() && get.tag(card, "damage") > 0 && !player.isTempBanned("spfangzong") && player.inRange(target)) {
					return false;
				}
			},
			targetEnabled(card, player, target) {
				if (get.tag(card, "damage") > 0 && !target.isTempBanned("spfangzong") && player.inRange(target)) {
					return false;
				}
			},
		},
		ai: {
			combo: "spxizhan",
			halfneg: true,
		},
	},
	spxizhan: {
		audio: 5,
		trigger: { global: "phaseBegin" },
		filter(event, player) {
			return player !== event.player;
		},
		logAudio(event, player, name, indexedData, costResult) {
			if (!costResult.cards.length) {
				return "spxizhan2.mp3";
			}
			let suit = get.suit(costResult.cards[0]);
			return `spxizhan${[null, "spade", null, "heart", "club", "diamond"].indexOf(suit)}.mp3`;
		},
		async cost(event, trigger, player) {
			const result = await player
				.chooseToDiscard("he", "嬉战：弃置一张牌或失去1点体力", `根据弃置的牌对${get.translation(trigger.player)}视为使用如下牌：<br>♠，其使用【酒】；♥，你使用【无中生有】<br>♣，对其使用【铁索连环】；♦：对其使用火【杀】`)
				.set("ai", card => {
					let player = _status.event.player;
					let target = _status.event.getTrigger().player;
					let suit = get.suit(card, player);
					let list;
					switch (suit) {
						case "spade":
							list = [{ name: "jiu" }, target, target];
							break;
						case "heart":
							list = [{ name: "wuzhong" }, player, player];
							break;
						case "club":
							list = [{ name: "tiesuo" }, player, target];
							break;
						case "diamond":
							list = [{ name: "sha", nature: "fire" }, player, target];
							break;
						default:
							return 0;
					}
					list[0].isCard = true;
					let eff = 0;
					if (list[1].canUse(list[0], list[2], false)) {
						eff = get.effect(list[2], list[0], list[1], player);
					}
					if (eff >= 0 || suit === "club") {
						eff = Math.max(eff, 5);
					}
					return eff * 1.5 - get.value(card);
				})
				.set("chooseonly", true)
				.forResult();
			event.result = {
				bool: true,
				cards: result.cards || [],
				targets: [trigger.player],
			};
		},
		async content(event, trigger, player) {
			if (event.cards && event.cards.length) {
				await player.discard(event.cards);
				player.tempBanSkill("spfangzong");
				let target = trigger.player;
				let card = event.cards[0];
				let suit = get.suit(card, player);
				if (!lib.suit.includes(suit) || ((!target || !target.isIn()) && suit !== "heart")) {
					return;
				}
				switch (suit) {
					case "spade":
						await target.chooseUseTarget("jiu", true);
						break;
					case "heart":
						await player.chooseUseTarget("wuzhong", true);
						break;
					case "club":
						if (player.canUse("tiesuo", target)) {
							await player.useCard({ name: "tiesuo", isCard: true }, target);
						}
						break;
					case "diamond":
						if (player.canUse({ name: "sha", isCard: true, nature: "fire" }, target, false)) {
							await player.useCard({ name: "sha", isCard: true, nature: "fire" }, target, false);
						}
						break;
				}
			} else {
				await player.loseHp();
			}
		},
		ai: {
			halfneg: true,
		},
	},
};

export const translate = {
	sp_huaman_prefix: "手杀",
	sp_huaman: "手杀花鬘",
	spxiangzhen: "象阵",
	spxiangzhen_info: "锁定技。①【南蛮入侵】对你无效。②当有角色使用的【南蛮入侵】结算结束后，若有角色因此牌受到过伤害，则你与伤害来源各摸一张牌。",
	spfangzong: "芳踪",
	spfangzong_info: "锁定技。①你不能于出牌阶段使用具有伤害标签的牌指定攻击范围内的角色为目标。②攻击范围内包含你的角色不能使用具有伤害标签的牌指定你为目标。③结束阶段，你将手牌摸至X张（X为场上存活人数且至多为8）。",
	spxizhan: "嬉战",
	spxizhan_info: `其他角色的回合开始时，你须选择一项：①失去1点体力。②弃置一张牌并令${get.poptip("spfangzong")}于本回合失效，然后若此牌的花色为：♠，其视为使用一张【酒】；♥，你视为使用一张【无中生有】；♣，你视为对其使用【铁索连环】；♦：你视为对其使用火【杀】（无距离限制）。`,
	"#spxiangzhen1": "象兵便可退敌，何劳本姑娘亲往？",
	"#spxiangzhen2": "哼！象阵所至，尽皆纷乱之师。",
	"#spfangzong1": "一战结缘难再许，痛为大义斩此情！",
	"#spfangzong2": "将军处处留情，小女芳心暗许。",
	"#spxizhan1": "哎呀~母亲放心，鬘儿不会捣乱的。",
	"#spxizhan2": "本姑娘只是戏耍一番，尔等怎下如此重手！",
	"#spxizhan3": "战场纵非玩乐之所，尔等又能奈我何？",
	"#spxizhan4": "嘻嘻，这样才好玩嘛。",
	"#spxizhan5": "哼！让你瞧瞧本姑娘的厉害！",
	"#sp_huaman:die": "战事已定，吾愿终亦得偿……",
};

export const characterTitle = {
	sp_huaman: "数泽清影",
};

export const rank = "am";

export const rarity = "epic";
