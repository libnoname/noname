import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	xiahouhan: {
		sex: "female",
		group: "qun",
		hp: 3,
		skills: ["zj_zhuhui", "zj_hanci"],
	},
};

export const skill = {
	//夏侯含
	zj_zhuhui: {
		round: 1,
		trigger: {
			global: "phaseBegin",
		},
		filter(event, player) {
			return event.player.hasSex("male");
		},
		logTarget: "player",
		check(event, player) {
			return get.attitude(player, event.player) <= 0;
		},
		async content(event, trigger, player) {
			const choiceList = [
				["new_qingjian", `${get.translation(player)}本轮获得【清俭】，然后你交给其至少一张手牌`],
				["jijiu", `${get.translation(player)}本轮获得【急救】，然后你选择受到至少1点伤害`],
			];
			const target = trigger.player;
			const result = await target
				.chooseButton(["烛晦：选择一项", [choiceList, "textbutton"]], true)
				.set("ai", button => {
					const { player, source } = get.event();
					const name = button.link;
					if (name === "new_qingjian") {
						if (!player.countCards("h")) {
							return 10;
						}
						return get.effect(player, { name: "shunshou_copy2" }, source, player);
					}
					return get.damageEffect(player);
				})
				.set("source", player)
				.forResult();
			if (!result?.bool) {
				return;
			}
			await player.addTempSkills(result.links, "roundStart");
			if (result.links[0] === "jijiu") {
				const result = await target
					.chooseNumbers("烛晦", [{ prompt: "请选择你要受到的伤害值", min: 1, max: target.getHp() }], true)
					.set("processAI", () => [1])
					.forResult();
				if (result?.numbers?.length) {
					await target.damage(result.numbers[0], target);
				}
			} else if (target.countGainableCards(player, "h")) {
				await target
					.chooseToGive(`###烛晦###交给${get.translation(player)}至少一张牌`, player, "h", [1, Infinity], true)
					.set("allowChooseAll", true)
					.set("ai", card => {
						if (ui.selected.cards?.length) {
							return 0;
						}
						return 5 - get.value(card);
					});
			}
		},
		derivation: ["new_qingjian", "jijiu"],
	},
	zj_hanci: {
		trigger: {
			global: "changeSkillsAfter",
		},
		getIndex(event, player) {
			if (event.addSkill?.length) {
				return event.addSkill;
			}
			return [];
		},
		filter(event, player) {
			return event.player?.isIn();
		},
		logTarget: "player",
		forced: true,
		async content(event, trigger, player) {
			await player.draw();
			await trigger.player.draw();
		},
	},
};

export const translate = {
	xiahouhan: "夏侯含",
	zj_zhuhui: "烛晦",
	zj_zhuhui_info: `每轮限一次，一名男性角色的回合开始时，你可以令其选择一项：1.你本轮获得${get.poptip("new_qingjian")}，其选择交给你至少一张手牌；2.你本轮获得${get.poptip("jijiu")}，其选择受到至少1点伤害。`,
	zj_hanci: "寒慈",
	zj_hanci_info: "锁定技，一名角色获得技能后，你与其依次摸一张牌。",
};

export const characterTitle = {
	xiahouhan: "绮梦年华",
};

export const characterIntro = {
	xiahouhan: "夏侯含，三国杀线下产品《山河煮酒：绝代智将》虚构人物，设定上为夏侯渊侄孙女。",
};

export const rank = "bp";

export const rarity = "rare";
