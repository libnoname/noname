import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	ol_weiyan: {
		sex: "male",
		group: "shu",
		hp: 4,
		skills: ["xinkuanggu", "reqimou"],
	},
};

export const skill = {
	reqimou: {
		limited: true,
		audio: 2,
		enable: "phaseUse",
		skillAnimation: true,
		animationColor: "orange",
		async content(event, trigger, player) {
			player.awakenSkill(event.name);
			const result = await player
				.chooseNumbers(get.prompt(event.name), [{ prompt: "请选择你要失去的体力值", min: 1, max: player.getHp() }], true)
				.set("processAI", () => {
					const player = get.player();
					let num = player.getHp() - 1;
					if (player.countCards("hs", { name: ["tao", "jiu"] })) {
						num = player.getHp();
					}
					return [num];
				})
				.forResult();
			const number = result.numbers[0];
			player.storage.reqimou2 = number;
			await player.loseHp(number);
			await player.draw(number);
			player.addTempSkill("reqimou2");
		},
		ai: {
			order: 14,
			result: {
				player(player) {
					if (player.hp < 3) {
						return false;
					}
					var mindist = player.hp;
					if (player.countCards("hs", card => player.canSaveCard(card, player))) {
						mindist++;
					}
					if (
						game.hasPlayer(function (current) {
							return get.distance(player, current) <= mindist && player.canUse("sha", current, false) && get.effect(current, { name: "sha" }, player, player) > 0;
						})
					) {
						return 1;
					}
					return 0;
				},
			},
		},
	},
	reqimou2: {
		onremove: true,
		mod: {
			cardUsable(card, player, num) {
				if (typeof player.storage.reqimou2 == "number" && card.name == "sha") {
					return num + player.storage.reqimou2;
				}
			},
			globalFrom(from, to, distance) {
				if (typeof from.storage.reqimou2 == "number") {
					return distance - from.storage.reqimou2;
				}
			},
		},
	},
};

export const translate = {
	ol_weiyan: "界魏延",
	ol_weiyan_prefix: "界",
	reqimou: "奇谋",
	reqimou_info: "限定技，出牌阶段，你可以失去任意点体力并摸等量的牌，然后直到回合结束，你计算与其他角色的距离时-X，且你可以多使用X张【杀】（X为你失去的体力值）。",
	"#reqimou1": "勇战不如奇谋。",
	"#reqimou2": "为了胜利，可以出其不意！",
	"#ol_weiyan:die": "这次失败，意料之中……",
	"#kuanggu_ol_weiyan1": "反骨狂傲，彰显本色！",
	"#kuanggu_ol_weiyan2": "只有战场，能让我感到兴奋！",
};

export const characterTitle = {
	ol_weiyan: "汉中镇守",
};

export const rank = "b";

export const rarity = "rare";
