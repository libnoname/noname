import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	fanjiangzhangda: {
		sex: "male",
		group: "wu",
		hp: 4,
		skills: ["yuanchou", "juesheng"],
		names: "范|疆-张|达",
	},
};

export const skill = {
	//范强张达
	yuanchou: {
		audio: 2,
		trigger: {
			player: "useCardToPlayered",
			target: "useCardToTargeted",
		},
		filter(event) {
			return event.card.name == "sha" && get.color(event.card) == "black";
		},
		forced: true,
		logTarget: "target",
		async content(event, trigger, player) {
			trigger.target.addTempSkill("qinggang2");
			trigger.target.storage.qinggang2.add(trigger.card);
		},
		ai: {
			unequip_ai: true,
			skillTagFilter(player, tag, arg) {
				if (arg && arg.name == "sha" && get.color(arg.card) == "black") {
					return true;
				}
				return false;
			},
		},
		global: "yuanchou_ai",
		subSkill: {
			ai: {
				unequip_ai: true,
				skillTagFilter(player, tag, arg) {
					if (arg && arg.name == "sha" && get.color(arg.card) == "black" && arg.target && arg.target.hasSkill("yuanchou")) {
						return true;
					}
					return false;
				},
			},
		},
	},
	juesheng: {
		audio: 2,
		enable: "phaseUse",
		limited: true,
		skillAnimation: true,
		animationColor: "orange",
		viewAs: { name: "juedou", isCard: true },
		filterCard: () => false,
		selectCard: -1,
		targetprompt2: target => {
			const player = get.player(),
				card = get.card(),
				event = get.event();
			const num = Math.max(target.getAllHistory("useCard", evt => evt.card.name == "sha").length, 1);
			if (card && card.name == "juedou" && target != player && event.skill == "juesheng") {
				return `决生 ${num}`;
			}
		},
		onChooseToUse(event) {
			event.targetprompt2.add(lib.skill.juesheng.targetprompt2);
		},
		async precontent(event, trigger, player) {
			player.awakenSkill("juesheng");
			player.addTempSkill("juesheng_counter");
		},
		ai: {
			result: {
				player(player, target) {
					let num = Math.max(target.getAllHistory("useCard", evt => evt.card.name == "sha").length, 1);
					if (num < target.hp) {
						return 0;
					}
					return num * lib.card.juedou.ai.result.player.apply(this, arguments);
				},
				target(player, target) {
					let num = Math.max(target.getAllHistory("useCard", evt => evt.card.name == "sha").length, 1);
					if (num < target.hp) {
						return 0;
					}
					let res = num * lib.card.juedou.ai.result.target.apply(this, arguments);
					if (res >= 0) {
						return 0;
					}
					return res;
				},
			},
		},
		subSkill: {
			counter: {
				trigger: { global: "damageBegin1" },
				forced: true,
				popup: false,
				charlotte: true,
				filter(event, player) {
					var evt = event.getParent();
					return evt.skill == "juesheng" && evt.player == player;
				},
				async content(event, trigger, player) {
					const target = trigger.getParent().target;
					trigger.num = Math.max(target.getAllHistory("useCard", evt => evt.card.name === "sha").length, 1);
					target.addTempSkills("juesheng", { player: "phaseAfter" });
				},
			},
		},
	},
};

export const translate = {
	fanjiangzhangda_ab: "范疆张达",
	fanjiangzhangda: "范强张达",
	yuanchou: "怨仇",
	yuanchou_info: "锁定技，当你使用黑色【杀】指定目标角色后或成为黑色【杀】的目标角色后，你令目标角色的防具技能无效直到此【杀】被抵消或造成伤害。",
	juesheng: "决生",
	juesheng_info: "限定技，出牌阶段，你可视为使用一张【决斗】。当此【决斗】造成伤害时，你将伤害值改为X（X为目标角色本局游戏内使用过【杀】的数量，至少为1）且令目标角色获得此技能直到其下回合结束。",
	"#yuanchou1": "鞭挞之仇，不共戴天！",
	"#yuanchou2": "三将军怎可如此对待我二人！",
	"#juesheng1": "向死而生，索性拼个鱼死网破！",
	"#juesheng2": "张翼德，我二人报仇来了！",
	"#fanjiangzhangda:die": "吴侯救我！",
};

export const characterTitle = {
	fanjiangzhangda: "你死我亡",
};

export const characterIntro = {
	fanjiangzhangda: "范强，在明朝小说《三国演义》里叫做范疆。二人均为张飞手下部将。蜀汉章武元年，刘备伐吴，张飞率军从阆中前往江州，出发前，范强和张达杀死张飞，带着张飞的首级投奔了东吴。",
};

export const rank = "bm";

export const rarity = "junk";
