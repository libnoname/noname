import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	re_machao: {
		sex: "male",
		group: "shu",
		hp: 4,
		skills: ["mashu", "retieji"],
	},
};

export const skill = {
	retieji: {
		audio: 2,
		audioname: ["boss_lvbu3", "tw_dm_quyi"],
		trigger: { player: "useCardToPlayered" },
		check(event, player) {
			return get.attitude(player, event.target) <= 0;
		},
		filter(event, player) {
			return event.card.name == "sha";
		},
		logTarget: "target",
		async content(event, trigger, player) {
			let result;
			result = await player
				.judge(function () {
					return 0;
				})
				.forResult();
			if (!trigger.target.hasSkill("fengyin")) {
				trigger.target.addTempSkill("fengyin");
			}
			const suit = result.suit;
			const target = trigger.target;
			const num = target.countCards("h", "shan");
			result = await target
				.chooseToGive({
					target: player,
					filterCard(card) {
						return get.suit(card) === get.event().suit;
					},
					position: "he",
					prompt: `请交给${get.translation(player)}一张${get.translation(suit)}牌，否则不能使用闪抵消此杀且此杀伤害+1`,
					ai(card) {
						const num = get.event().num;
						if (num == 0) {
							return 0;
						}
						if (card.name == "shan") {
							return num > 1 ? 2 : 0;
						}
						return 8 - get.value(card);
					},
				})
				.set("num", num)
				.set("suit", suit)
				.forResult();
			if (!result.bool) {
				trigger.getParent().directHit.add(trigger.target);
				if (typeof trigger.getParent().baseDamage !== "number") {
					trigger.getParent().baseDamage = 1;
				}
				trigger.getParent().baseDamage++;
			}
		},
		ai: {
			ignoreSkill: true,
			skillTagFilter(player, tag, arg) {
				if (tag == "directHit_ai") {
					return arg?.target && get.attitude(player, arg.target) <= 0;
				}
				if (!arg || arg.isLink || !arg.card || arg.card.name != "sha") {
					return false;
				}
				if (!arg.target || get.attitude(player, arg.target) >= 0) {
					return false;
				}
				if (!arg.skill || !lib.skill[arg.skill] || lib.skill[arg.skill].charlotte || lib.skill[arg.skill].persevereSkill || get.is.locked(arg.skill) || !arg.target.getSkills(true, false).includes(arg.skill)) {
					return false;
				}
			},
			directHit_ai: true,
		},
	},
};

export const translate = {
	re_machao: "界马超",
	re_machao_prefix: "界",
	retieji: "铁骑",
	retieji_info: "当你使用【杀】指定一名角色为目标后，你可以进行一次判定并令该角色的非锁定技失效直到回合结束，除非该角色交给你一张与判定结果花色相同的牌，否则不能使用【闪】抵消此【杀】且此【杀】伤害+1。",
	"#retieji1": "目标敌阵，全军突击！",
	"#retieji2": "敌人阵型已乱，随我杀！",
	"#re_machao:die": "请将我，葬在西凉……",
};

export const characterTitle = {
	re_machao: "骠骑将军",
};

export const rank = "c";

export const rarity = "legend";
