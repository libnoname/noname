import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	shen_zhenji: {
		sex: "female",
		group: "shen",
		hp: 3,
		skills: ["shenfu", "qixian"],
		groupInGuozhan: "wei",
	},
};

export const skill = {
	shenfu: {
		audio: 2,
		trigger: { player: "phaseEnd" },
		direct: true,
		async content(event, trigger, player) {
			let logged = false;
			const chosen = new Set(),
				odd = player.countCards("h") % 2 === 1;
			event.chosen = chosen;
			while (true) {
				if (odd) {
					const result = await player
						.chooseTarget(get.prompt("shenfu"), "对一名其他角色造成1点雷属性伤害", (card, player, target) => {
							return target !== player && !get.event().getParent().chosen.has(target);
						})
						.set("ai", target => {
							const player = get.player();
							return get.damageEffect(target, player, player, "thunder") * (target.hp == 1 ? 2 : 1);
						})
						.forResult();
					if (!result?.bool || !result.targets?.length) {
						return;
					}
					const target = result.targets[0];
					if (!logged) {
						logged = true;
						player.logSkill("shenfu", target, "thunder");
					} else {
						player.line(target, "thunder");
					}
					chosen.add(target);
					await target.damage("thunder");
					if (!target.getHistory("damage", evt => evt.getParent("shenfu") === event && evt._dyinged).length) {
						return;
					}
				} else {
					let result = await player
						.chooseTarget(get.prompt("shenfu"), "令一名角色摸一张牌或弃置其一张手牌", (card, player, target) => {
							return !get.event().getParent().chosen.has(target);
						})
						.set("ai", target => {
							const att = get.attitude(_status.event.player, target);
							const delta = target.hp - target.countCards("h");
							if (Math.abs(delta) == 1 && get.sgn(delta) == get.sgn(att)) {
								return 3 * Math.abs(att);
							}
							if (att > 0 || target.countCards("h") > 0) {
								return Math.abs(att);
							}
							return 0;
						})
						.forResult();
					if (!result?.bool || !result.targets?.length) {
						return;
					}
					const target = result.targets[0];
					if (!logged) {
						logged = true;
						player.logSkill("shenfu", target);
					} else {
						player.line(target, "green");
					}
					chosen.add(target);
					if (target.countCards("h") === 0) {
						result = { index: 0 };
					} else {
						result = await player
							.chooseControl("摸一张牌", "弃置一张手牌")
							.set("prompt", "选择一项令" + get.translation(target) + "执行…")
							.set("goon", get.attitude(player, target) > 0 ? 0 : 1)
							.set("ai", () => _status.event.goon)
							.forResult();
					}
					if (typeof result?.index == "number") {
						if (result.index == 0) {
							await target.draw();
						} else {
							await target.chooseToDiscard("h", true);
						}
						if (target.hp !== target.countCards("h")) {
							return;
						}
					}
				}
			}
		},
		ai: { expose: 0.25 },
	},
	qixian: {
		mod: {
			maxHandcardBase(player, num) {
				return 7;
			},
		},
	},
};

export const translate = {
	shen_zhenji: "神甄宓",
	shen_zhenji_prefix: "神",
	shenfu: "神赋",
	shenfu_info: "回合结束时，若你的手牌数为：奇数，你可对一名其他角色造成1点雷属性伤害。若其因此进入过濒死状态，你可重复此流程（不能选择本次已选择过的角色）。偶数，你可选择一名角色，你令其摸一张牌或弃置一张手牌。若其手牌数等于体力值，你可重复此流程（不能选择本次已选择过的角色）。",
	qixian: "七弦",
	qixian_info: "锁定技，你的手牌上限视为7。",
	"#shenfu1": "河洛之神，诗赋可抒。",
	"#shenfu2": "云神鱼游，罗扇掩面。",
	"#shen_zhenji:die": "众口铄金，难证吾清……",
};

export const characterTitle = {
	shen_zhenji: "洛水凌波",
};

export const rank = "bp";

export const rarity = "rare";
