import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	jsrg_tufashujineng: {
		sex: "male",
		group: "qun",
		hp: 4,
		skills: ["jsrgqinrao", "jsrgfuran"],
		names: "秃发|树机能",
	},
};

export const skill = {
	//秃发树机能
	jsrgqinrao: {
		trigger: { global: "phaseUseBegin" },
		filter(event, player) {
			return (
				event.player !== player &&
				player.hasCard(card => {
					return player.canUse(get.autoViewAs({ name: "juedou" }, [card]), event.player, false);
				}, "hes")
			);
		},
		direct: true,
		clearTime: true,
		async content(event, trigger, player) {
			const target = trigger.player;
			const next = player.chooseToUse();
			next.set("openskilldialog", get.prompt2("jsrgqinrao", target));
			next.set("norestore", true);
			next.set("_backupevent", "jsrgqinrao_backup");
			next.set("custom", {
				add: {},
				replace: { window() {} },
			});
			next.backup("jsrgqinrao_backup");
			next.set("targetRequired", true);
			next.set("complexTarget", true);
			next.set("complexSelect", true);
			next.set("filterTarget", function (card, player, target) {
				if (target != _status.event.sourcex && !ui.selected.targets.includes(_status.event.sourcex)) {
					return false;
				}
				return lib.filter.targetEnabled.apply(this, arguments);
			});
			next.set("sourcex", target);
			next.set("addCount", false);
			next.logSkill = "jsrgqinrao";
			await next;
		},
		subSkill: {
			backup: {
				viewAs: {
					name: "juedou",
					storage: { jsrgqinrao: true },
				},
				filterCard(card) {
					return get.itemtype(card) === "card";
				},
				position: "hes",
				check(card) {
					return 5 - get.value(card);
				},
				log: false,
				async precontent(event, trigger, player) {
					player.addTempSkill("jsrgqinrao_effect");
				},
			},
			effect: {
				charlotte: true,
				trigger: { global: "chooseToRespondBegin" },
				filter(event, player) {
					if (event.player === player || event.getParent().name !== "juedou") {
						return false;
					}
					const evt = event.getParent(2);
					return evt?.name === "useCard" && evt.player === player && evt.card.storage?.jsrgqinrao;
				},
				forced: true,
				popup: false,
				async content(event, trigger, player) {
					const target = trigger.player;
					if (target.hasCard(card => get.name(card) === "sha" && trigger.filterCard(card, target, trigger) && lib.filter.cardRespondable(card, target, trigger), "h")) {
						trigger.set("forced", true);
					} else {
						await target.showHandcards();
					}
				},
			},
		},
	},
	jsrgfuran: {
		trigger: { player: "damageEnd" },
		filter(event, player) {
			return event.source?.isIn() && !event.source.inRange(player);
		},
		frequent: true,
		logTarget: "source",
		async content(event, trigger, player) {
			player.addTempSkill("jsrgfuran_recover");
			player.addMark("jsrgfuran_recover", 1, false);
		},
		subSkill: {
			recover: {
				charlotte: true,
				onremove: true,
				trigger: { global: "phaseEnd" },
				forced: true,
				popup: false,
				async content(event, trigger, player) {
					await player.recover(player.countMark(event.name));
					player.removeSkill(event.name);
				},
				intro: { content: "本回合结束时回复#点体力" },
			},
		},
	},
};

export const translate = {
	jsrg_tufashujineng: "兴秃发树机能",
	jsrg_tufashujineng_prefix: "兴",
	jsrgqinrao: "侵扰",
	jsrgqinrao_info: "其他角色的出牌阶段开始时，你可以将一张牌当作【决斗】对其使用。此牌结算过程中，若其手牌中有可打出的【杀】，则其必须打出；否则其展示手牌。",
	jsrgfuran: "复燃",
	jsrgfuran_info: "当你受到有来源造成的伤害后，若你不在其攻击范围内，则你可以于本回合结束时回复1点体力。",
};

export const characterTitle = {
	jsrg_tufashujineng: "朔西扰攘",
};

export const rank = "bp";

export const rarity = "rare";
