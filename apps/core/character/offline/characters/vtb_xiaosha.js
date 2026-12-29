import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	vtb_xiaosha: {
		sex: "female",
		group: "qun",
		hp: 4,
		skills: ["vtbguisha", "vtbshuli"],
		names: "null|杀",
	},
};

export const skill = {
	//天书乱斗虚拟偶像线下化
	//小杀
	vtbguisha: {
		audio: 1,
		trigger: { global: "useCard" },
		direct: true,
		filter(event, player) {
			return event.player !== player && event.card.name === "sha" && player.countCards("he") > 0 && event.player.isPhaseUsing();
		},
		async content(event, trigger, player) {
			let go = false;
			let d1 = false;
			if (get.attitude(player, trigger.player) > 0) {
				for (const target of trigger.targets) {
					const isDirectHit = !target.mayHaveShan(player, "use") || trigger.player.hasSkillTag("directHit_ai", true, { target, card: trigger.card }, true);
					if (!isDirectHit) {
						continue;
					}
					if (
						get.attitude(player, target) >= 0 ||
						trigger.player.hasSkillTag("jueqing", false, target) ||
						target.hasSkillTag("filterDamage", null, {
							player: trigger.player,
							card: trigger.card,
						})
					) {
						continue;
					}
					d1 = true;
					break;
				}
				if (trigger.addCount === false || !trigger.player.isPhaseUsing()) {
					go = false;
				} else if (!trigger.player.hasSkill("paoxiao") && !trigger.player.hasSkill("tanlin3") && !trigger.player.hasSkill("zhaxiang2") && !trigger.player.hasSkill("fengnu") && !trigger.player.getEquip("zhuge")) {
					const nh = trigger.player.countCards("h");
					if (player === trigger.player) {
						go = player.countCards("h", "sha") > 0;
					} else if (nh >= 4) {
						go = true;
					} else if (player.countCards("h", "sha")) {
						if (nh === 3) {
							go = Math.random() < 0.8;
						} else if (nh === 2) {
							go = Math.random() < 0.5;
						}
					} else if (nh >= 3) {
						if (nh === 3) {
							go = Math.random() < 0.5;
						} else if (nh === 2) {
							go = Math.random() < 0.2;
						}
					}
				}
			}
			go = Number(go) * Math.random() + Number(d1) * Math.random() > 0.4;
			//AI停顿
			if (go && !event.isMine() && !event.isOnline() && player.hasCard(card => get.value(card) < 6 && lib.filter.cardDiscardable(card, player, event.name), "he")) {
				await game.delayx();
			}
			const result = await player
				.chooseToDiscard({
					prompt: get.prompt("vtbguisha"),
					prompt2: `弃置一张牌，令${get.translation(trigger.player)}本次使用的【杀】不计入使用次数，且对${get.translation(trigger.targets)}造成的伤害+1`,
					position: "he",
					ai: card => {
						if (get.event().go) {
							return 6 - get.value(card);
						}
						return 0;
					},
				})
				.set("logSkill", ["vtbguisha", trigger.player])
				.set("go", go)
				.forResult();
			if (!result.bool) {
				return;
			}
			if (trigger.addCount !== false) {
				trigger.addCount = false;
				const stat = trigger.player.getStat().card;
				const name = trigger.card.name;
				if (typeof stat[name] === "number") {
					stat[name]--;
				}
			}
			trigger.player.addTempSkill("vtbguisha_bonus");
			if (!trigger.card.storage) {
				trigger.card.storage = {};
			}
			trigger.card.storage.vtbguisha_targets = trigger.targets;
		},
		ai: {
			expose: 0.2,
		},
		subSkill: {
			bonus: {
				trigger: {
					source: "damageBegin1",
				},
				forced: true,
				charlotte: true,
				onremove: true,
				filter(event, player) {
					return event.card && event.card.name === "sha" && event.card.storage && event.card.storage.vtbguisha_targets && event.card.storage.vtbguisha_targets.includes(event.player);
				},
				async content(event, trigger, player) {
					trigger.num++;
				},
			},
		},
	},
	vtbshuli: {
		audio: 1,
		trigger: {
			global: "damageSource",
		},
		usable: 2,
		filter(event, player) {
			return event.source && event.source !== player && event.card && event.card.name === "sha" && event.source.isIn();
		},
		logTarget: "source",
		check(event, player) {
			return get.attitude(player, event.source) >= 0 || (get.attitude(player, event.source) >= -4 && get.distance(_status.currentPhase, player, "absolute") > get.distance(_status.currentPhase, event.source, "absolute"));
		},
		async content(event, trigger, player) {
			const drawers = [trigger.source, player].sortBySeat(_status.currentPhase);
			await game.asyncDraw(drawers);
		},
	},
};

export const translate = {
	//天书乱斗虚拟偶像
	vtb_xiaosha: "小杀",
	vtbguisha: "瑰杀",
	vtbguisha_info: "当其他角色使用【杀】时，你可以弃置一张牌令此【杀】不计入次数，且此【杀】对目标角色造成的伤害+1。",
	vtbshuli: "淑丽",
	vtbshuli_info: "每回合限两次。当其他角色使用【杀】造成伤害后，你可以与其各摸一张牌。",
	"#vtbguisha1": "瑰姿媚丽，沙场来战。",
	"#vtbshuli1": "姿颜姝丽，决意于众。",
	"#vtb_xiaosha:die": "哼！你欺负人家！",
};

export const characterTitle = {
	vtb_xiaosha: "虚拟偶像",
};

export const rank = "ap";

export const rarity = "legend";
