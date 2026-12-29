import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	xf_huangquan: {
		sex: "male",
		group: "shu",
		hp: 3,
		skills: ["xinfu_dianhu", "xinfu_jianji"],
	},
};

export const skill = {
	xinfu_dianhu: {
		audio: 2,
		trigger: {
			global: "phaseBefore",
			player: "enterGame",
		},
		locked: true,
		filter(event, player) {
			return game.hasPlayer(current => current != player) && (event.name != "phase" || game.phaseNumber == 0);
		},
		async cost(event, trigger, player) {
			event.result = await player
				.chooseTarget("选择【点虎】的目标", lib.translate.xinfu_dianhu_info, true, function (card, player, target) {
					return target != player;
				})
				.set("ai", function (target) {
					var att = get.attitude(_status.event.player, target);
					if (att < 0) {
						return -att + 3;
					}
					return Math.random();
				})
				.forResult();
		},
		async content(event, trigger, player) {
			const target = event.targets[0];
			game.log(target, "成为了", "【点虎】", "的目标");
			if (get.mode() != "identity" || player.identity != "nei") {
				player.addExpose(0.25);
			}
			target.addSkill("xinfu_dianhu_effect");
			target.markAuto("xinfu_dianhu_effect", player);
		},
		subSkill: {
			effect: {
				intro: {
					content: "当你受到来自$的伤害或回复体力后，其摸一张牌",
				},
				trigger: {
					player: ["damageEnd", "recoverEnd"],
				},
				charlotte: true,
				forceDie: true,
				filter(event, player) {
					const targets = player.getStorage("xinfu_dianhu_effect");
					if (targets?.length) {
						if (event.name == "damage") {
							return event.source?.isIn() && targets.includes(event.source);
						}
						return targets.some(target => target.isIn());
					}
				},
				async cost(event, trigger, player) {
					const targets = player.getStorage(event.skill);
					for (const target of targets.sortBySeat(_status.currentPhase)) {
						if (!target.isIn() || (trigger.name == "damage" && target != trigger.source)) {
							continue;
						}
						await target.useSkill(event.skill, [player]);
					}
				},
				async content(event, trigger, player) {
					await player.draw();
				},
			},
		},
	},
	xinfu_dianhu2: {
		mark: "character",
		intro: {
			content: "当你受到来自$的伤害或回复体力后，$摸一张牌",
		},
		nopop: true,
		trigger: {
			player: ["damageEnd", "recoverEnd"],
		},
		forced: true,
		popup: false,
		charlotte: true,
		sourceSkill: "xinfu_dianhu",
		filter(event, player) {
			const target = player.storage.xinfu_dianhu2;
			if (!target?.isIn()) {
				return false;
			}
			if (event.name !== "damage") {
				return true;
			}
			return event.source === target;
		},
		async content(event, trigger, player) {
			const target = player.storage.xinfu_dianhu2;
			target.logSkill("xinfu_dianhu");
			await target.draw();
		},
		onremove: true,
	},
	xinfu_jianji: {
		audio: 2,
		enable: "phaseUse",
		usable: 1,
		filterTarget(card, player, target) {
			return target !== player;
		},
		async content(event, trigger, player) {
			const { target } = event;
			const { cards } = await target.draw().forResult();
			const card = cards?.[0];
			if (!card || !game.hasPlayer(current => target.canUse(card, current)) || get.owner(card) !== target) {
				return;
			}
			await target.chooseToUse({
				prompt: `是否使用${get.translation(card)}？`,
				filterCard: cardx => cardx === _status.event.cardx,
				cardx: card,
			});
		},
		ai: {
			order: 7.5,
			result: {
				target: 1,
			},
		},
	},
};

export const translate = {
	xf_huangquan: "OL黄权",
	xf_huangquan_prefix: "OL",
	xinfu_dianhu: "点虎",
	xinfu_dianhu_info: "锁定技，游戏开始时，你选择一名其他角色。当其受到来自你的伤害后或回复体力后，你摸一张牌。",
	xinfu_dianhu2: "点虎",
	xinfu_dianhu2_info: "",
	xinfu_jianji: "谏计",
	xinfu_jianji_info: "出牌阶段限一次，你可以令一名其他角色摸一张牌。然后该角色可以使用此牌。",
	"#xinfu_dianhu1": "就用你，给我军祭旗！",
	"#xinfu_dianhu2": "预则立，不预则废！",
	"#xinfu_jianji1": "密计交于将军，可解燃眉之困。",
	"#xinfu_jianji2": "锦上添花，不如雪中送炭。",
	"#xf_huangquan:die": "魏王厚待于我，降魏又有何错？",
};

export const characterTitle = {
	xf_huangquan: "道绝殊途",
};

export const rank = "bm";

export const rarity = "rare";
