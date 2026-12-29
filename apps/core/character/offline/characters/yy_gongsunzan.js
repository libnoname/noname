import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	yy_gongsunzan: {
		sex: "male",
		group: "qun",
		hp: 4,
		skills: ["yyqizhen", "yicong", "yymujun"],
		isZhugong: true,
		names: "公孙|瓒",
	},
};

export const skill = {
	//公孙瓒
	yyqizhen: {
		trigger: { player: "useCardToPlayered" },
		filter(event, player) {
			return event.card.name == "sha";
		},
		check(event, player) {
			return get.attitude(player, event.target) < 0 || event.targets.some(i => get.attitude(player, i) < 0);
		},
		logTarget: "target",
		async content(event, trigger, player) {
			const skill = "yyqizhen_effect";
			player.addTempSkill(skill);
			if (!player.storage[skill]) {
				player.storage[skill] = {};
			}
			const id = trigger.target.playerid;
			if (!player.storage[skill][id]) {
				player.storage[skill][id] = [trigger.target, trigger.getParent()];
			} else {
				player.storage[skill][id].add(trigger.getParent());
			}
		},
		subSkill: {
			effect: {
				charlotte: true,
				onremove: true,
				trigger: { player: "useCardAfter" },
				filter(event, player) {
					return Object.keys(player.storage["yyqizhen_effect"]).some(id => player.storage["yyqizhen_effect"][id].includes(event));
				},
				forced: true,
				popup: false,
				async content(event, trigger, player) {
					const storage = player.storage["yyqizhen_effect"];
					const targets = Object.keys(storage)
						.filter(id => {
							return storage[id].includes(trigger);
						})
						.slice()
						.map(id => storage[id][0]);
					const goon = game.getGlobalHistory("changeHp", evt => evt.getParent().name === "damage" && evt.getParent().card === trigger.card).reduce((sum, evt) => sum - evt.num, 0);
					for (const target of targets) {
						if (goon) {
							player.line(target);
							await player.draw(goon);
						} else {
							if (!target.isIn() || !target.countDiscardableCards(player, "e")) {
								continue;
							}
							player.line(target);
							await player.discardPlayerCard(target, "e", true);
						}
					}
				},
			},
		},
	},
	yymujun: {
		zhuSkill: true,
		limited: true,
		enable: "phaseUse",
		filterTarget(card, player, target) {
			return target.group == "qun" && player.hasZhuSkill("yymujun", target) && !target.hasSkill("yicong", null, false, false);
		},
		skillAnimation: true,
		animationColor: "metal",
		async content(event, trigger, player) {
			player.awakenSkill(event.name);
			await event.target.addSkills("yicong");
		},
		ai: {
			order: 1,
			result: { target: 1 },
		},
		derivation: "yicong",
	},
};

export const translate = {
	yy_gongsunzan: "燕幽公孙瓒",
	yy_gongsunzan_prefix: "燕幽",
	yyqizhen: "骑阵",
	yyqizhen_info: "当你使用【杀】指定目标后，你可以对其发动此技能。若此【杀】结算完毕后，此【杀】：造成过伤害，你摸造成伤害数的牌；未造成过伤害，你弃置其装备区的一张牌。",
	yymujun: "募军",
	yymujun_info: `主公技，限定技。出牌阶段，你可以令一名群势力角色获得${get.poptip("yicong")}。`,
};

export const characterTitle = {
	yy_gongsunzan: "金簇雕弓",
};

export const rank = "bm";

export const rarity = "junk";
