import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	ol_chenlong: {
		sex: "male",
		group: "qun",
		hp: 4,
		skills: ["olchenlong"],
	},
};

export const skill = {
	olchenlong: {
		audio: true,
		enable: "phaseUse",
		filterTarget: lib.filter.notMe,
		usable: 1,
		async content(event, trigger, player) {
			player.addTempSkill("olchenlong_temp");
			const result = await player
					.chooseNumbers(get.translation(event.name), [{ prompt: "请选择你要失去的体力值", min: 1, max: 2 }], true)
					.set("processAI", () => {
						const player = get.player();
						let num = Math.min(2, player.getHp() - 1);
						if (!player.hasCard(card => player.canSaveCard(card, player), "hs")) {
							num = Math.min(2, player.getHp());
						}
						return [num];
					})
					.forResult(),
				num = result.numbers?.[0];
			if (num) {
				await player.loseHp(num);
				await event.target.damage(num);
			}
		},
		ai: {
			order: 1,
			result: {
				player(player, target) {
					if (player.getHp() + player.countCards("hs", card => player.canSaveCard(card, player)) <= 1) {
						return 0;
					}
					return get.damageEffect(target, player, player);
				},
			},
		},
		subSkill: {
			temp: {
				audio: "olchenlong",
				charlotte: true,
				trigger: { player: "dying" },
				filter(event, player) {
					return event.getParent("loseHp").name === "olchenlong";
				},
				async content(event, trigger, player) {
					await player.loseMaxHp();
				},
			},
		},
	},
};

export const translate = {
	ol_chenlong: "辰龙",
	olchenlong: "辰龙",
	olchenlong_info: "出牌阶段限一次，你可以失去至多2点体力，对一名其他角色造成等量伤害。若你因此进入濒死状态，则你减1点体力上限。",
	"#olchenlong": "龙怒的威力，不是你所能承受的。",
	"#ol_chenlong:die": "龙威不在，龙鳞已落……",
};

export const characterTitle = {
	ol_chenlong: "十二生肖",
};

export const rank = "ap";

export const rarity = "legend";
