import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	clan_xunshuang: {
		sex: "male",
		group: "qun",
		hp: 3,
		skills: ["clanyangji", "clandandao", "clanqingli", "clandaojie"],
		clans: ["颍川荀氏"],
	},
};

export const skill = {
	//族荀爽
	clanyangji: {
		audio: 2,
		trigger: {
			player: "phaseZhunbeiBegin",
			global: "phaseAnyEnd",
		},
		filter(event, player, name) {
			if (name == "phaseZhunbeiBegin") {
				return true;
			}
			return game.hasGlobalHistory("everything", evt => {
				if (["changeHp", "gainMaxHp", "loseMaxHp"].includes(evt.name)) {
					if (evt.player != player || evt.getParent(event.name) !== event) {
						return false;
					}
					if (evt.name == "changeHp") {
						return evt.changedHp !== 0;
					}
					return true;
				}
				return false;
			});
		},
		direct: true,
		clearTime: true,
		async content(event, trigger, player) {
			const next = player.chooseToUse(get.prompt2(event.name)).set("logSkill", event.name);
			const result = await next.forResult();
			if (!result?.bool) {
				return;
			}
			const target = _status.currentPhase;
			if (!player.hasHistory("sourceDamage", evt => evt.getParent(next.name) == next) && target?.canAddJudge("lebu")) {
				await player
					.chooseToUse()
					.set("openskilldialog", `佯疾：是否将一张黑桃牌当作【乐不思蜀】对${get.translation(target)}使用？`)
					.set("norestore", true)
					.set("_backupevent", `${event.name}_backup`)
					.set("custom", {
						add: {},
						replace: { window() {} },
					})
					.backup(`${event.name}_backup`)
					.set("targetRequired", true)
					.set("complexTarget", true)
					.set("complexSelect", true)
					.set("addCount", false)
					.set("targetx", target);
			}
		},
		subSkill: {
			backup: {
				filterCard(card, player) {
					if (get.itemtype(card) !== "card") {
						return;
					}
					return get.suit(card, player) == "spade";
				},
				filterTarget(card, player, target) {
					return lib.filter.judge(card, player, target) && target === get.event().targetx;
				},
				filterOk() {
					return ui.selected.targets.length === 1;
				},
				selectTarget: -1,
				viewAs: {
					name: "lebu",
				},
				selectCard: 1,
				position: "hes",
				ai1(card) {
					return 7 - get.value(card);
				},
				ai2(target) {
					if (target == get.player() && get.player().hasSkill("clandandao")) {
						return true;
					}
					return get.effect_use.apply(this, arguments);
				},
				log: false,
			},
		},
	},
	clandandao: {
		audio: 2,
		trigger: { global: "judgeAfter" },
		forced: true,
		filter(event, player) {
			return game.getAllGlobalHistory("everything", evt => evt.name == "judge" && evt.player == event.player).indexOf(event) == 0;
		},
		async content(event, trigger, player) {
			await player.gainMaxHp();
		},
		/*subSkill: {
			add: {
				charlotte: true,
				onremove: true,
				mark: true,
				markimage: "image/card/handcard.png",
				intro: {
					content: "手牌上限+#",
				},
				mod: { maxHandcard: (player, num) => num + player.countMark("clandandao_add") },
			},
		},*/
	},
	clanqingli: {
		audio: 2,
		trigger: { global: "phaseEnd" },
		forced: true,
		filter(event, player) {
			return player.countCards("h") < Math.min(5, player.maxHp);
		},
		async content(event, trigger, player) {
			await player.drawTo(Math.min(player.maxHp, 5));
		},
	},
};

export const translate = {
	clan_xunshuang: "族荀爽",
	clan_xunshuang_prefix: "族",
	clanyangji: "佯疾",
	clanyangji_info: "准备阶段，或你已损失体力值变化过的阶段结束时，你可以使用一张牌。若此牌未造成伤害，你可以将一张黑桃牌当作【乐不思蜀】对当前回合角色使用。",
	clandandao: "耽道",
	clandandao_info: "锁定技，每名角色首次判定后，你的体力上限+1。",
	clanqingli: "清励",
	clanqingli_info: "锁定技，每回合结束时，你将手牌摸至体力上限（至多摸至5)。",
};

export const rank = "am";

export const rarity = "rare";
