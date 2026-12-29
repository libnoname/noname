import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	ol_xuhuang: {
		sex: "male",
		group: "wei",
		hp: 4,
		skills: ["olduanliang", "oljiezi"],
	},
};

export const skill = {
	//徐晃
	olduanliang: {
		audio: 2,
		locked: false,
		enable: "chooseToUse",
		filterCard(card) {
			return get.type2(card) != "trick" && get.color(card) == "black";
		},
		filter(event, player) {
			return player.hasCard(card => get.type2(card) != "trick" && get.color(card) == "black", "hes");
		},
		position: "hes",
		viewAs: { name: "bingliang" },
		prompt: "将一张黑色非锦囊牌当做兵粮寸断使用",
		check(card) {
			return 6 - get.value(card);
		},
		ai: {
			order: 9,
		},
		mod: {
			targetInRange(card, player, target) {
				if (card.name == "bingliang" && !player.getStat("damage")) {
					return true;
				}
			},
		},
	},
	oljiezi: {
		audio: 2,
		trigger: { global: ["phaseDrawSkipped", "phaseDrawCancelled"] },
		direct: true,
		async content(event, trigger, player) {
			let result = await player
				.chooseTarget(get.prompt("oljiezi"), "你可选择一名角色。若该角色：手牌数为全场最少且没有“辎”，则其获得一枚“辎”。否则其摸一张牌。")
				.set("ai", function (target) {
					var att = get.attitude(_status.event.player, target);
					if (!target.hasMark("oljiezi") && target.isMinHandcard()) {
						att *= 2;
					}
					return att;
				})
				.forResult();
			if (result.bool) {
				var target = result.targets[0];
				player.logSkill("oljiezi", target);
				if (!target.hasMark("oljiezi") && target.isMinHandcard()) {
					target.addMark("oljiezi", 1);
				} else {
					target.draw();
				}
			}
		},
		marktext: "辎",
		intro: {
			name2: "辎",
			content: "mark",
			onunmark: true,
		},
		group: "oljiezi_extra",
		subSkill: {
			extra: {
				audio: "oljiezi",
				trigger: { global: "phaseDrawAfter" },
				forced: true,
				filter(event, player) {
					return event.player.hasMark("oljiezi");
				},
				logTarget: "player",
				async content(event, trigger, player) {
					const evt = trigger.getParent("phase", true, true);
					if (evt?.phaseList) {
						evt.phaseList.splice(evt.num + 1, 0, "phaseDraw|oljiezi");
					}
					trigger.player.removeMark("oljiezi", trigger.player.countMark("oljiezi"));
				},
			},
		},
	},
};

export const translate = {
	ol_xuhuang: "界徐晃",
	ol_xuhuang_prefix: "界",
	olduanliang: "断粮",
	olduanliang_info: "你可以将一张黑色非锦囊牌当做【兵粮寸断】使用。若你于当前回合内未造成过伤害，则你使用【兵粮寸断】无距离限制。",
	oljiezi: "截辎",
	oljiezi_info: "①当有角色跳过摸牌阶段后，你可选择一名角色。若该角色：手牌数为全场最少且没有“辎”，则其获得一枚“辎”。否则其摸一张牌。②一名角色的摸牌阶段结束时，若其有“辎”，则你移去其“辎”，然后令其获得一个额外的摸牌阶段。",
	"#olduanliang1": "兵行无常，计行断粮。",
	"#olduanliang2": "焚其粮营，断其粮道。",
	"#oljiezi1": "剪径截辎，馈泽同袍。",
	"#oljiezi2": "截敌粮草，以资袍泽。",
	"#ol_xuhuang:die": "亚夫易老，李广难封……",
};

export const characterTitle = {
	ol_xuhuang: "周亚夫之风",
};

export const rank = "b";

export const rarity = "rare";
