import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	hm_dengmao: {
		sex: "male",
		group: "qun",
		hp: 5,
		skills: ["hm_paoxi", "hm_houying"],
	},
};

export const skill = {
	//邓茂
	hm_houying: {
		enable: "phaseUse",
		filterCard: card => get.color(card) === "black",
		filter(event, player) {
			return player.countCards("he", { color: "black" }) > 1 && player.hasUseTarget("sha");
		},
		selectCard: 2,
		position: "he",
		check(card) {
			return 6 - get.value(card);
		},
		async content(event, trigger, player) {
			await player.chooseUseTarget("sha", true, false);
		},
		group: "hm_houying_draw",
		subSkill: {
			draw: {
				trigger: {
					source: "damageSource",
				},
				filter(event, player) {
					return event.getParent(5).skill === "hm_houying";
				},
				silent: true,
				charlotte: true,
				async content(event, trigger, player) {
					await player.draw();
				},
			},
		},
		ai: {
			order: 9,
			result: {
				player(player) {
					if (player.getUseValue({ name: "sha" }) < 0) {
						return 0;
					}
					return 1;
				},
			},
		},
	},
	hm_paoxi: {
		usable: 1,
		trigger: {
			player: "useCardToPlayered",
			target: "useCardToPlayered",
		},
		forced: true,
		filter(event, player) {
			const history = game.getGlobalHistory("useCard").filter(evt => evt.targets?.length);
			const index = history.indexOf(event.getParent()) - 1;
			if (index < 0) {
				return false;
			}
			const evt = history[index];
			if (!evt || !evt.targets || !evt.targets.length) {
				return false;
			}
			if (evt.targets.includes(event.target)) {
				return true;
			}
			return false;
		},
		async content(event, trigger, player) {
			player.addTempSkill(["hm_paoxi_buff", "hm_paoxi_debuff"]);
		},
		subSkill: {
			buff: {
				charlotte: true,
				forced: true,
				trigger: {
					source: "damageBegin1",
				},
				async content(event, trigger, player) {
					trigger.num++;
					player.removeSkill("hm_paoxi_buff");
				},
			},
			debuff: {
				charlotte: true,
				forced: true,
				trigger: {
					player: "damageBegin3",
				},
				async content(event, trigger, player) {
					trigger.num++;
					player.removeSkill("hm_paoxi_debuff");
				},
			},
		},
	},
};

export const translate = {
	hm_dengmao: "邓茂",
	hm_paoxi: "咆袭",
	hm_paoxi_info: "锁定技，每回合限一次，当你连续成为牌/使用牌指定目标后，你本回合下次受到/造成的伤害+1。",
	hm_houying: "后应",
	hm_houying_info: "出牌阶段，你可以弃置两张黑色牌并视为使用一张无次数限制的【杀】，若你造成了伤害，你摸一张牌。",
};

export const characterTitle = {
	hm_dengmao: "逆势而行",
};

export const characterIntro = {
	hm_dengmao: "邓茂是小说《三国演义》中的人物，黄巾军将领，为程远志副将，随之引兵五万进犯涿郡。幽州刺史刘焉令校尉邹靖引刘备、关羽、张飞三人，统兵五百，前去破敌。在大兴山下，两军交战，邓茂被张飞一回合刺于马下。",
};

export const rank = "c";

export const rarity = "junk";
