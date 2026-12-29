import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	key_misuzu: {
		sex: "female",
		group: "key",
		hp: 3,
		skills: ["misuzu_hengzhou", "misuzu_nongyin", "misuzu_zhongxing"],
		names: "神尾|观铃",
	},
};

export const skill = {
	//神尾观铃
	misuzu_hengzhou: {
		trigger: {
			player: ["phaseJieshuBegin", "recoverEnd", "damageEnd", "phaseDrawBegin2", "phaseZhunbeiBegin"],
		},
		forced: true,
		character: true,
		filter(event, player) {
			if (event.name == "phaseZhunbei") {
				return true;
			}
			if (["damage", "recover"].includes(event.name)) {
				return event.num > 0;
			}
			let num = player.countMark("misuzu_hengzhou");
			if (event.name == "phaseDraw") {
				return num > 0 && !event.numFixed;
			}
			return num > 3;
		},
		async content(event, trigger, player) {
			let num = player.countMark("misuzu_hengzhou");
			if (trigger.name == "phaseDraw") {
				trigger.num += num;
			} else if (trigger.name == "phaseJieshu") {
				player.removeMark("misuzu_hengzhou", num);
				player.loseHp();
			} else {
				player.addMark("misuzu_hengzhou", trigger.num || 1);
			}
		},
		intro: {
			name: "诅咒",
			name2: "诅咒",
			content: "mark",
		},
		marktext: "诅",
		mod: {
			maxHandcard(player, num) {
				return num + player.countMark("misuzu_hengzhou");
			},
		},
		ai: {
			notemp: true,
		},
	},
	misuzu_nongyin: {
		enable: "chooseToUse",
		viewAs: {
			name: "tao",
			isCard: true,
		},
		viewAsFilter(player) {
			return (
				!player.hasJudge("lebu") &&
				player.countCards("hes", card => {
					return get.color(card) == "red" && get.type(card, "trick") != "trick";
				})
			);
		},
		filterCard(card) {
			return get.color(card) == "red" && get.type(card, "trick") != "trick";
		},
		check(card) {
			return 7 + (_status.event.dying || _status.event.player).getDamagedHp() - get.value(card);
		},
		ignoreMod: true,
		position: "hes",
		log: false,
		async precontent(event, trigger, player) {
			const cards = event.result.cards;
			player.logSkill("misuzu_nongyin");
			player.$throw(cards);
			await player.addJudge({ name: "lebu" }, cards);
			event.result.card.cards = [];
			event.result.cards = [];
			delete event.result.card.suit;
			delete event.result.card.number;
		},
		ai: { result: 0.5 },
	},
	misuzu_zhongxing: {
		trigger: {
			player: "loseAfter",
			global: ["equipAfter", "addJudgeAfter", "gainAfter", "loseAsyncAfter", "addToExpansionAfter"],
		},
		filter(event, player) {
			let evt = event.getl(player);
			return evt && evt.js && evt.js.length > 0 && !player.hasSkill("misuzu_zhongxing_haruko");
		},
		async cost(event, trigger, player) {
			event.result = await player
				.chooseTarget(get.prompt(event.skill), "令一名角色选择摸两张牌或回复1点体力")
				.set("ai", card => {
					return get.attitude(_status.event.player, card);
				})
				.forResult();
		},
		async content(event, trigger, player) {
			let target = event.targets[0];
			player.addTempSkill("misuzu_zhongxing_haruko");
			target.chooseDrawRecover(2, true);
		},
	},
	misuzu_zhongxing_haruko: { charlotte: true },
};

export const translate = {
	key_misuzu: "神尾观铃",
	misuzu_hengzhou: "恒咒",
	misuzu_hengzhou_info: "锁定技，准备阶段开始时，或当你受到1点伤害或回复1点体力后，你获得一个“诅咒”标记。你的手牌上限和摸牌阶段的额定摸牌数+X。结束阶段开始时，若X大于3，则你移去所有“诅咒”标记并失去1点体力。（X为“诅咒”标记数）",
	misuzu_nongyin: "浓饮",
	misuzu_nongyin_info: "当你需要使用【桃】时，你可将一张红色非锦囊牌当做【乐不思蜀】置入自己的判定区，然后视为使用一张【桃】。",
	misuzu_zhongxing: "终幸",
	misuzu_zhongxing_info: "每回合限一次，当你判定区的牌移动到其他区域后，你可令一名角色回复1点体力或摸两张牌。",
};

export const rank = "a";

export const rarity = "legend";
