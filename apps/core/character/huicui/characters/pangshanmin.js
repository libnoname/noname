import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	pangshanmin: {
		sex: "male",
		group: "wei",
		hp: 4,
		skills: ["dccaisi", "dczhuoli"],
	},
};

export const skill = {
	//庞山民
	dccaisi: {
		audio: 2,
		trigger: { player: "useCardAfter" },
		filter(event, player) {
			return get.type(event.card) === "basic" && _status.currentPhase;
		},
		prompt2(event, player) {
			const num = Math.pow(2, player.countMark("dccaisi_more"));
			return `从${player == _status.currentPhase ? "" : "弃"}牌堆中随机获得${get.cnNumber(num)}张非基本牌`;
		},
		async content(event, trigger, player) {
			const position = player == _status.currentPhase ? "cardPile2" : "discardPile";
			let cards = [],
				num = Math.pow(2, player.countMark("dccaisi_more"));
			while (num > 0) {
				num--;
				let card = get[position](card => get.type(card) != "basic" && !cards.includes(card), "random");
				if (card) {
					cards.add(card);
				} else {
					break;
				}
			}
			if (cards.length) {
				await player.gain(cards, "gain2");
			} else {
				player.chat("没有非基本牌…");
				game.log(`但是${position == "discardPile" ? "弃" : ""}牌堆里没有非基本牌！`);
			}
			const sum = player.getHistory("useSkill", evt => evt.skill == "dccaisi").length;
			if (sum <= player.maxHp) {
				player.addTempSkill("dccaisi_more");
				player.setStorage("dccaisi_more", player.getStorage("dccaisi_more", 0) + 1);
			} else {
				player.tempBanSkill("dccaisi");
			}
		},
		subSkill: { more: { charlotte: true, onremove: true } },
	},
	dczhuoli: {
		audio: 2,
		trigger: { global: "phaseEnd" },
		forced: true,
		filter(event, player) {
			return player.getHistory("useCard").length > player.getHp() || player.getHistory("gain").reduce((sum, evt) => sum + evt.cards.length, 0) > player.getHp();
		},
		async content(event, trigger, player) {
			if (player.maxHp < game.countPlayer2()) {
				await player.gainMaxHp();
			}
			await player.recover();
		},
	},
};

export const translate = {
	pangshanmin: "庞山民",
	dccaisi: "才思",
	dccaisi_info: "当你于回合内/回合外使用基本牌结算结束后，你可以从牌堆/弃牌堆随机获得一张非基本牌，然后若你本回合发动此技能的次数：小于等于你的体力上限，本回合你发动此技能获得的牌数翻倍；大于你的体力上限，本回合此技能失效。",
	dczhuoli: "擢吏",
	dczhuoli_info: "锁定技，一名角色的回合结束时，若你本回合使用或获得的牌数大于体力值，你加1点体力上限（若你的体力上限不小于本局游戏人数，跳过此步），回复1点体力。",
	"#dccaisi1": "扶耒耜，植桑陌，习诗书，以传家。",
	"#dccaisi2": "惟楚有才，于庞门为盛。",
	"#dczhuoli1": "良梓千万，当擢才而用。",
	"#dczhuoli2": "任人唯才，不妨寒门入上品。",
	"#pangshanmin:die": "九品中正后，庙堂无寒门。",
};

export const characterTitle = {
	pangshanmin: "抱玉向晚",
};

export const characterIntro = {
	pangshanmin: "庞山民，荆州襄阳人，三国时期曹魏大臣。庞山民出身荆州庞氏，为隐士庞德公之子、凤雏庞统的堂兄，娶诸葛亮二姐诸葛氏（“若雪”为网络小说虚构）为妻。后出仕曹魏，历任黄门、吏部郎等职。",
};

export const rank = "bp";

export const rarity = "rare";
