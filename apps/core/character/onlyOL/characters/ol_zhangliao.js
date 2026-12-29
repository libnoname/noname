import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	ol_zhangliao: {
		sex: "male",
		group: "shen",
		hp: 4,
		skills: ["olduorui", "olzhiti"],
		groupInGuozhan: "wei",
		dieAudios: ["shen_zhangliao"],
	},
};

export const skill = {
	olzhiti: {
		audio: "drlt_zhiti",
		global: "olzhiti2",
		mod: {
			maxHandcard(player, num) {
				if (
					game.hasPlayer(function (current) {
						return current.isDamaged();
					})
				) {
					return num + 1;
				}
			},
		},
		trigger: { player: ["phaseDrawBegin2", "phaseEnd"] },
		forced: true,
		filter(event, player) {
			var num = event.name == "phase" ? 5 : 3;
			if (
				num == 3
					? event.numFixed
					: !game.hasPlayer(function (current) {
							return current.hasEnabledSlot();
						})
			) {
				return false;
			}
			return (
				game.countPlayer(function (current) {
					return current.isDamaged();
				}) >= num
			);
		},
		direct: true,
		async content(event, trigger, player) {
			if (trigger.name == "phaseDraw") {
				player.logSkill("olzhiti");
				trigger.num++;
				return;
			}

			const result = await player
				.chooseTarget(get.prompt("olzhiti"), "废除一名角色的一个随机装备栏", (card, player, target) => {
					return target.hasEnabledSlot();
				})
				.set("ai", target => {
					return -get.attitude(_status.event.player, target) * (target.countCards("e") + 1);
				})
				.forResult();

			if (result.bool) {
				const target = result.targets[0];
				player.logSkill("olzhiti", target);
				const list = [];
				for (let i = 1; i < 6; i++) {
					if (target.hasEnabledSlot(i)) {
						list.add(i == 3 || i == 4 ? 6 : i);
					}
				}
				const num = list.randomGet();
				if (num != 6) {
					await target.disableEquip(num);
				} else {
					await target.disableEquip(3, 4);
				}
			}
		},
	},
	olzhiti2: {
		mod: {
			maxHandcard(player, num) {
				if (player.isDamaged()) {
					return (
						num -
						game.countPlayer(function (current) {
							return current.hasSkill("olzhiti") && current.inRange(player);
						})
					);
				}
			},
		},
	},
	olduorui: {
		audio: "drlt_duorui",
		trigger: { source: "damageSource" },
		filter(event, player) {
			const target = event.player;
			if (!player.isPhaseUsing() || target.isDead()) {
				return false;
			}
			if (Object.keys(target.disabledSkills).some(key => target.disabledSkills[key].includes("olduorui_effect"))) {
				return false;
			}
			const skills = target.getStockSkills(false, true).filter(skill => {
				const info = get.info(skill);
				return !info.charlotte || !info.persevereSkill;
			});
			return skills.length > 0;
		},
		check(event, player) {
			if (get.attitude(player, event.player) >= 0) {
				return false;
			}
			if (event.getParent("phaseUse").skipped) {
				return true;
			}
			const nd = player.needsToDiscard();
			return (
				player.countCards("h", function (card) {
					return player.getUseValue(card, null, true) > 0 && (nd ? true : get.tag(card, "damage") > 0);
				}) == 0
			);
		},
		async cost(event, trigger, player) {
			const target = trigger.player;
			const skills = target.getStockSkills(false, true).filter(skill => {
				const info = get.info(skill);
				return !info.charlotte || !info.persevereSkill;
			});
			const list = skills.map(skill => [
				skill,
				`<div class="popup text" style="width:calc(100% - 10px);display:inline-block"><div class="skill">${(() => {
					let str = get.translation(skill);
					if (!lib.skill[skill]?.nobracket) {
						str = `【${str}】`;
					}
					return str;
				})()}</div><div>${get.translation(skill, "info")}</div></div>`,
			]);
			const result = await player
				.chooseButton([`选择${get.translation(target)}武将牌上的一个技能并令其失效`, [list, "textbutton"]])
				.set("ai", button => {
					if (!get.event().check) {
						return 0;
					}
					const { link } = button;
					return get.skillRank(link, "inout");
				})
				.set("displayIndex", false)
				.set("check", get.info(event.skill).check(trigger, player))
				.forResult();
			event.result = {
				bool: result?.bool,
				cost_data: result?.links,
			};
		},
		logTarget: "player",
		async content(event, trigger, player) {
			const {
				targets: [target],
				cost_data: [skill],
			} = event;
			target.disableSkill(event.name + "_effect", skill);
			target.addTempSkill(event.name + "_effect", { player: "phaseAfter" });
			game.log(player, "选择了", target, "的技能", `#g【${get.translation(skill)}】`);
			event.getParent("phaseUse").skipped = true;
		},
		subSkill: {
			effect: {
				onremove(player, skill) {
					player.enableSkill(skill);
				},
				locked: true,
				mark: true,
				charlotte: true,
				intro: {
					content(storage, player, skill) {
						const list = Object.keys(player.disabledSkills)
							.filter(key => player.disabledSkills[key].includes(skill))
							.flatMap(key => {
								return lib.translate[key + "_info"] ? [get.translation(key)] : [];
							});
						if (list.length) {
							return `失效技能：${list.join("、")}`;
						}
					},
				},
			},
		},
	},
};

export const translate = {
	ol_zhangliao: "OL神张辽",
	ol_zhangliao_prefix: "OL神",
	olduorui: "夺锐",
	olduorui_info: "当你于出牌阶段内对一名角色造成伤害后，你可以选择该角色武将牌上的一个技能。若如此做，你结束出牌阶段，且你令此技能于其下个回合结束之前无效。",
	olzhiti: "止啼",
	olzhiti_info: "锁定技，你攻击范围内已受伤角色的手牌上限-1。若场上已受伤的角色数：不小于1，你的手牌上限+1；不小于3，你于摸牌阶段开始时令额定摸牌数+1；不小于5，回合结束时，你废除一名角色的一个随机装备栏。",
};

export const characterTitle = {
	ol_zhangliao: "散敌擒孙",
};

export const rank = "bm";

export const rarity = "rare";
