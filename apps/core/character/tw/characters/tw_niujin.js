import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	tw_niujin: {
		sex: "male",
		group: "wei",
		hp: 4,
		skills: ["twcuorui", "twliewei"],
		dieAudios: ["niujin"],
	},
};

export const skill = {
	//牛金
	twcuorui: {
		audio: "cuorui",
		limited: true,
		skillAnimation: true,
		animationColor: "thunder",
		trigger: { player: "phaseZhunbeiBegin" },
		filter(event, player) {
			return game.hasPlayer(current => current.countCards("h") > player.countCards("h"));
		},
		check(event, player) {
			let num = 0;
			for (const target of game.players) {
				if (target !== player && target.countCards("h") > num) {
					num = target.countCards("h");
				}
			}
			num = Math.min(num, 5 + player.countCards("h"));
			return num - player.countCards("h") >= 2;
		},
		prompt(event, player) {
			let num = 0;
			for (const target of game.players) {
				if (target !== player && target.countCards("h") > num) {
					num = target.countCards("h");
				}
			}
			num = Math.min(num, 5 + player.countCards("h"));
			return `${get.prompt("twcuorui")}（可摸${get.cnNumber(num - player.countCards("h"))}张牌）`;
		},
		async content(event, trigger, player) {
			player.awakenSkill(event.name);
			let num = 0;
			for (const target of game.players) {
				if (target !== player && target.countCards("h") > num) {
					num = target.countCards("h");
				}
			}
			num = Math.min(num, 5 + player.countCards("h"));
			await player.drawTo(num);
			if (!player.isDisabledJudge()) {
				player.disableJudge();
				return;
			}
			const result = await player
				.chooseTarget({
					prompt: "挫锐：是否对一名其他角色造成1点伤害？",
					filterTarget: lib.filter.notMe,
					ai: target => get.damageEffect(target, player, player),
				})
				.forResult();
			if (result.bool) {
				player.line(result.targets[0]);
				result.targets[0].damage();
			}
		},
	},
	twliewei: {
		audio: "liewei",
		trigger: { source: "dieAfter" },
		forced: true,
		async content(event, trigger, player) {
			let index = 0;
			if (player.hasSkill("twcuorui", null, null, false) && player.awakenedSkills.includes("twcuorui")) {
				const result = await player
					.chooseControl({
						prompt: "裂围：请选择一项",
						choiceList: ["摸两张牌", "重置〖挫锐〗"],
						ai: () => 1,
					})
					.forResult();
				index = result.index;
			}
			if (index === 0) {
				player.draw(2);
			} else {
				player.restoreSkill("twcuorui");
			}
		},
	},
};

export const translate = {
	tw_niujin: "TW牛金",
	tw_niujin_prefix: "TW",
	twcuorui: "挫锐",
	twcuorui_info: "限定技，准备阶段，你可以将手牌摸至X张（X为场上角色手牌数最多的角色的手牌数，且至多摸五张）。然后若你的判定区：未废除，你废除判定区；已废除，你可以对一名其他角色造成1点伤害。",
	twliewei: "裂围",
	twliewei_info: `锁定技，当你杀死一名角色后，你选择一项：1.摸两张牌；2.若你拥有${get.poptip("twcuorui")}且${get.poptip("twcuorui")}已发动过，重置${get.poptip("twcuorui")}。`,
};

export const characterTitle = {
	tw_niujin: "独进的兵胆",
};

export const rank = "ap";

export const rarity = "legend";
