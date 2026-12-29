import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	dc_chenqun: {
		sex: "male",
		group: "wei",
		hp: 3,
		skills: ["repindi", "dcfaen"],
		clans: ["颍川陈氏"],
	},
};

export const skill = {
	//十周年陈群
	repindi: {
		audio: 2,
		enable: "phaseUse",
		filterTarget(card, player, target) {
			return !player.getStorage("repindi_target").includes(target);
		},
		filterCard(card, player) {
			return !player.getStorage("repindi_type").includes(get.type2(card));
		},
		check(card) {
			var num = _status.event.player.getStat("skill").repindi || 0;
			return 6 + num - get.value(card);
		},
		position: "he",
		async content(event, trigger, player) {
			const { target, cards } = event,
				num = player.getStat("skill").repindi;
			player.addTempSkill("repindi_clear", ["phaseUseAfter", "phaseAfter"]);
			player.markAuto("repindi_target", [target]);
			player.markAuto("repindi_type", [get.type2(cards[0], cards[0].original == "h" ? player : false)]);
			player.syncStorage();
			let result;
			if (target.countCards("he") == 0) {
				result = { index: 0 };
			} else {
				result = await player
					.chooseControlList(true, ["令" + get.translation(target) + "摸" + get.cnNumber(num) + "张牌", "令" + get.translation(target) + "弃置" + get.cnNumber(num) + "张牌"], function () {
						return _status.event.choice;
					})
					.set("choice", get.attitude(player, target) > 0 ? 0 : 1)
					.forResult();
			}
			if (result?.index == 0) {
				await target.draw(num);
			} else {
				await target.chooseToDiscard(num, "he", true);
			}
			if (target.isDamaged()) {
				await player.link();
			}
		},
		subSkill: {
			clear: {
				trigger: { player: "phaseAfter" },
				charlotte: true,
				silent: true,
				onremove(player) {
					delete player.storage.repindi_target;
					delete player.storage.repindi_type;
				},
			},
		},
		ai: {
			order: 8,
			threaten: 1.9,
			result: {
				target(player, target) {
					var att = get.attitude(player, target);
					var num = (player.getStat("skill").repindi || 0) + 1;
					if (att <= 0 && target.countCards("he") < num) {
						return 0;
					}
					return get.sgn(att);
				},
			},
		},
	},
	refaen: {
		audio: 2,
		audioname: ["dc_chenqun"],
		trigger: { global: ["turnOverAfter", "linkAfter"] },
		logTarget: "player",
		filter(event, player) {
			if (event.name == "link") {
				return event.player.isLinked();
			}
			return true;
		},
		check(event, player) {
			return get.attitude(player, event.player) > 0;
		},
		async content(event, trigger, player) {
			await trigger.player.draw();
		},
		global: "faen_global",
	},
	dcfaen: {
		audio: "refaen",
		audioname: ["dc_chenqun"],
		trigger: { global: ["turnOverAfter", "linkAfter"] },
		logTarget: "player",
		filter(event, player) {
			if (event.name == "link") {
				return event.player.isLinked();
			}
			return !event.player.isTurnedOver();
		},
		check(event, player) {
			return get.attitude(player, event.player) > 0;
		},
		async content(event, trigger, player) {
			await trigger.player.draw();
		},
		global: "faen_global",
	},
};

export const translate = {
	refaen: "法恩",
	refaen_info: "一名角色翻面或横置后，你可令其摸一张牌。",
	dcfaen: "法恩",
	dcfaen_info: "一名角色翻至正面或横置后，你可令其摸一张牌。",
	dc_chenqun: "界陈群",
	dc_chenqun_prefix: "界",
	repindi: "品第",
	repindi_info: `出牌阶段每名角色限一次。你可以弃置一张本阶段未以此法弃置过的类型的牌并选择一名角色，你选择一项：1.其摸X张牌；2.其弃置X张牌（X为你本回合此技能的发动次数）。然后若其已受伤，你横置或重置。`,
	"#repindi1": "以九品论才，正是栋梁之谋。",
	"#repindi2": "置州郡中正，可为百年之政。",
	"#dc_chenqun:die": "吾身虽亡，然吾志当遗百年……",
	"#refaen_dc_chenqun1": "国法虽严，然不外乎于情。",
	"#refaen_dc_chenqun2": "律令如铁，亦有可商榷之处。",
};

export const characterTitle = {
	dc_chenqun: "万世臣表",
};

export const rank = "bp";

export const rarity = "rare";
