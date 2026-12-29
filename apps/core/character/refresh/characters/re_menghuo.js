import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	re_menghuo: {
		sex: "male",
		group: "shu",
		hp: 4,
		skills: ["huoshou", "rezaiqi", "twqiushou"],
		isZhugong: true,
		doubleGroup: ["shu", "qun"],
	},
};

export const skill = {
	rezaiqi: {
		audio: 2,
		direct: true,
		filter(event, player) {
			return lib.skill.rezaiqi.count() > 0;
		},
		trigger: {
			player: "phaseJieshuBegin",
		},
		async content(event, trigger, player) {
			let result;

			// step 0
			result = await player
				.chooseTarget([1, lib.skill.rezaiqi.count()], get.prompt2("rezaiqi"))
				.set("ai", function (target) {
					return get.attitude(_status.event.player, target);
				})
				.forResult();

			// step 1
			if (result.bool) {
				var targets = result.targets;
				targets.sortBySeat();
				player.line(targets, "fire");
				player.logSkill("rezaiqi", targets);
				event.targets = targets;
			} else {
				return;
			}

			// step 2 & 3 (loop through targets)
			while (event.targets.length) {
				event.current = event.targets.shift();
				if (player.isHealthy()) {
					result = { index: 0 };
				} else {
					result = await event.current
						.chooseControl()
						.set("choiceList", ["摸一张牌", "令" + get.translation(player) + "回复1点体力"])
						.set("ai", function () {
							if (get.attitude(event.current, player) > 0) {
								return 1;
							}
							return 0;
						})
						.forResult();
				}

				if (result.index == 1) {
					event.current.line(player);
					await player.recover(event.current);
				} else {
					await event.current.draw();
				}
				await game.delay();
			}
		},
		count: () => get.discarded().filter(card => get.color(card) === "red").length,
	},
};

export const translate = {
	re_menghuo: "界孟获",
	re_menghuo_prefix: "界",
	rezaiqi: "再起",
	rezaiqi_info: "结束阶段，你可以令至多X名角色选择一项：1.摸一张牌，2.令你回复1点体力（X为本回合进入过弃牌堆的红色牌数）。",
	"#rezaiqi1": "挫而弥坚，战而弥勇！",
	"#rezaiqi2": "蛮人骨硬，其势复来！",
	"#re_menghuo:die": "勿再放我，但求速死！",
	"#huoshou1_re_menghuo1": "啸据哀牢，闻祸而喜！",
	"#huoshou1_re_menghuo2": "坐据三山，蛮霸四野！",
};

export const characterTitle = {
	re_menghuo: "扫坛蛮王",
};

export const rank = "b";

export const rarity = "rare";
