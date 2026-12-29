import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	ol_sb_chengyu: {
		sex: "male",
		group: "wei",
		hp: 3,
		skills: ["olsbliduan", "olsbdanchi"],
	},
};

export const skill = {
	//谋程昱
	olsbliduan: {
		audio: 2,
		forced: true,
		locked: false,
		mod: {
			aiOrder(player, card, num) {
				if (player.hasSkill("olsbliduan_trick") && get.type(card) == "trick" && get.info(card).allowMultiple !== false) {
					return num + 5;
				}
				if (player.hasSkill("olsbliduan_sha") && get.name(card) == "sha") {
					return num + 5;
				}
			},
		},
		trigger: {
			player: "useCardAfter",
		},
		filter(event, player) {
			return event.card.name == "sha" || get.type2(event.card) == "trick";
		},
		async content(event, trigger, player) {
			if (trigger.card.name == "sha") {
				player.addSkill("olsbliduan_trick");
				player.addMark("olsbliduan_trick", 1, false);
			}
			if (get.type2(trigger.card) == "trick") {
				player.addSkill("olsbliduan_sha");
				player.addMark("olsbliduan_sha", 1, false);
			}
		},
		subSkill: {
			sha: {
				charlotte: true,
				forced: true,
				popup: false,
				trigger: {
					player: "useCard2",
				},
				filter(event, player) {
					return event.card.name == "sha";
				},
				onremove: true,
				async content(event, trigger, player) {
					const num = player.countMark(event.name);
					player.removeSkill(event.name);
					const { card, targets } = trigger;
					const info = get.info(card);
					if (info.allowMultiple == false) {
						return;
					}
					if (targets?.length && !info.multitarget) {
						if (
							game.hasPlayer(function (target) {
								return !targets.includes(target) && lib.filter.targetEnabled2(card, player, target) && lib.filter.targetInRange(card, player, target);
							})
						) {
							const result = await player
								.chooseTarget(`戾断：可以为${get.translation(card)}额外选择至多${num}个目标`, [1, num], (_, player, target) => {
									const { card, targets } = get.event();
									return !targets.includes(target) && lib.filter.targetEnabled2(card, player, target) && lib.filter.targetInRange(card, player, target);
								})
								.set("card", card)
								.set("targets", targets)
								.set("ai", target => {
									return get.effect(target, get.event().card, get.player(), get.player());
								})
								.forResult();
							if (result?.bool && result.targets?.length) {
								const { targets } = result;
								player.line(targets);
								trigger.targets.addArray(targets);
								game.log(targets, "成为了", trigger.card, "的额外目标");
							}
						}
					}
				},
				mark: true,
				marktext: "杀",
				intro: {
					content: "你使用的下张【杀】目标+#",
				},
			},
			trick: {
				inherit: "olsbliduan_sha",
				filter(event, player) {
					return get.type2(event.card) == "trick";
				},
				marktext: "锦",
				intro: {
					content: "你使用的下张锦囊牌目标+#",
				},
			},
		},
	},
	olsbdanchi: {
		audio: 2,
		usable: 1,
		trigger: {
			global: "damageEnd",
		},
		logTarget: "player",
		check(event, player) {
			return event.source?.isIn() && event.source.isPhaseUsing();
		},
		filter(event, player) {
			return get.distance(player, event.player) <= 1;
		},
		async content(event, trigger, player) {
			const {
				targets: [target],
			} = event;
			const result = await target
				.chooseButton([`胆持：请选择一种类型`, [["basic", "trick", "equip"].map(i => `caoying_${i}`), "vcard"]], true)
				.set("ai", () => Math.random())
				.forResult();
			if (result.links?.length) {
				const type = result.links[0][2].slice(8);
				game.log(target, "选择了", `#g${get.translation(type)}`);
				target.popup(get.translation(type));
				const { source } = trigger;
				if (source?.isIn()) {
					const last = source.getHistory("useCard").length;
					player
						.when({
							global: ["useCardAfter", "phaseAfter", "phaseBeforeStart"],
						})
						.filter(evt => {
							if (evt.name == "phase") {
								return true;
							}
							return evt.player == source && evt.player.getHistory("useCard").indexOf(evt) == last;
						})
						.step(async (event, trigger, player) => {
							if (trigger.name == "phase") {
								return;
							}
							const typex = get.type2(trigger.card);
							await player.chooseUseTarget({ card: get.autoViewAs({ name: "wuzhong", isCard: true }), forced: true });
							if (typex != type) {
								await player.chooseUseTarget({ card: get.autoViewAs({ name: "sha", isCard: true }), addCount: false });
							}
						});
				}
			}
		},
	},
	old_olsbdanchi: {
		audio: 2,
		trigger: {
			source: "damageSource",
			player: "damageEnd",
		},
		filter(event, player, name) {
			if (!event.card) {
				return false;
			}
			const evt = event.getParent(evtx => evtx.name == "useCard" && evtx.card == event.card, true);
			if (!evt || !evt.targets?.some(target => target.isIn())) {
				return false;
			}
			if (name == "damageSource") {
				return player.getHistory("sourceDamage", evt => !!evt.card).indexOf(event) == 0;
			}
			return player.getHistory("damage", evt => !!evt.card).indexOf(event) == 0;
		},
		check: () => true,
		logTarget(event, player) {
			const evt = event.getParent(evtx => evtx.name == "useCard" && evtx.card == event.card, true);
			return evt.targets?.filter(target => target.isIn()).sortBySeat();
		},
		chooseControl(player, source, eventId) {
			return player
				.chooseControl(["杀", "锦囊牌"])
				.set("prompt", `胆持：猜测${get.translation(source)}本回合下次使用的牌`)
				.set("choice", Math.random() > 0.5 ? 0 : 1)
				.set("id", eventId)
				.set("_global_waiting", true);
		},
		async content(event, trigger, player) {
			const { targets } = event;
			const { source, card } = trigger;
			const map = await game.chooseAnyOL(targets, get.info(event.name).chooseControl, [source]).forResult();
			const list = [];
			for (const target of targets.sortBySeat()) {
				const { index, control } = map.get(target);
				list.push(index);
				target.popup(control);
				game.log(target, "猜测了", "#y" + control);
			}
			const sourcex = player;
			source
				.when({
					global: ["phaseBeforeStart", "phaseAfter", "phaseEnd"],
					player: "useCard",
				})
				.filter(evt => true)
				.step(async (event, trigger, player) => {
					if (trigger.name == "useCard") {
						const { card: cardx } = trigger;
						sourcex.when({ global: "phaseEnd" }).step(async (event, trigger, player) => {
							const action = [
								() => player.draw(2),
								() => {
									const sha = get.autoViewAs({ name: "sha", isCard: true });
									if (player.hasUseTarget(sha, true, false)) {
										return player.chooseUseTarget(sha, true, false);
									}
								},
							];
							if (get.name(cardx) == "sha") {
								if (list.some(i => i == 0)) {
									await action[0]();
								}
								if (list.some(i => i != 0)) {
									await action[1]();
								}
							} else if (get.type2(cardx) == "trick") {
								if (list.some(i => i == 1)) {
									await action[0]();
								}
								if (list.some(i => i != 1)) {
									await action[1]();
								}
							} else {
								await action[1]();
							}
						});
					} else if (event.triggername == "phaseEnd") {
						const sha = get.autoViewAs({ name: "sha", isCard: true });
						if (player.hasUseTarget(sha, true, false)) {
							await player.chooseUseTarget(sha, true, false);
						}
					}
				});
		},
	},
};

export const translate = {
	ol_sb_chengyu: "OL谋程昱",
	ol_sb_chengyu_prefix: "OL谋",
	olsbliduan: "戾断",
	olsbliduan_info: "你使用【杀】后，令你使用的下一张锦囊牌可以多指定一个目标；你使用锦囊牌后，令你使用的下一张【杀】可以多指定一个目标。",
	olsbdanchi: "胆持",
	olsbdanchi_info: "每回合限一次，与你距离1以内的角色受到伤害后，你可令受到伤害的角色选择一个类型。然后伤害来源本回合使用下一张牌后，你视为使用一张【无中生有】，若与”胆持”选择的类型不同，你可额外视为使用一张【杀】。",
	old_olsbdanchi: "胆持",
	old_olsbdanchi_info: "你每回合首次因牌造成伤害或受到伤害后，你可令此牌目标角色同时猜测，伤害来源本回合使用的下一张牌为【杀】或锦囊牌。此回合结束时，若有角色猜对，你摸两张牌；若有角色猜错，你视为使用一张【杀】。",
	"#olsbliduan1": "持专断之勇，兼详择之智！",
	"#olsbliduan2": "呼吸之间，即息天下之乱。",
	"#olsbdanchi1": "敌军势大，必轻易不来攻。",
	"#olsbdanchi2": "两军相持，从来有胆者胜，无胆者亡。",
	"#ol_sb_chengyu:die": "军粮……味儿还是不对…… ",
};

export const characterTitle = {
	ol_sb_chengyu: "岁聿责谋",
};

export const rank = "a";

export const rarity = "epic";
