import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	ol_yuanshao: {
		sex: "male",
		group: "qun",
		hp: 4,
		skills: ["olluanji", "olxueyi"],
		isZhugong: true,
	},
};

export const skill = {
	olluanji: {
		inherit: "luanji",
		audioname2: { shen_caopi: "olluanji_shen_caopi" },
		audio: 2,
		line: false,
		group: "olluanji_remove",
		check(card) {
			return 7 - get.value(card);
		},
	},
	olluanji_remove: {
		trigger: { player: "useCard2" },
		direct: true,
		sourceSkill: "olluanji",
		filter(event, player) {
			return event.card.name == "wanjian" && event.targets.length > 0;
		},
		line: false,
		async content(event, trigger, player) {
			// step 0
			const result = await player
				.chooseTarget(get.prompt("olluanji"), "为" + get.translation(trigger.card) + "减少一个目标", function (card, player, target) {
					return _status.event.targets.includes(target);
				})
				.set("targets", trigger.targets)
				.set("ai", function (target) {
					var player = _status.event.player;
					return -get.effect(target, _status.event.getTrigger().card, player, player);
				})
				.forResult();
			// step 1
			if (result.bool) {
				player.logSkill("olluanji", result.targets);
				trigger.targets.remove(result.targets[0]);
			}
		},
	},
	olxueyi: {
		audio: 2,
		trigger: { global: "phaseBefore", player: "enterGame" },
		forced: true,
		zhuSkill: true,
		filter(event, player) {
			return (event.name != "phase" || game.phaseNumber == 0) && player.hasZhuSkill("olxueyi");
		},
		async content(event, trigger, player) {
			const num = game.countPlayer(current => current.group == "qun");
			if (num) {
				player.addMark("olxueyi", num * 2);
			}
		},
		marktext: "裔",
		intro: {
			name2: "裔",
			content: "mark",
		},
		mod: {
			maxHandcard(player, num) {
				if (player.hasZhuSkill("olxueyi")) {
					return num + player.countMark("olxueyi");
				}
			},
		},
		group: "olxueyi_draw",
		subSkill: {
			draw: {
				audio: "olxueyi",
				trigger: { player: "phaseUseBegin" },
				prompt2: "弃置一枚「裔」标记，然后摸一张牌",
				check(event, player) {
					return player.getUseValue("wanjian") > 0 || !player.needsToDiscard();
				},
				filter(event, player) {
					return player.hasZhuSkill("olxueyi") && player.hasMark("olxueyi");
				},
				async content(event, trigger, player) {
					player.removeMark("olxueyi", 1);
					await player.draw();
				},
			},
		},
	},
};

export const translate = {
	ol_yuanshao: "界袁绍",
	ol_yuanshao_prefix: "界",
	olluanji: "乱击",
	olluanji_info: "你可以将两张花色相同的手牌当做【万箭齐发】使用。当你使用【万箭齐发】选择目标后，你可以为此牌减少一个目标。",
	olluanji_remove: "乱击",
	olxueyi: "血裔",
	olxueyi_info: "主公技，锁定技。①游戏开始时，你获得2X个“裔”标记（X为场上群势力角色的数目）。②出牌阶段开始时，你可以移去一个“裔”标记，然后摸一张牌。③你的手牌上限+Y（Y为“裔”标记数）。",
	olxueyi_draw: "血裔",
	"#olluanji1": "我的箭支，准备颇多！",
	"#olluanji2": "谁都挡不住，我的箭阵！",
	"#olxueyi1": "高贵名门，族裔盛名。",
	"#olxueyi2": "贵裔之脉，后起之秀！",
	"#ol_yuanshao:die": "孟德此计，防不胜防……",
};

export const characterTitle = {
	ol_yuanshao: "义军盟主",
};

export const rank = "ap";

export const rarity = "legend";
