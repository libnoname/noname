import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	jy_caocao: {
		sex: "male",
		group: "wei",
		hp: 4,
		skills: ["jylijun", "jytongbei"],
	},
};

export const skill = {
	// 曹操
	jylijun: {
		trigger: { global: "damageEnd" },
		filter(event, player) {
			return event.player.isIn() && event.player.group === "wei";
		},
		check(event, player) {
			return get.effect(event.player, { name: "draw" }, player, player) > 0;
		},
		logTarget: "player",
		async content(event, trigger, player) {
			await trigger.player.draw();
		},
	},
	jytongbei: {
		trigger: { source: "damageBegin1" },
		filter(event, player) {
			return event.player.group !== "wei";
		},
		async cost(event, trigger, player) {
			const { player: target } = trigger;
			if (!target.countCards("he")) {
				event.result = await player
					.chooseBool(get.prompt2(event.skill, target))
					.set("choice", get.attitude(player, target) < 0)
					.forResult();
			} else {
				const result = await player
					.chooseControl(lib.inpile.map(name => get.type2(name)).unique(), "cancel2")
					.set("prompt", get.prompt(event.skill, target))
					.set("ai", () => {
						const { player, targetx, controls } = get.event();
						const att = get.attitude(player, targetx);
						if (att > 0) {
							return "cancel2";
						}
						if (player.hasSkillTag("viewHandcard", null, target, true)) {
							return controls.filter(type => !targetx.countCards("he", { type: type })).randomGet();
						}
						const types = targetx
							.getCards("he", card => card.isKnownBy(player))
							.map(name => get.type2(name))
							.unique();
						if (types.length < controls.length) {
							return controls.removeArray(types).randomGet();
						}
						return controls.randomGet();
					})
					.set("targetx", target)
					.forResult();
				event.result = {
					bool: result?.control !== "cancel2",
					cost_data: result?.control,
				};
			}
		},
		logTarget: "player",
		async content(event, trigger, player) {
			const { player: target } = trigger;
			const { cost_data } = event;
			if (cost_data) {
				player.popup(cost_data);
				game.log(player, "声明", `#g${get.translation(cost_data)}牌`);
			}
			let result;
			if (!cost_data || !target.countCards("he", { type: cost_data })) {
				result = { bool: false };
			} else {
				result = await target
					.chooseToGive(player, "he", { type: cost_data }, `交给${get.translation(player)}一张${get.translation(cost_data)}牌，否则此伤害+1`)
					.set("ai", card => {
						const { player, target } = get.event();
						const att = get.attitude(player, target);
						const eff = get.damageEffect(player, target, player);
						if (eff > 0) {
							return 0;
						}
						return 7 - get.value(card);
					})
					.forResult();
			}
			if (!result?.bool) {
				trigger.num++;
			}
		},
	},
};

export const translate = {
	jy_caocao: "荆扬曹操",
	jy_caocao_prefix: "荆扬",
	jylijun: "砺军",
	jylijun_info: "当魏势力角色受到伤害后，你可以令其摸一张牌。",
	jytongbei: "统北",
	jytongbei_info: "当你对非魏势力角色造成伤害时，你可以令其选择一项：1.此伤害+1；2.交给你一张你声明类型的牌。",
};

export const characterTitle = {
	jy_caocao: "鲸吞江东",
};

export const rank = "c";

export const rarity = "rare";
