import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	xk_cuilian: {
		sex: "male",
		group: "qun",
		hp: 3,
		skills: ["xktanlu", "xkjubian"],
	},
};

export const skill = {
	//崔廉
	xktanlu: {
		trigger: {
			global: "phaseBegin",
		},
		logTarget: "player",
		filter(event, player) {
			return event.player !== player;
		},
		check(event, player) {
			return get.attitude(player, event.player) < 0;
		},
		async content(event, trigger, player) {
			const target = trigger.player;
			const num = Math.abs(target.hp - player.hp);
			let result;
			if (num === 0 || num > target.countCards("h")) {
				result = {
					index: 1,
				};
			} else {
				result = await target
					.chooseControl("交给牌", "造成伤害")
					.set("prompt", "贪赂：请选择一项")
					.set("choiceList", [`交给${get.translation(player)}${get.cnNumber(num)}张手牌`, `令${get.translation(player)}对你造成1点伤害，然后弃置其一张手牌`])
					.set("target", player)
					.set("ai", () => {
						const { player, target } = get.event();
						const eff1 = get.effect(player, { name: "shunshou_copy2" }, target, player);
						const eff2 = get.damageEffect(player, target, player) + get.effect(target, { name: "guohe_copy2" }, player, player);
						if (eff1 >= eff2) {
							return "交给牌";
						}
						return "造成伤害";
					})
					.forResult();
			}
			if (result.index === 0) {
				await target.chooseToGive(player, "h", num, true);
			} else {
				await target.damage(player);
				await target.discardPlayerCard(player, "h", true);
			}
		},
	},
	xkjubian: {
		trigger: { player: "damageBegin4" },
		filter(event, player) {
			return player.countCards("h") > player.hp;
		},
		forced: true,
		async content(event, trigger, player) {
			await player.chooseToDiscard("h", true, player.countCards("h") - player.hp, "allowChooseAll");
			trigger.cancel();
		},
	},
};

export const translate = {
	xk_cuilian: "崔廉",
	xktanlu: "贪赂",
	xktanlu_info: "其他角色的回合开始时，你可令其选择一项：1.交给你X张手牌（X为你与其体力值之差的绝对值）；2.你对其造成1点伤害，然后其弃置你一张手牌。",
	xkjubian: "惧鞭",
	xkjubian_info: "锁定技，你受到其他角色造成的伤害时，若你的手牌数大于体力值，你将手牌弃至体力值并防止此伤害。",
};

export const characterTitle = {
	xk_cuilian: "缚树行鞭",
};

export const characterIntro = {
	xk_cuilian: "刘备当安喜县尉不久，朝廷诏令各州郡，淘汰县级以军功为长吏的人，刘备也在被淘汰之列。负责裁汰工作的督邮来到刘备的地盘，刘备前去求见，可督邮装病不予接见。刘备大怒，带人冲进去将督邮绑出，将自己的官印挂在他脖子上，并狠狠的抽了他二百鞭，弃官而去。<br>崔廉是为这位督邮虚构的名字。",
};

export const rank = "a";

export const rarity = "legend";
