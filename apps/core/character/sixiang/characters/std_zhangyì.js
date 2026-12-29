import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	std_zhangyì: {
		sex: "male",
		group: "shu",
		hp: 4,
		skills: ["stdzhiyi"],
	},
};

export const skill = {
	//张翼
	stdzhiyi: {
		audio: "zhiyi",
		trigger: { global: "phaseEnd" },
		filter(event, player) {
			return player.getHistory("useCard", evt => {
				return evt.card.name == "sha";
			}).length;
		},
		forced: true,
		async content(event, trigger, player) {
			const result = await player.chooseUseTarget("执义：视为使用【杀】，或摸一张牌", { name: "sha" }, false).forResult();
			if (!result.bool) {
				await player.draw();
			}
		},
	},
};

export const translate = {
	std_zhangyì: "标张翼",
	std_zhangyì_prefix: "标",
	stdzhiyi: "执义",
	stdzhiyi_info: "锁定技，一名角色的回合结束时，若你本回合使用过【杀】，则你视为使用【杀】或摸一张牌。",
};

export const characterTitle = {
	std_zhangyì: "锐不可当",
};

export const rank = "b";

export const rarity = "rare";
