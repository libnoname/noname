import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	hm_guigu: {
		sex: "male",
		group: "qun",
		hp: 5,
		skills: ["hm_tuntian", "hm_qianjun"],
	},
};

export const skill = {
	//珪固
	hm_tuntian: {
		trigger: { player: "phaseZhunbeiBegin" },
		forced: true,
		async content(event, trigger, player) {
			player.addTempSkill("hm_tuntian_temp", { player: "hm_qianjunAfter" });
			player.addMark("hm_tuntian_temp", 1, false);
		},
		subSkill: {
			temp: {
				charlotte: true,
				mod: {
					maxHandcard(player, num) {
						return num + player.countMark("hm_tuntian_temp");
					},
				},
				trigger: {
					player: ["phaseDrawBegin2", "damageBegin3"],
				},
				forced: true,
				filter(event, player) {
					if (event.name === "phaseDraw") {
						return !event.numFixed;
					}
					return game.getGlobalHistory("everything", evt => evt.name === "damage" && evt.player === player).indexOf(event) === 0;
				},
				async content(event, trigger, player) {
					trigger.num += player.countMark(event.name);
				},
				onremove: true,
				mark: true,
				intro: { content: "本局游戏的摸牌阶段摸牌数、手牌上限、本回合首次受到的伤害+#" },
			},
		},
	},
	hm_qianjun: {
		limited: true,
		enable: "phaseUse",
		seatRelated: "changeSeat",
		skillAnimation: true,
		animationColor: "orange",
		derivation: "olluanji",
		filter(event, player) {
			return player.countCards("e");
		},
		filterTarget: lib.filter.notMe,
		async content(event, trigger, player) {
			const target = event.targets[0];
			player.awakenSkill(event.name);
			await target.gain(player.getCards("e"), "gain2").set("giver", player);
			game.broadcastAll(
				(target1, target2) => {
					game.swapSeat(target1, target2);
				},
				player,
				target
			);
			await player.recover();
			await player.addSkills("olluanji");
		},
		ai: {
			order: 13,
			result: {
				player: 1,
				target: 2,
			},
			threaten: 1.5,
		},
	},
};

export const translate = {
	hm_guigu: "眭固",
	hm_tuntian: "屯犬",
	hm_tuntian_info: `锁定技，准备阶段，你令你本局游戏的摸牌阶段摸牌数、手牌上限、每回合首次受到的伤害+1。当你发动${get.poptip("hm_qianjun")}后，重置此技能。`,
	hm_qianjun: "迁军",
	hm_qianjun_info: `限定技，出牌阶段，你可以交给一名其他角色装备区内的所有牌并与其交换座次，然后你回复1点体力并获得${get.poptip("olluanji")}。`,
};

export const characterTitle = {
	hm_guigu: "兔入犬城",
};

export const characterIntro = {
	hm_guigu: "眭固（？－199年），一作畦固，字白兔(一说本名白兔，又一说本名兔)，东汉末年人物。原为黑山贼，与于毒、白绕齐名，攻打东郡，反为曹操所败，后成为张杨部下。建安三年（198年），曹操攻击吕布时张杨欲迎救，张杨部下杨丑杀张杨响应曹操。眭固又杀死杨丑，带领张杨部下屯军射犬（河南省武陟县西北），欲投奔袁绍。曹操亲征河内，派遣史涣、曹仁、乐进、于禁、徐晃等人渡河攻击眭固。眭固自领亲兵出奔袁绍，于犬城遭史涣等人截击被斩。",
};

export const rank = "c";

export const rarity = "junk";
