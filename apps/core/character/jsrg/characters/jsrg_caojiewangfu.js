import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	jsrg_caojiewangfu: {
		sex: "male",
		group: "qun",
		hp: 3,
		names: "曹|节-王|甫",
		skills: ["jsrgzonghai", "jsrgjueyin"],
	},
};

export const skill = {
	//曹节王甫
	jsrgzonghai: {
		trigger: { global: "dying" },
		logTarget: "player",
		round: 1,
		filter(event, player) {
			return event.player !== player && event.player.hp <= 0;
		},
		check(event, player) {
			//理论上是小完杀+卖血
			//我没意见
			return get.attitude(player, event.player) < 0;
		},
		async content(event, trigger, player) {
			const target = trigger.player;
			const { targets } = await target
				.chooseTarget([1, 2], true, "请选择至多两名角色", `${get.translation(player)}对你发动了【纵害】。你可以选择至多两名角色，只有他（们）可以使用牌拯救你，且当此次濒死结算结束后，他（们均）会受到来自${get.translation(player)}的1点伤害。`)
				.set("ai", target => {
					//自救还要挨一刀，最好的反制方法就是跟对面爆了
					const evt = get.event(),
						player = evt.player,
						source = evt.getParent().player;
					return get.damageEffect(target, source, player);
				})
				.set("forceDie", true)
				.forResult();
			target.line(targets);
			game.log(target, "选择了", targets);
			targets.sortBySeat(_status.currentPhase || player);
			const allPlayers = game.filterPlayer().sortBySeat();
			if (!trigger._jsrgzonghai_id) {
				trigger._jsrgzonghai_id = get.id();
			}
			const id = trigger._jsrgzonghai_id;
			allPlayers.forEach(target => {
				if (!targets.includes(target)) {
					target.addTempSkill("jsrgzonghai_blocker");
					target.markAuto("jsrgzonghai_blocker", [id]);
				}
			});
			target.addSkill("jsrgzonghai_damage");
			if (!target.storage.jsrgzonghai_damage) {
				target.storage.jsrgzonghai_damage = [];
			}
			target.storage.jsrgzonghai_damage.push({
				id: id,
				targets: targets,
				source: player,
			});
		},
		subSkill: {
			blocker: {
				charlotte: true,
				onremove: true,
				mod: {
					cardSavable: (card, player) => {
						if (player.getStorage("jsrgzonghai_blocker").includes(get.event().getParent("dying", false, true)._jsrgzonghai_id)) {
							return false;
						}
					},
					cardEnabled: (card, player) => {
						if (player.getStorage("jsrgzonghai_blocker").includes(get.event().getParent("dying", false, true)._jsrgzonghai_id)) {
							return false;
						}
					},
				},
			},
			damage: {
				trigger: {
					player: "dyingAfter",
				},
				filter(event, player) {
					let storage = player.getStorage("jsrgzonghai_damage");
					for (let i of storage) {
						if (i.id == event._jsrgzonghai_id) {
							return true;
						}
					}
					return false;
				},
				silent: true,
				forceDie: true,
				charlotte: true,
				async content(event, trigger, player) {
					let storage;
					for (let i = 0; i < player.storage.jsrgzonghai_damage.length; i++) {
						if (player.storage.jsrgzonghai_damage[i].id == trigger._jsrgzonghai_id) {
							storage = player.storage.jsrgzonghai_damage[i];
							player.storage.jsrgzonghai_damage.splice(i, 1);
							break;
						}
					}
					if (!storage) {
						return;
					}
					game.countPlayer(target => {
						target.unmarkAuto("jsrgzonghai_blocker", [storage.id]);
						if (!target.getStorage("jsrgzonghai_blocker").length) {
							target.removeSkill("jsrgzonghai_blocker");
						}
					});
					if (storage.source.isIn()) {
						while (storage.targets.length) {
							let target = storage.targets.shift();
							if (target.isIn()) {
								await target.damage(storage.source);
							}
						}
					}
					if (!player.storage.jsrgzonghai_damage.length) {
						player.removeSkill("jsrgzonghai_damage");
					}
				},
			},
		},
	},
	jsrgjueyin: {
		trigger: { player: "damageEnd" },
		filter(event, player) {
			return player.getHistory("damage")[0] === event;
		},
		async content(event, trigger, player) {
			await player.draw(3);
			const targets = game.filterPlayer().sortBySeat();
			targets.forEach(current => {
				current.addTempSkill("jsrgjueyin_damage");
				current.addMark("jsrgjueyin_damage", 1, false);
			});
		},
		subSkill: {
			damage: {
				onremove: true,
				charlotte: true,
				trigger: { player: "damageBegin1" },
				forced: true,
				async content(event, trigger, player) {
					trigger.num += player.countMark(event.name);
				},
				intro: {
					content: "本回合受到的伤害+#",
				},
			},
		},
	},
};

export const translate = {
	jsrg_caojiewangfu: "衰曹节王甫",
	jsrg_caojiewangfu_prefix: "衰",
	jsrgzonghai: "纵害",
	jsrgzonghai_info: "每轮限一次。当有其他角色进入濒死状态时，你可以令其选择至多两名角色。未被选择的角色不能于此次濒死结算中使用牌，且此次濒死状态结算结束后，你对其选择的角色各造成１点伤害。",
	jsrgjueyin: "绝禋",
	jsrgjueyin_info: "当你于一回合内首次受到伤害后，你可以摸三张牌，然后本回合内所有角色受到的伤害+1。",
};

export const characterTitle = {
	jsrg_caojiewangfu: "浊乱海内",
};

export const rank = "am";

export const rarity = "legend";
