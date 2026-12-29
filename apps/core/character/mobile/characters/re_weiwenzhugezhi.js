import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	re_weiwenzhugezhi: {
		sex: "male",
		group: "wu",
		hp: 4,
		skills: ["refuhai"],
		names: "卫|温-诸葛|直",
		dieAudios: ["weiwenzhugezhi"],
	},
};

export const skill = {
	refuhai: {
		audio: "xinfu_fuhai",
		enable: "phaseUse",
		usable: 1,
		async content(event, trigger, player) {
			event.current = player.next;
			const upper = [];
			const lower = [];
			const acted = [];
			let num = 0;
			let stopped = false;
			let chosen;
			while (true) {
				acted.push(event.current);
				const result = await event.current
					.chooseControl("潮起", "潮落")
					.set("prompt", "潮鸣起乎？潮鸣落乎？")
					.set("ai", function () {
						return Math.random() < 0.5 ? 0 : 1;
					})
					.forResult();
				if (!chosen) {
					chosen = result.control;
				}
				if (chosen != result.control) {
					stopped = true;
				}
				if (!stopped) {
					num++;
				}
				if (result.control == "潮起") {
					upper.push(event.current);
				} else {
					lower.push(event.current);
				}
				event.current = event.current.next;
				if (event.current == player || acted.includes(event.current)) {
					break;
				}
			}
			for (var i = 0; i < acted.length; i++) {
				const bool = upper.includes(acted[i]);
				game.log(acted[i], "选择了", bool ? "#g潮起" : "#y潮落");
				acted[i].popup(bool ? "潮起" : "潮落", bool ? "wood" : "orange");
			}
			await game.delay(1);
			if (num > 1) {
				await player.draw(num);
			}
		},
		ai: {
			order: 10,
			result: { player: 1 },
		},
	},
};

export const translate = {
	re_weiwenzhugezhi: "手杀卫温诸葛直",
	re_weiwenzhugezhi_prefix: "手杀",
	refuhai: "浮海",
	refuhai_info: "出牌阶段限一次，你可令其他角色同时在「潮起」和「潮落」中选择一项，并依次展示这些角色的选项。若从你下家开始选择了相同选项的角色数目大于1，则你摸X张牌（X为连续相同结果的数量）。",
};

export const characterTitle = {
	re_weiwenzhugezhi: "帆至夷洲",
};

export const rank = "am";

export const rarity = "legend";
