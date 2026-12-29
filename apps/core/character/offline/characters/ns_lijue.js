import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	ns_lijue: {
		sex: "male",
		group: "qun",
		hp: 4,
		maxHp: 6,
		skills: ["nsfeixiong", "nscesuan"],
	},
};

export const skill = {
	nsfeixiong: {
		trigger: { player: "phaseUseBegin" },
		filter(event, player) {
			return player.hasCards("h") && game.hasPlayer(current => current !== player && player.canCompare(current));
		},
		async cost(event, trigger, player) {
			event.result = await player
				.chooseTarget({
					prompt: get.prompt2("nsfeixiong"),
					filterTarget(card, player, target) {
						return player !== target && player.canCompare(target);
					},
					ai(target) {
						const player = get.player();
						const hs = player.getCards("h").sort((a, b) => b.number - a.number);
						const ts = target.getCards("h").sort((a, b) => b.number - a.number);
						if (!hs.length || !ts.length) {
							return 0;
						}
						if (hs[0].number > ts[0].number) {
							return get.damageEffect(target, player, player);
						}
						return 0;
					},
				})
				.forResult();
		},
		async content(event, trigger, player) {
			const target = event.targets[0];
			if (get.mode() !== "identity" || player.identity !== "nei") {
				player.addExpose(0.2);
			}
			const compareResult = await player.chooseToCompare(target).forResult();
			if (compareResult.tie) {
				return;
			}
			const damaged = compareResult.bool ? target : player;
			const source = compareResult.bool ? player : target;
			await damaged.damage({ source });
		},
	},
	nscesuan: {
		trigger: { player: "damageBegin3" },
		forced: true,
		async content(event, trigger, player) {
			trigger.cancel();
			const loseEvent = player.loseMaxHp();
			await loseEvent;
			if (loseEvent.loseHp) {
				await player.draw();
			}
		},
		ai: {
			neg: true,
			filterDamage: true,
			skillTagFilter(player, tag, arg) {
				if (tag !== "filterDamage" || !arg?.player) {
					return;
				}
				if (arg.player.hasSkillTag("jueqing", false, player)) {
					return false;
				}
			},
		},
	},
};

export const translate = {
	ns_lijue: "SP李傕",
	ns_lijue_prefix: "SP",
	nsfeixiong: "飞熊",
	nsfeixiong_info: "出牌阶段开始时，你可以和一名其他角色拼点。赢的角色对没赢的角色造成1点伤害。",
	nscesuan: "策算",
	nscesuan_info: "锁定技，当你受到伤害时，你防止此伤害并失去1点体力上限。若你因以此法失去体力上限导致体力值减少，则你摸一张牌。",
	"#ns_lijue:die": "若无内讧，也不至如此……",
};

export const characterTitle = {
	ns_lijue: "狼噬火踪",
};

export const rank = "bm";

export const rarity = "rare";
