import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	dc_sb_liuxie: {
		sex: "male",
		group: "qun",
		hp: 4,
		skills: ["dcsbzhanban", "dcsbchensheng", "dcsbtiancheng"],
		isZhugong: true,
	},
};

export const skill = {
	//谋刘协
	dcsbzhanban: {
		audio: 2,
		enable: "phaseUse",
		usable: 1,
		chooseButton: {
			dialog(event, player) {
				const list = [1, 2, 3].map((item, index) => [index + 1, `摸${get.cnNumber(item)}张牌`]).concat([[-1, "弃置至多三张牌"]]);
				const dialog = ui.create.dialog(`斩绊：请选择是否摸牌或者弃牌`, [list.slice(0, 2), "tdnodes"], [list.slice(2, 4), "tdnodes"], "hidden");
				return dialog;
			},
			filter(button, player) {
				if (button.link === -1) {
					return player.countDiscardableCards(player, "he");
				}
				return true;
			},
			check({ link: num }) {
				const player = get.player(),
					{ getEffect, checkDiscard } = get.info("dcsbzhanban");
				const hasZhuSkill = player.hasSkill("dcsbtiancheng");
				let effs = 0;
				if (num > 0) {
					//自己的摸牌收益，缩小下和弃牌选项的收益差距
					effs += (get.effect(player, { name: "draw" }, player, player) * num) / 10;
					const targets = game.filterPlayer(current => current != player),
						hs = player.countCards("h") + num;
					for (const target of targets) {
						const diff = hs - target.countCards("h");
						effs += getEffect(player, target, diff, hasZhuSkill);
					}
				} else {
					//没有详细弃牌选项，直接用外部ai
					effs += checkDiscard(player)?.[1] ?? 0;
				}
				return effs;
			},
			backup(links) {
				return {
					audio: "dcsbzhanban",
					filterTarget: lib.filter.notMe,
					selectTarget: -1,
					log: false,
					link: links[0],
					async precontent(event, trigger, player) {
						player.logSkill("dcsbzhanban", event.result.targets);
						const link = lib.skill.dcsbzhanban_backup.link;
						if (link > 0) {
							await player.draw(link);
						} else if (link < 0) {
							await player
								.chooseToDiscard(`斩绊：请弃置一至三张牌`, "he", [1, 3], true)
								.set("ai", card => {
									if (get.event().resultAI.includes(card)) {
										return 1;
									}
									return 0;
								})
								.set(
									"resultAI",
									(function () {
										let num = get.info("dcsbzhanban").checkDiscard(player)?.[0];
										if (!num) {
											return [];
										}
										return player
											.getDiscardableCards(player, "he")
											.sort((a, b) => get.unuseful(b) - get.unuseful(a))
											.slice(0, num);
									})()
								);
						}
					},
					async content(event, trigger, player) {
						const num = player.countCards("h");
						const { target } = event;
						if (!target) {
							return;
						}
						const numx = num - target.countCards("h");
						if (numx > 0) {
							await target.draw(numx, "nodelay");
						} else if (numx < 0) {
							await target.chooseToDiscard(-numx, "h", true, "allowChooseAll");
						}
						if (target.hasHistory("gain", evt => evt.getParent(2) === event)) {
							await target.chooseToDiscard(3, "he", true);
						} else if (target.hasHistory("lose", evt => evt.type === "discard" && evt.getlx !== false && evt.getParent(3) === event)) {
							await target.draw(3, "nodelay");
						} else {
							await target.damage();
						}
					},
				};
			},
		},
		getEffect(player, target, num, hasZhuSkill) {
			let result = 0;
			if (num < 0) {
				result += get.effect(target, { name: "guohe_copy2" }, target, player) * (3 - num) * Math.exp(num / 10);
				result += get.effect(target, { name: "draw" }, player, player) * 3 * Math.exp(-3 / 10);
			} else if (num > 0) {
				result += get.effect(target, { name: "draw" }, player, player) * (3 + num) * Math.exp(-num / 10);
				result += get.effect(target, { name: "guohe_copy2" }, target, player) * 3 * Math.exp(-3 / 10);
			} else {
				result += get.damageEffect(target, player, player);
			}
			//若有主公技，且目标角色为群雄势力，对自己收益为负，则在主公技内取消该目标
			if (hasZhuSkill && target.group === "qun" && result < 0) {
				result = 0;
			}
			return result;
		},
		checkDiscard(player) {
			const hasZhuSkill = player.hasSkill("dcsbtiancheng"),
				{ getEffect } = get.info("dcsbzhanban"),
				targets = game.filterPlayer(current => current != player);
			let num = Math.min(player.countDiscardableCards(player, "he"), 3),
				result;
			while (num > 0) {
				//初始收益为0，否则基本不考虑弃牌
				let effs = 0,
					hs =
						player.countCards("h") -
						player
							.getDiscardableCards(player, "he")
							.sort((a, b) => get.unuseful(b) - get.unuseful(a))
							.slice(0, num)
							.filter(card => get.position(card) === "h").length;
				for (const target of targets) {
					const diff = hs - target.countCards("h");
					effs += getEffect(player, target, diff, hasZhuSkill);
				}
				if (!result || result[1] < effs) {
					result = [num, effs];
				}
				num--;
			}
			return result;
		},
		ai: {
			order: 5,
			result: { player: 1 },
		},
	},
	dcsbchensheng: {
		audio: 2,
		trigger: { global: "phaseEnd" },
		filter(event, player) {
			return !player.isMaxHandcard(true) && !_status.currentPhase?.isMaxHandcard(true) && player !== _status.currentPhase;
		},
		async content(event, trigger, player) {
			await player.draw(2);
		},
	},
	dcsbtiancheng: {
		audio: 2,
		zhuSkill: true,
		trigger: { player: "pre_dcsbzhanban_backupBegin" },
		filter(event, player) {
			return event.player === player && game.hasPlayer(target => target !== player && target.group === "qun" && event.result.targets.includes(target)) && player.hasZhuSkill("dcsbtiancheng");
		},
		async cost(event, trigger, player) {
			event.result = await player
				.chooseTarget(get.prompt2(event.skill), [1, Infinity], (card, player, target) => {
					return target !== player && target.group === "qun" && get.event().getTrigger().result.targets.includes(target);
				})
				.set("ai", target => {
					const diff = get.event().prenum - target.countCards("h");
					let eff = get.info("dcsbzhanban").getEffect(get.player(), target, diff);
					return eff < 0;
				})
				.set(
					"prenum",
					(function () {
						const link = get.info("dcsbzhanban_backup").link;
						if (link > 0) {
							return player.countCards("h") + link;
						}
						const num = get.info("dcsbzhanban").checkDiscard(player)?.[0] || -1;
						return (
							player.countCards("h") -
							player
								.getDiscardableCards(player, "he")
								.sort((a, b) => get.unuseful(b) - get.unuseful(a))
								.slice(0, num)
								.filter(card => get.position(card) === "h").length
						);
					})()
				)
				.forResult();
		},
		async content(event, trigger, player) {
			const { targets } = event;
			trigger.result.targets.removeArray(targets);
			await game.delayx();
		},
		ai: { combo: "dcsbzhanban" },
		derivation: "dcsbzhanban",
	},
};

export const translate = {
	dc_sb_liuxie: "新杀谋刘协",
	dc_sb_liuxie_prefix: "新杀谋",
	dcsbzhanban: "斩绊",
	dcsbzhanban_info: "出牌阶段限一次，你可以摸或弃至多三张牌，然后令所有其他角色将手牌数调整至与你相同。以此法弃牌的角色摸三张牌；以此法摸牌的角色弃置三张牌；手牌数未变化的角色受到你对其造成的1点伤害。",
	dcsbchensheng: "沉声",
	dcsbchensheng_info: "其他角色的回合结束时，若你和当前回合角色都不是手牌数唯一最多的角色，则你可以摸两张牌。",
	dcsbtiancheng: "天承",
	dcsbtiancheng_info: `主公技，你发动${get.poptip("dcsbzhanban")}时，可以选择任意群雄角色不成为此次技能的目标。`,
	"#dcsbzhanban1": "君岂不闻，飞则冲天，鸣则惊人。",
	"#dcsbzhanban2": "困龙将出，朕再也不受羁绊了。",
	"#dcsbchensheng1": "请卿取狐狸，为天子裘。",
	"#dcsbchensheng2": "朕客居许昌，唯仰丞相鼻息。",
	"#dcsbtiancheng1": "大汉良臣，必得大汉天子护佑。",
	"#dcsbtiancheng2": "忠臣不可罪，义士不可轻。",
	"#dc_sb_liuxie:die": "前有董贼、李贼，今有曹贼！",
};

export const characterTitle = {
	dc_sb_liuxie: "玉辂东归",
};

export const rank = "am";

export const rarity = "epic";
