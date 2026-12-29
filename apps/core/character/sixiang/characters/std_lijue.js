import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	std_lijue: {
		sex: "male",
		group: "qun",
		hp: 5,
		skills: ["stdxiongsuan"],
	},
};

export const skill = {
	//李傕
	stdxiongsuan: {
		audio: "xinfu_langxi",
		trigger: { player: "phaseZhunbeiBegin" },
		filter(event, player) {
			return player.isMaxHp();
		},
		async cost(event, trigger, player) {
			event.result = await player
				.chooseTarget(
					"请选择【凶算】的目标",
					lib.translate.stdxiongsuan_info,
					(card, player, target) => {
						return target.getHp() == player.getHp();
					},
					[1, Infinity],
					true
				)
				.set("ai", target => {
					const player = get.event().player;
					return get.damageEffect(target, player, player);
				})
				.forResult();
		},
		locked: true,
		async content(event, trigger, player) {
			for (const i of event.targets) {
				await i.damage();
			}
		},
		ai: {
			effect: {
				target(card, player, target) {
					if (target.hp <= 1 || !target.hasFriend() || !_status.currentPhase || !get.tag(card, "damage")) {
						return;
					}
					let hp = target.hp - 1;
					if (
						game.hasPlayer(cur => {
							return cur.hp > hp;
						})
					) {
						return;
					}
					let ori = game.countPlayer(cur => {
							return cur.hp === hp + 1 && get.attitude(target, cur) <= 0;
						}),
						now = game.countPlayer(cur => {
							return cur.hp === hp && get.attitude(target, cur) <= 0;
						}),
						seat = 1,
						tar = _status.currentPhase.next;
					while (tar !== target) {
						if (get.attitude(target, tar) <= 0) {
							seat++;
						}
						tar = tar.next;
					}
					return [1, (2 * (now - ori)) / seat];
				},
			},
		},
	},
};

export const translate = {
	std_lijue: "标李傕",
	std_lijue_prefix: "标",
	stdxiongsuan: "凶算",
	stdxiongsuan_info: "锁定技，准备阶段，若你的体力值为全场最多，则你须对至少一名体力值等于你的角色各造成1点伤害。",
};

export const characterTitle = {
	std_lijue: "劫君掠玺",
};

export const rank = "bp";

export const rarity = "epic";
