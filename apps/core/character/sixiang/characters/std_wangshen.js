import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	std_wangshen: {
		sex: "male",
		group: "wei",
		hp: 3,
		skills: ["stdanran", "stdgaobian"],
	},
};

export const skill = {
	//王沈
	stdanran: {
		audio: "clananran",
		trigger: {
			player: ["damageEnd"],
		},
		check: () => true,
		frequent: true,
		async content(event, trigger, player) {
			const num = Math.min(player.countMark(event.name + "_used") + 1, 4);
			await player.draw({ num });
			if (player.countMark(event.name + "_used") < 3) {
				player.addSkill(event.name + "_used");
				player.addMark(event.name + "_used", 1, false);
			}
		},
		subSkill: {
			used: {
				onremove: true,
				charlotte: true,
				intro: {
					markcount: storage => storage + 1,
					content: storage => `当前摸牌数：${storage + 1}`,
				},
			},
		},
	},
	stdgaobian: {
		audio: "clangaobian",
		trigger: {
			global: ["phaseEnd"],
		},
		filter(event, player) {
			if (event.player == player) {
				return false;
			}
			const targets = game.filterPlayer2(target => target.hasHistory("damage"));
			return targets.length == 1 && targets[0]?.isIn();
		},
		forced: true,
		async content(event, trigger, player) {
			const target = game.findPlayer2(target => target.hasHistory("damage"));
			if (!target) {
				return;
			}
			let discarded = _status.discarded.filter(c => c.name == "sha");
			let bool = discarded.some(c => target.hasUseTarget(c));
			let num = get.attitude(target, player);
			let result = bool
				? await target
						.chooseButton({
							createDialog: [
								"选择一项",
								[
									[
										["sha", "使用本回合进入弃牌堆的一张【杀】"],
										["re", `重置${get.translation(player)}的〖岸然〗`],
									],
									"textbutton",
								],
							],
							forced: true,
							ai(button) {
								const { player, discarded: cards, attitude: num } = get.event();
								return {
									sha: Math.max(...cards.map(card => player.getUseValue(card))),
									re: num,
								}[button.link];
							},
						})
						.set("discarded", discarded)
						.set("attitude", num)
						.forResult()
				: {
						bool: true,
						links: ["re"],
					};
			if (result.links?.[0] == "sha") {
				const result2 = await target
					.chooseCardButton({
						prompt: "告变：请选择其中一张【杀】使用",
						cards: discarded,
						forced: true,
					})
					.set("filterButton", button => {
						return get.player().hasUseTarget(button.link);
					})
					.set("ai", button => {
						return get.player().getUseValue(button.link);
					})
					.forResult();
				if (result2?.bool && result2.links?.length) {
					await target.chooseUseTarget(result2.links[0], true, false);
				}
			} else {
				player.refreshSkill("stdanran");
			}
		},
	},
};

export const translate = {
	std_wangshen_prefix: "标",
	std_wangshen: "标王沈",
	stdanran: "岸然",
	stdanran_info: "当你受到伤害后，你可以摸一张牌，然后下次以此法摸牌数+1（至多四张）。 ",
	stdgaobian: "告变",
	stdgaobian_info: "锁定技，其他角色回合结束时，若本回合仅有一名角色受到过伤害，此受伤角色选择使用本回合进入弃牌堆的一张【杀】或重置“岸然”。",
};

export const rank = "bp";
