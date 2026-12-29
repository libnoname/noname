import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	sp_bianfuren: {
		sex: "female",
		group: "wei",
		hp: 3,
		skills: ["spwanwei", "spyuejian"],
		names: "卞|null",
	},
};

export const skill = {
	spwanwei: {
		audio: 2,
		enable: "chooseToUse",
		round: 1,
		filter(event, player) {
			if (player.hp < 1) {
				return false;
			}
			if (event.type === "dying") {
				return event.dying !== player;
			}
			if (event.type !== "phase") {
				return false;
			}
			return game.hasPlayer(current => current !== player && current.isDamaged());
		},
		filterTarget(card, player, target) {
			if (_status.event.type === "dying") {
				return target === _status.event.dying;
			}
			return player !== target && target.isDamaged();
		},
		selectTarget() {
			if (_status.event.type === "dying") {
				return -1;
			}
			return 1;
		},
		prompt(event, player) {
			const num = player.getHp();
			if (event.type === "dying") {
				const target = event.dying;
				return `令${get.translation(target)}回复${Math.max(num + 1, 1 - target.hp)}点体力，然后你失去${num}点体力`;
			}
			return `令一名其他角色回复${num + 1}点体力（至少回复至1），然后你失去${num}点体力`;
		},
		manualConfirm: true,
		async content(event, trigger, player) {
			const target = event.targets[0];
			const num = player.getHp();
			await target.recover(Math.max(num + 1, 1 - target.hp));
			await player.loseHp(num);
		},
		ai: {
			save: true,
			skillTagFilter(player, tag, target) {
				return player !== target;
			},
			expose: 0.5,
			order: 6,
			result: {
				target(player, target) {
					if (get.attitude(player, target) < 4) {
						return 0;
					}
					if ((!player.hasSkill("spyuejian") || player.countCards("he") < 2) && !player.hasCards("hs", card => player.canSaveCard(card, player))) {
						return 0;
					}
					if (_status.event.type !== "dying") {
						const num = player.getHp();
						if (target.getDamagedHp() < 2) {
							return 0;
						}
						return Math.max(num + 1, 1 - target.hp);
					}
					return 1;
				},
			},
		},
	},
	spyuejian: {
		mod: {
			maxHandcardBase(player) {
				return player.maxHp;
			},
		},
		locked: false,
		audio: 2,
		trigger: { player: "dying" },
		filter(event, player) {
			return player.countCards("he") > 1;
		},
		async cost(event, trigger, player) {
			event.result = await player
				.chooseToDiscard("he", 2, get.prompt(event.skill), "弃置两张牌，然后回复1点体力", "chooseonly")
				.set("ai", card => 1 / Math.max(0.1, get.value(card)))
				.forResult();
		},
		async content(event, trigger, player) {
			await player.discard(event.cards);
			await player.recover();
		},
	},
};

export const translate = {
	sp_bianfuren_prefix: "手杀",
	sp_bianfuren: "手杀卞夫人",
	spwanwei: "挽危",
	spwanwei_info: "每轮累计限一次。①出牌阶段，你可选择一名其他角色。②当有其他角色处于濒死状态时。你可令该角色回复X+1点体力（至少回复至1），然后你失去X点体力。（X为你的体力值）",
	spyuejian: "约俭",
	spyuejian_info: "你的手牌上限基数等于你的体力上限。当你进入濒死状态时，你可以弃置两张牌，然后回复1点体力。",
	"#spwanwei1": "梁、沛之间，无子廉焉有今日？",
	"#spwanwei2": "汝兄弟皆为手足，何必苦苦相逼？",
	"#spyuejian1": "吾母仪天下，于节俭处当率先垂范。",
	"#spyuejian2": "取上为贪，取下为伪，妾则取其中者。",
	"#sp_bianfuren:die": "夫君，妾身终于要随您而去了……",
};

export const characterTitle = {
	sp_bianfuren: "内助贤后",
};

export const rank = "bm";

export const rarity = "junk";
