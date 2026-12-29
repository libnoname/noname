import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	ps2068_simayi: {
		sex: "male",
		group: "wei",
		hp: 3,
		skills: ["refankui", "reguicai", "pszhonghu"],
		names: "司马|懿",
	},
};

export const skill = {
	//官盗S司马懿
	pszhonghu: {
		trigger: { global: "dieAfter" },
		global: "pszhonghu_skip",
		filter(event, player) {
			return player !== _status.currentPhase;
		},
		async content(event, trigger, player) {
			const evt = trigger.getParent("phaseUse");
			if (evt && evt.name === "phaseUse") {
				evt.skipped = true;
			}
			const evtx = trigger.getParent("phase");
			if (evtx) {
				game.log(evtx.player, "结束了回合");
				evtx.num = evtx.phaseList.length;
				evtx.goto(11);
			}
			_status._pszhonghu = player;
		},
		subSkill: {
			skip: {
				trigger: { player: "phaseBeforeStart" },
				forced: true,
				priority: Infinity,
				popup: false,
				firstDo: true,
				filter(event, player) {
					if ((_status._pszhonghu && !_status._pszhonghu.isIn()) || event.player === _status._pszhonghu) {
						delete _status._pszhonghu;
					}
					return _status._pszhonghu && event.player !== _status._pszhonghu;
				},
				async content(event, trigger, player) {
					trigger.cancel(null, null, "notrigger");
				},
			},
		},
	},
};

export const translate = {
	ps2068_simayi: "★司马懿",
	ps2068_simayi_prefix: "★",
	pszhonghu: "冢虎",
	pszhonghu_info: "当一名角色于你的回合外死亡后，你可以结束此回合，然后令所有角色于其回合开始前跳过此回合直到你的回合开始前。",
};

export const characterTitle = {
	ps2068_simayi: "谋定天下",
};

export const rank = "c";

export const rarity = "junk";
