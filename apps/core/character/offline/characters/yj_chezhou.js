import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	yj_chezhou: {
		sex: "male",
		group: "wei",
		hp: 6,
		skills: ["psanmou", "pstousuan"],
	},
};

export const skill = {
	// 车胄
	// 沟槽的秘密指定还在追我
	psanmou: {
		trigger: {
			player: "enterGame",
			global: "phaseBefore",
		},
		forced: true,
		filter(event, player) {
			return (event.name !== "phase" || game.phaseNumber === 0) && game.hasPlayer(target => target !== player);
		},
		async content(event, trigger, player) {
			const result = await player
				.chooseTarget(`暗谋：请暗中指定一名其他角色，然后你与其互相对对方使用牌无次数限制`, true, lib.filter.notMe)
				.set("ai", target => -get.attitude(get.player(), target))
				.set("animate", false)
				.forResult();
			if (result?.targets) {
				const target = result.targets[0];
				const skill = `${event.name}_effect`;
				player.addSkill(skill);
				player.updateStorage(skill, storage => storage.concat([target]).sortBySeat(), false);
				if (!player.storage[skill]) {
					player.storage[skill] = [];
				}
				player.storage[skill].add(target);
				player.storage[skill].sortBySeat();
				//我自己选的我自己会不知道？(doge)
				const func = (player, target, skill) => {
					player.markSkill(skill, null, null, true);
				};
				if (player === game.me) {
					func(player, target, skill);
				} else if (event.isOnline()) {
					player.send(func, player, target, skill);
				}
				target.addSkill(skill);
				target.updateStorage(skill, storage => storage.concat([player]).sortBySeat(), false);
			}
		},
		subSkill: {
			effect: {
				charlotte: true,
				onremove: true,
				intro: {
					content: "players",
				},
				mod: {
					cardUsableTarget(card, player, target) {
						if (player.getStorage("psanmou_effect").includes(target)) {
							return Infinity;
						}
					},
				},
			},
		},
	},
	pstousuan: {
		trigger: { global: "damageBegin1" },
		filter(event, player) {
			const skill = "psanmou_effect";
			if (!event.source) {
				return false;
			}
			if (event.source !== player && event.player !== player) {
				return false;
			}
			return event.source.getStorage(skill).includes(event.player) && !event.source.getRoundHistory("sourceDamage", evt => evt.player === player).length;
		},
		forced: true,
		async content(event, trigger, player) {
			trigger.num++;
			await player.draw(3);
			await player.removeSkills(event.name);
		},
		ai: {
			combo: "psanmou",
		},
	},
};

export const translate = {
	yj_chezhou: "车胄",
	psanmou: "暗谋",
	psanmou_info: "锁定技，游戏开始时，你暗中指定一名其他角色，你与其互相对对方使用牌无次数限制。",
	pstousuan: "偷算",
	pstousuan_info: `锁定技，若你/“暗谋”角色于本轮游戏中首次对其/对你造成伤害时，你令此伤害+1并摸三张牌，然后失去此技能。`,
};

export const characterTitle = {
	yj_chezhou: "反受其害",
};

export const rank = "c";

export const rarity = "junk";
