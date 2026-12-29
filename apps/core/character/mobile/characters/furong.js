import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	furong: {
		sex: "male",
		group: "shu",
		hp: 4,
		skills: ["xuewei", "liechi"],
	},
};

export const skill = {
	xuewei: {
		audio: 2,
		trigger: { player: "phaseZhunbeiBegin" },
		direct: true,
		async content(event, trigger, player) {
			const result = await player
				.chooseTarget(get.prompt2("xuewei"), lib.filter.notMe)
				.set("ai", function (target) {
					var player = _status.event.player;
					if (player == get.zhu(player) && player.hp <= 2) {
						return 0;
					}
					return get.attitude(player, target) - 4;
				})
				.set("animate", false)
				.forResult();
			if (result.bool) {
				const target = result.targets[0];
				player.logSkill("xuewei");
				player.addTempSkill("xuewei2", { player: "phaseBegin" });
				player.storage.xuewei2 = target;
			}
		},
		ai: {
			threaten: 1.05,
		},
	},
	xuewei2: {
		audio: "xuewei",
		forced: true,
		onremove: true,
		trigger: { global: "damageBegin4" },
		charlotte: true,
		sourceSkill: "xuewei",
		filter(event, player) {
			return event.player == player.storage.xuewei2;
		},
		logTarget: "player",
		async content(event, trigger, player) {
			player.removeSkill("xuewei2");
			trigger.cancel();
			player.damage(trigger.num, trigger.source || "nosource");
			if (trigger.source && trigger.source.isIn()) {
				trigger.source.damage(trigger.num, trigger.nature, player);
			}
		},
	},
	liechi: {
		trigger: { player: "dying" },
		forced: true,
		filter(event, player) {
			return event.getParent().name == "damage" && event.source && event.source.countCards("he");
		},
		audio: 2,
		async content(event, trigger, player) {
			trigger.source.chooseToDiscard("he", true);
		},
	},
};

export const translate = {
	furong: "手杀傅肜",
	furong_prefix: "手杀",
	xuewei: "血卫",
	xuewei_info: "准备阶段，你可以选择一名其他角色（仅自己可见）。若如此做，直到你的下回合开始前，当其第一次受到伤害时，你防止此伤害，改为由你受到等量的伤害并对伤害来源造成等量同属性的伤害。",
	liechi: "烈斥",
	liechi_info: "锁定技，当你进入濒死状态时，伤害来源弃置一张牌。",
	"#xuewei1": "吾主之尊，岂容尔等贼寇近前？",
	"#xuewei2": "血佑忠魂，身卫英主。",
	"#liechi1": "吾受汉帝恩，岂容吴贼辱？",
	"#liechi2": "汉将有死无降，怎会如吴狗一般？",
	"#furong:die": "吾主既然得返，此番已是功成……",
};

export const characterTitle = {
	furong: "危汉烈义",
};

export const characterIntro = {
	furong: "傅肜（？－222年），义阳（今湖北枣阳）人，三国时蜀汉将领。刘备攻伐吴国时，傅肜为别督。后刘备被陆逊击败，傅肜率部断后，奋战至死。死前怒斥道：“吴狗！何有汉将军降者！”",
};

export const rank = "bp";

export const rarity = "epic";
