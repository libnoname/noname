import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	ylyg_dianwei: {
		sex: "male",
		group: "wei",
		hp: 5,
		skills: ["ylygqiangxi"],
	},
};

export const skill = {
	//雁翎典韦
	ylygqiangxi: {
		enable: "phaseUse",
		onChooseToUse(event) {
			if (!game.online && !event.ylygqiangxi_targets && event.type === "phase") {
				event.set(
					"ylygqiangxi_targets",
					event.player.getHistory("useSkill", evt => evt.skill === "ylygqiangxi").flatMap(evt => evt.targets)
				);
			}
		},
		filter(event, player) {
			return game.hasPlayer(target => !event.ylygqiangxi_targets.includes(target) && player.canCompare(target));
		},
		filterTarget(card, player, target) {
			return !get.event().ylygqiangxi_targets.includes(target) && player.canCompare(target);
		},
		async content(event, trigger, player) {
			const { target } = event;
			const result = await player.chooseToCompare(target).forResult();
			event.getParent().set(event.name, !!result.bool);
			if (result.bool) {
				let result;
				if (!target.countDiscardableCards(player, "he")) {
					result = { index: 0 };
				} else {
					result = await player
						.chooseControl({
							choiceList: [`摸一张牌`, `弃置${get.translation(target)}一张牌`],
							choice: get.effect(target, { name: "draw" }, player, player) > get.effect(target, { name: "guohe_copy2" }, player, player) ? 0 : 1,
						})
						.forResult();
				}
				if (result.index === 0) {
					await player.draw();
				} else {
					await player.discardPlayerCard({ target, position: "he", forced: true });
				}
			} else {
				const list = player.getHistory("useSkill", evt => evt.skill === event.name && evt.event[event.name] === false);
				if (list.length === 2) {
					await player.loseHp();
					let targets = list.flatMap(evt => evt.targets).sortBySeat();
					let prevs = [targets[0]];
					let nexts = [targets[0]];
					while (prevs[0] !== targets[1] || nexts[0] !== targets[1]) {
						if (prevs[0] !== targets[1]) {
							const prev = prevs[0].previousSeat;
							prevs.unshift(prev);
						}
						if (nexts[0] !== targets[1]) {
							const next = nexts[0].nextSeat;
							nexts.unshift(next);
						}
					}
					prevs = prevs.filter(target => targets.includes(target) || target.isIn());
					nexts = nexts.filter(target => targets.includes(target) || target.isIn());
					if (prevs.length !== 0 && nexts.length !== 0) {
						if (prevs.length === nexts.length) {
							const getEff = targets =>
								targets
									.slice()
									.remove(player)
									.reduce((sum, target) => sum + get.damageEffect(target, player, player), 0);
							const result = await player
								.chooseControl({
									prompt: `强袭：请选择从${get.translation(targets[0])}的哪个方向向${get.translation(targets[1])}逐个肘击`,
									controls: ["顺时针", "逆时针"],
									choice: getEff(prevs) >= getEff(nexts) ? 0 : 1,
								})
								.forResult();
							if (result.index === 0) {
								targets = prevs.slice();
							} else {
								targets = nexts.slice();
							}
						} else if (prevs.length < nexts.length) {
							targets = prevs.slice();
						} else if (prevs.length > nexts.length) {
							targets = nexts.slice();
						}
						targets = targets.filter(target => target !== player && target.isIn());
						if (targets.length) {
							player.line(targets);
							player.chat("狠狠肘击！");
							await game.doAsyncInOrder(targets, async target => target.damage());
						}
					}
					player.tempBanSkill(event.name);
				}
			}
		},
		ai: {
			order: 7,
			result: {
				target(player, target) {
					let hs = player.getCards("h");
					if (hs.some(card => get.value(card) <= 6 && card.number > 10) || (player.getHp() < 2 && player.getHp() + player.countCards("h", { name: ["tao", "jiu"] }) > 2) || (player.getHp() > 1 && player.getHp() + player.countCards("h", { name: "tao" }) > 2)) {
						return -1;
					}
					return 0;
				},
			},
		},
	},
};

export const translate = {
	ylyg_dianwei: "雁翎典韦",
	ylyg_dianwei_prefix: "雁翎",
	ylygqiangxi: "强袭",
	ylygqiangxi_info: "出牌阶段，你可以与一名本回合未选择过的角色拼点：若你赢，你摸一张牌或弃置对方一张牌；本回合第二次没赢时，你失去1点体力对这两次拼点目标及其之间的所有其他角色各造成1点伤害，然后此技能本回合失效。",
};

export const characterTitle = {
	ylyg_dianwei: "戟贯数人",
};

export const rank = "b";

export const rarity = "rare";
