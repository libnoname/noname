import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	luji: {
		sex: "male",
		group: "wu",
		hp: 3,
		skills: ["nzry_huaiju", "nzry_yili", "nzry_zhenglun"],
		clans: ["吴郡陆氏"],
	},
};

export const skill = {
	nzry_huaiju_ai: {
		charlotte: true,
		ai: {
			filterDamage: true,
			skillTagFilter(player, tag, arg) {
				if (!player.hasMark("nzry_huaiju")) {
					return false;
				}
				if (
					!game.hasPlayer(function (current) {
						return current.hasSkill("tachibana_effect");
					})
				) {
					return false;
				}
				if (arg && arg.player) {
					if (arg.player.hasSkillTag("jueqing", false, player)) {
						return false;
					}
				}
			},
		},
	},
	nzry_huaiju: {
		onremove: true,
		marktext: "橘",
		intro: {
			name: "怀橘",
			name2: "橘",
			content: "当前有#个“橘”",
		},
		audio: 2,
		trigger: {
			global: "phaseBefore",
			player: "enterGame",
		},
		forced: true,
		filter(event, player) {
			return event.name != "phase" || game.phaseNumber == 0;
		},
		async content(event, trigger, player) {
			player.addMark("nzry_huaiju", 3);
			player.addSkill("nzry_huaiju_ai");
		},
		group: ["tachibana_effect"],
	},
	//没错 这是个橘
	tachibana_effect: {
		audio: "nzry_huaiju",
		sourceSkill: "nzry_huaiju",
		trigger: {
			global: ["damageBegin4", "phaseDrawBegin2"],
		},
		forced: true,
		filter(event, player) {
			return event.player.hasMark("nzry_huaiju") && (event.name == "damage" || !event.numFixed);
		},
		async content(event, trigger, player) {
			player.line(trigger.player, "green");
			if (trigger.name == "damage") {
				trigger.cancel();
				trigger.player.removeMark("nzry_huaiju", 1);
			} else {
				trigger.num++;
			}
		},
	},
	nzry_yili: {
		audio: 2,
		trigger: { player: "phaseUseBegin" },
		async cost(event, trigger, player) {
			const next = player.chooseTarget(get.prompt(event.skill), "移去一个【橘】或失去1点体力，然后令一名其他角色获得一个【橘】", function (card, player, target) {
				return target != player;
			});
			next.ai = function (target) {
				const player = _status.event.player;
				if (player.storage.nzry_huaiju > 2 || player.hp > 2) {
					return get.attitude(player, target);
				}
				return -1;
			};
			event.result = await next.forResult();
		},
		async content(event, trigger, player) {
			const target = event.targets[0];
			let index = 0;
			if (player.hasMark("nzry_huaiju")) {
				({ index } = await player
					.chooseControl()
					.set("choiceList", ["失去1点体力", "移去一个“橘”"])
					.set("ai", function () {
						if (player.hp > 2) {
							return 0;
						}
						return 1;
					})
					.forResult());
			}
			if (index == 1) {
				player.removeMark("nzry_huaiju", 1);
			} else {
				await player.loseHp();
			}
			target.addMark("nzry_huaiju", 1);
			target.addSkill("nzry_huaiju_ai");
		},
		ai: {
			combo: "nzry_huaiju",
		},
	},
	nzry_zhenglun: {
		audio: 2,
		trigger: {
			player: "phaseDrawBefore",
		},
		filter(event, player) {
			return !player.hasMark("nzry_huaiju");
		},
		check(event, player) {
			return player.countCards("h") >= 2 || player.skipList.includes("phaseUse");
		},
		async content(event, trigger, player) {
			trigger.cancel();
			player.addMark("nzry_huaiju", 1);
		},
		ai: {
			combo: "nzry_huaiju",
		},
	},
};

export const translate = {
	luji: "陆绩",
	nzry_huaiju: "怀橘",
	nzry_huaiju_info: "锁定技，游戏开始时，你获得3枚“橘”；当有“橘”的角色受到伤害时，防止此伤害，然后其移去1枚“橘”；有“橘”的角色摸牌阶段多摸一张牌。",
	tachibana_effect: "怀橘",
	nzry_yili: "遗礼",
	nzry_yili_info: "出牌阶段开始时，你可以失去1点体力或移去1枚“橘”，然后令一名其他角色获得1枚“橘”。",
	nzry_zhenglun: "整论",
	nzry_zhenglun_info: "若你没有“橘”，你可以跳过摸牌阶段然后获得1枚“橘”。",
	"#nzry_huaiju1": "袖中怀绿桔，遗母报乳哺。",
	"#nzry_huaiju2": "情深舐犊，怀擢藏橘。",
	"#nzry_yili1": "遗失礼仪，则俱非议。",
	"#nzry_yili2": "行遗礼之举，于不敬王者。",
	"#nzry_zhenglun1": "整论四海未泰，修文德以平。",
	"#nzry_zhenglun2": "今论者不务道德怀取之术，而惟尚武，窃所未安。",
	"#luji:die": "恨不能见，车同轨，书同文……",
};

export const characterTitle = {
	luji: "瑚琏之器",
};

export const characterIntro = {
	luji: "陆绩（公元188年－公元219年），字公纪，吴郡吴县（今苏州）人，汉末庐江太守陆康之子。陆绩成年后，博学多识，通晓天文、历算，星历算数无不涉览。孙权征其为奏曹掾，常以直道见惮。后出为郁林太守，加偏将军。在军中不废著作，曾作《浑天图》，注《易经》，撰写《太玄经注》。",
};

export const rank = "bp";

export const rarity = "rare";
