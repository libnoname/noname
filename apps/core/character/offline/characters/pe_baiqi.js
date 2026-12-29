import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	pe_baiqi: {
		sex: "male",
		group: "qun",
		hp: 5,
		skills: ["pewuan", "peshashen"],
	},
};

export const skill = {
	//白起
	pewuan: {
		audio: 2,
		forced: true,
		trigger: { source: "damageSource" },
		logTarget: "player",
		filter(event, player) {
			return event.num > 0;
		},
		async content(event, trigger, player) {
			const target = event.targets[0];
			player.addSkill(`${event.name}_dam`);
			player.addMark(`${event.name}_dam`, 1, false);
			player.markAuto(`${event.name}_dam2`, [target]);
			target.addTempSkill(`${event.name}_fengyin`);
		},
		subSkill: {
			dam: {
				audio: "pewuan",
				charlotte: true,
				forced: true,
				onremove: true,
				mod: {
					targetInRange(card, player, target) {
						if (player.getStorage("pewuan_dam2").includes(target)) {
							return true;
						}
					},
					cardUsableTarget(card, player, target) {
						if (player.getStorage("pewuan_dam2").includes(target)) {
							return Infinity;
						}
					},
				},
				intro: {
					content(storage, player) {
						let str = `<li>造成伤害+${storage}`;
						if (player.getStorage("pewuan_dam2").length) {
							str += `<li>对${get.translation(player.getStorage("pewuan_dam2"))}使用牌无距离与次数限制`;
						}
						return str;
					},
				},
				trigger: {
					source: "damageBegin2",
					player: "useCard1",
				},
				filter(event, player) {
					return event.name === "damage" || (event.addCount !== false && event.targets?.some(target => player.getStorage("pewuan_dam2").includes(target)));
				},
				async content(event, trigger, player) {
					if (trigger.name === "damage") {
						trigger.num += player.countMark(event.name);
					} else {
						trigger.addCount = false;
						const stat = player.getStat("card");
						const name = trigger.card.name;
						if (typeof stat[name] === "number" && stat[name] > 0) {
							stat[name]--;
						}
					}
				},
			},
			fengyin: {
				charlotte: true,
				inherit: "fengyin",
			},
		},
	},
	peshashen: {
		audio: 2,
		forced: true,
		trigger: { source: "dying" },
		logTarget: "player",
		filter(event, player) {
			return player !== event.player;
		},
		async content(event, trigger, player) {
			trigger.cancel();
			await event.targets[0].die(trigger);
			player.when({ global: ["phaseAfter", "phaseBefore"] }).step(async (event, trigger, player) => {
				player.removeSkill(event.name);
				if (event.triggername === "phaseAfter") {
					player.insertPhase();
				}
			});
		},
	},
};

export const translate = {
	pe_baiqi: "白起",
	pewuan: "武安",
	pewuan_info: "锁定技，你造成伤害后，你造成的伤害永久+1，且受到你伤害的角色本回合所有非锁定技失效，你对其使用牌无距离次数限制。",
	peshashen: "杀神",
	peshashen_info: "锁定技，当你令一名其他角色进入濒死状态时，其直接死亡然后你于本回合结束后执行一个额外的回合。",
};

export const characterTitle = {
	pe_baiqi: "大良造",
};

export const rank = "bp";

export const rarity = "rare";
