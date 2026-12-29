import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	hm_bocai: {
		sex: "male",
		group: "qun",
		hp: 5,
		skills: ["hm_kunjun", "hm_yingzhan", "hm_cuiji"],
	},
};

export const skill = {
	//波才
	hm_kunjun: {
		trigger: { global: "useCard" },
		filter(event, player) {
			if (get.type(event.card) !== "trick" && (get.type(event.card) !== "basic" || ["shan", "tao", "jiu", "du"].includes(event.card.name))) {
				return false;
			}
			if (event.player === player) {
				return game.hasPlayer(current => player.countCards("h") > current.countCards("h"));
			}
			return event.player.countCards("h") > player.countCards("h");
		},
		forced: true,
		async content(event, trigger, player) {
			if (trigger.player === player) {
				trigger.directHit.addArray(game.filterPlayer(current => player.countCards("h") > current.countCards("h")));
			} else {
				trigger.directHit.add(player);
			}
		},
		ai: {
			halfneg: true,
		},
		group: "hm_kunjun_advent",
		subSkill: {
			advent: {
				trigger: { global: "gameDrawBegin" },
				forced: true,
				async content(event, trigger, player) {
					const me = player;
					const numx = trigger.num;
					trigger.num = player => (typeof numx === "function" ? numx(player) : numx) + (player === me ? 4 : 0);
				},
			},
		},
	},
	hm_yingzhan: {
		trigger: {
			player: "damageBegin3",
			source: "damageBegin1",
		},
		forced: true,
		filter(event, player) {
			return event.hasNature();
		},
		async content(event, trigger, player) {
			trigger.num++;
		},
	},
	hm_cuiji: {
		trigger: {
			global: "phaseUseBegin",
		},
		filter(event, player) {
			if (event.player === player) {
				return false;
			}
			const card = new lib.element.VCard({ name: "sha", nature: "thunder" });
			return player.countCards("h") > event.player.countCards("h") && lib.filter.targetEnabled(card, player, event.player);
		},
		direct: true,
		async content(event, trigger, player) {
			const next = player.chooseToUse();
			next.set("targets", [trigger.player]);
			next.set("openskilldialog", get.prompt2("hm_cuiji"));
			next.set("norestore", true);
			next.set("_backupevent", "hm_cuiji_backup");
			next.set("custom", {
				add: {},
				replace: { window() {} },
			});
			next.backup("hm_cuiji_backup");
			await next;
		},
		group: "hm_cuiji_draw",
		subSkill: {
			backup: {
				filterCard(card) {
					return get.itemtype(card) === "card";
				},
				selectCard: [1, Infinity],
				position: "hs",
				viewAs: {
					name: "sha",
					nature: "thunder",
				},
				filterTarget(card, player, target) {
					return _status.event.targets && _status.event.targets.includes(target) && lib.filter.targetEnabled.apply(this, arguments);
				},
				allowChooseAll: true,
				prompt: "将任意张手牌当一张雷【杀】使用",
				check(card) {
					return 7 - get.value(card);
				},
			},
			draw: {
				trigger: {
					player: "useCardAfter",
				},
				silent: true,
				charlotte: true,
				filter(event, player) {
					return event.skill === "hm_cuiji_backup" && player.getHistory("sourceDamage", card => card.card === event.card).length > 0;
				},
				async content(event, trigger, player) {
					player.draw(trigger.cards?.length);
				},
			},
		},
	},
};

export const translate = {
	hm_bocai: "波才",
	hm_kunjun: "困军",
	hm_kunjun_info: "锁定技，你的初始手牌数+4，手牌数小于你的角色不能响应你使用的牌；你不能响应手牌数大于你的角色使用的牌。",
	hm_yingzhan: "营战",
	hm_yingzhan_info: "锁定技，你造成和受到的属性伤害+1。",
	hm_cuiji: "摧击",
	hm_cuiji_info: "其他角色的出牌阶段开始时，若你手牌数大于其，你可以将任意张手牌当一张雷【杀】对其使用，若你以此法造成了伤害，你摸等量的牌。",
};

export const characterTitle = {
	hm_bocai: "黄巾执首",
};

export const characterIntro = {
	hm_bocai: "波才，东汉末年黄巾军将领，统领东方黄巾军部队。曾在黄巾起义初期击败朱隽，取得一定战果，但在长社之战为皇甫嵩击败。",
};

export const rank = "am";

export const rarity = "epic";
