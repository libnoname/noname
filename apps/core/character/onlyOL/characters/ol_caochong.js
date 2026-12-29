import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	ol_caochong: {
		sex: "male",
		group: "wei",
		hp: 3,
		skills: ["olchengxiang", "olrenxin"],
	},
};

export const skill = {
	//OL界曹冲
	olchengxiang: {
		audioname: ["strong_caochong"],
		inherit: "chengxiang",
		getIndex(event, player) {
			return event.num;
		},
		getNum(player, num) {
			const mark = player.countMark("olchengxiang");
			player.clearMark("olchengxiang", false);
			return num + mark;
		},
		async callback(event, trigger, player) {
			if (
				event.cards2?.length &&
				event.cards2
					.map(card => {
						return get.number(card);
					})
					.reduce((sum, num) => {
						return (sum += num);
					}, 0) == 13
			) {
				player.addMark(event.name, 1, false);
			}
		},
		intro: { content: "下次发动【称象】多亮出$张牌" },
	},
	olrenxin: {
		audio: 2,
		trigger: {
			global: "dying",
		},
		filter(event, player) {
			return event.player != player && player.countCards("he", { type: "equip" }) > 0;
		},
		logTarget: "player",
		async cost(event, trigger, player) {
			event.result = await player
				.chooseToDiscard(get.prompt(event.name.slice(0, -5), trigger.player), `弃置一张装备牌并将武将牌翻面，然后${get.translation(trigger.player)}回复至1点体力`, { type: "equip" }, "he")
				.set("ai", card => {
					const player = get.player();
					if (get.attitude(player, get.event().getTrigger().player) > 3) {
						return 11 - get.value(card);
					}
					return -1;
				})
				.forResult();
		},
		async content(event, trigger, player) {
			await player.turnOver();
			await trigger.player.recoverTo(1);
		},
		ai: {
			expose: 0.5,
		},
	},
};

export const translate = {
	ol_caochong: "OL界曹冲",
	ol_caochong_prefix: "OL界",
	olchengxiang: "称象",
	olchengxiang_info: `当你受到1点伤害后，你可以亮出牌堆顶的四张牌，然后获得其中任意张点数之和不大于13的牌；若获得的牌点数之和刚好为13，则你下次发动此技能额外亮出一张牌。`,
	olrenxin: "仁心",
	olrenxin_info: "当一名其他角色进入濒死状态时，你可以翻面并弃置一张装备牌，然后令该角色回复体力至1点。",
	"#olchengxiang1": "谁知道称大象需要几步？",
	"#olchengxiang2": "象虽大，然可并舟称之。",
	"#olrenxin1": "待三日中，然后自归。",
	"#olrenxin2": "王者仁心，尚性善之本。",
	"#ol_caochong:die": "性慧早夭，为之奈何？",
};

export const characterTitle = {
	ol_caochong: "仁爱的神童",
};

export const rank = "bp";

export const rarity = "rare";
