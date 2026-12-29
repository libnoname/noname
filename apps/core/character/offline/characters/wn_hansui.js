import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	wn_hansui: {
		sex: "male",
		group: "qun",
		hp: 4,
		maxHp: 5,
		isZhugong: true,
		skills: ["wn_jubing", "wn_xiongju"],
	},
};

export const skill = {
	//韩遂
	wn_jubing: {
		trigger: {
			global: "damageEnd",
		},
		usable: 1,
		filter(event, player) {
			if (!event.player?.isIn()) {
				return false;
			}
			return game.hasPlayer(current => current.group === "qun" && current.countCards("he") && current.inRange(event.player));
		},
		logTarget: "player",
		prompt2(event, player) {
			const targets = game.filterPlayer(current => current.group === "qun" && current.countCards("he") && current.inRange(event.player));
			return `弃置${get.translation(targets)}${targets.length > 1 ? "各" : ""}一张牌，视为对其使用等量张【杀】`;
		},
		check(event, player) {
			let eff = 0;
			game.filterPlayer(current => {
				if (current.group !== "qun" || !current.countCards("he") || !current.inRange(event.player)) {
					return false;
				}
				eff += get.effect(current, { name: "guohe_copy2" }, player, player);
				const card = new lib.element.VCard({ name: "sha", isCard: true });
				if (player.canUse(card, event.player, false)) {
					eff += get.effect(event.player, card, player, player);
				}
			});
			return eff > 0;
		},
		async content(event, trigger, player) {
			const targets = game.filterPlayer(current => current.group === "qun" && current.countCards("he") && current.inRange(trigger.player)).sortBySeat(_status.currentPhase);
			for (const target of targets) {
				player.line(target, "green");
				await player.discardPlayerCard(target, "he", true);
			}
			let num = 0;
			for (const target of targets) {
				num += target.getHistory("lose", evt => evt.type === "discard" && evt.getParent(3) === event && evt?.cards?.length).reduce((sum, evt) => sum + evt.cards.length, 0);
			}
			while (num > 0) {
				num--;
				const card = new lib.element.VCard({ name: "sha", isCard: true });
				if (player.canUse(card, trigger.player, false)) {
					await player.useCard(card, trigger.player);
				} else {
					break;
				}
			}
		},
	},
	wn_xiongju: {
		trigger: {
			global: ["phaseBefore", "changeGroupAfter"],
			player: "enterGame",
		},
		zhuSkill: true,
		filter(event, player) {
			return player.hasZhuSkill("wn_xiongju") && lib.skill.wn_xiongju.logTarget(event, player)?.length;
		},
		logTarget(event, player) {
			if (event.name === "changeGroup") {
				if ([event.originGroup, event.group].includes(player.group)) {
					return [event.player];
				}
				return [];
			}
			return game.filterPlayer(current => current.group === player.group);
		},
		onremove(player, skill) {
			const skillName = `${skill}_${player.playerid}`;
			for (const target of game.players) {
				if (target?.additionalSkills?.[skillName]?.length) {
					target.removeAdditionalSkill(skillName);
				}
			}
		},
		firstDo: true,
		silent: true,
		async content(event, trigger, player) {
			const skillName = `${event.name}_${player.playerid}`;
			for (const target of event.targets) {
				if (target.group === player.group) {
					target.addAdditionalSkill(skillName, ["mashu"], true);
				} else {
					target.removeAdditionalSkill(skillName);
				}
			}
		},
		derivation: ["mashu"],
	},
};

export const translate = {
	wn_hansui: "渭南韩遂",
	wn_hansui_prefix: "渭南",
	wn_jubing: "举兵",
	wn_jubing_info: "每回合限一次，一名角色受到伤害后，你可以弃置攻击范围含有其的群势力角色各一张牌，视为对其使用X张【杀】（X为以此法弃置的牌数）。",
	wn_xiongju: "雄踞",
	wn_xiongju_info: `主公技，与你势力相同的角色视为拥有${get.poptip("mashu")}。`,
};

export const characterTitle = {
	wn_hansui: "征西将军",
};

export const rank = "bp";

export const rarity = "rare";
