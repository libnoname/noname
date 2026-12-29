import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	ganfuren: {
		sex: "female",
		group: "shu",
		hp: 3,
		skills: ["stdshushen", "shenzhi"],
		names: "甘|null",
	},
};

export const skill = {
	//标准版甘夫人
	stdshushen: {
		audio: "shushen",
		trigger: { player: "recoverEnd" },
		getIndex(event) {
			return event.num || 1;
		},
		async cost(event, trigger, player) {
			event.result = await player
				.chooseTarget({
					prompt: get.prompt2(event.skill),
					filterTarget: lib.filter.notMe,
					ai(target) {
						return get.attitude(get.player(), target);
					},
				})
				.forResult();
		},
		async content(event, trigger, player) {
			const target = event.targets[0];
			await target.draw(target.hasCards("h") ? 1 : 2);
		},
		ai: { threaten: 0.8, expose: 0.1 },
	},
};

export const translate = {
	ganfuren: "标甘夫人",
	ganfuren_prefix: "标",
	stdshushen: "淑慎",
	stdshushen_info: "当你回复1点体力时，你可以令一名其他角色摸一张牌（若其没有手牌则改为摸两张牌）。",
	"#ganfuren:die": "请替我照顾好阿斗……",
};

export const characterTitle = {
	ganfuren: "昭烈皇后",
};

export const rank = "c";

export const rarity = "rare";
