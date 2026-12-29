import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	tw_zhangnan: {
		sex: "male",
		group: "shu",
		hp: 4,
		skills: ["twfenwu"],
	},
};

export const skill = {
	//张南
	twfenwu: {
		audio: 2,
		trigger: { player: "phaseJieshuBegin" },
		filter(event, player) {
			return game.hasPlayer(current => current !== player && player.canUse("sha", current, false, false));
		},
		async cost(event, trigger, player) {
			const list = [];
			player.getHistory("useCard", evt => {
				if (get.type(evt.card) !== "basic") {
					return;
				}
				const name = evt.card.name;
				const nature = game.hasNature(evt.card) ? get.nature(evt.card) : "";
				if (!list.includes(`${name}${nature}`)) {
					list.push(`${name}${nature}`);
				}
			});
			const addDamage = list.length > 1;
			const result = await player
				.chooseTarget({
					prompt: get.prompt(event.skill),
					prompt2: `失去1点体力并视为使用一张无距离限制的【杀】${addDamage ? "（伤害基数+1）" : ""}`,
					filterTarget: (card, player, target) => target !== player && player.canUse("sha", target, false, false),
					ai: target => {
						const player = _status.event.player;
						if (player.hp + player.countCards("hs", { name: ["tao", "jiu"] }) <= 1) {
							return -1;
						}
						let num = 1;
						if (
							(!target.mayHaveShan(player, "use") ||
								player.hasSkillTag(
									"directHit_ai",
									true,
									{
										target,
										card: { name: "sha" },
									},
									true
								)) &&
							!target.hasSkillTag("filterDamage", null, {
								player,
								card: { name: "sha" },
							})
						) {
							num = 1.3;
						}
						return get.effect(target, { name: "sha" }, player, player) * num;
					},
				})
				.forResult();
			event.result = {
				bool: result.bool,
				targets: result.targets,
				cost_data: addDamage,
			};
		},
		async content(event, trigger, player) {
			const target = event.targets[0];
			const loseHpEvent = player.loseHp();
			let num = 1;
			if (event.cost_data) {
				num = 2;
				game.log("#y杀", "的伤害基数+1");
			}
			const useCardEvent = player.useCard({
				card: { name: "sha", isCard: true },
				targets: [target],
				addCount: false,
			});
			useCardEvent.baseDamage = num;
			await loseHpEvent;
			await useCardEvent;
		},
	},
};

export const translate = {
	tw_zhangnan: "张南",
	twfenwu: "奋武",
	twfenwu_info: "结束阶段，你可以失去1点体力并视为使用一张无距离限制的【杀】。若本回合你使用过的基本牌种数大于1，此【杀】伤害基数+1。",
	"#twfenwu1": "合围夷道，兵困吴贼！",
	"#twfenwu2": "纵兵摧城，奋武破敌！",
	"#tw_zhangnan:die": "骨埋吴地，魂归汉土……",
};

export const characterTitle = {
	tw_zhangnan: "澄辉的义烈",
};

export const rank = "am";

export const rarity = "epic";
