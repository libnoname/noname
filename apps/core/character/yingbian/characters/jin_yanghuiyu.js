import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	jin_yanghuiyu: {
		sex: "female",
		group: "jin",
		hp: 3,
		skills: ["huirong", "ciwei", "caiyuan"],
		hasHiddenSkill: true,
	},
};

export const skill = {
	huirong: {
		audio: 2,
		trigger: { player: "showCharacterAfter" },
		filter(event, player) {
			return (
				event.toShow?.some(i => get.character(i).skills?.includes("huirong")) &&
				game.hasPlayer(target => {
					const num = target.countCards("h");
					return num > target.hp || num < Math.min(5, target.hp);
				})
			);
		},
		hiddenSkill: true,
		locked: true,
		async cost(event, trigger, player) {
			event.result = await player
				.chooseTarget(
					"请选择【慧容】的目标",
					"令一名角色将手牌数摸至/弃置至与其体力值相同（至多摸至五张）",
					(card, player, target) => {
						const num = target.countCards("h");
						return num > target.hp || num < Math.min(5, target.hp);
					},
					true
				)
				.set("ai", target => {
					const att = get.attitude(get.player(), target);
					const num = target.countCards("h");
					if (num > target.hp) {
						return -att * (num - target.hp);
					}
					return att * Math.max(0, Math.min(5, target.hp) - target.countCards("h"));
				})
				.forResult();
		},
		async content(event, trigger, player) {
			const {
				targets: [target],
			} = event;
			if (target.countCards("h") < target.hp) {
				await target.drawTo(Math.min(5, target.hp));
			} else if (target.countCards("h") > target.hp) {
				await target.chooseToDiscard("h", true, target.countCards("h") - target.hp, "allowChooseAll");
			}
		},
	},
	ciwei: {
		init: () => {
			game.addGlobalSkill("ciwei_ai");
		},
		onremove: () => {
			if (!game.hasPlayer(i => i.hasSkill("ciwei", null, null, false), true)) {
				game.removeGlobalSkill("ciwei_ai");
			}
		},
		audio: 2,
		trigger: { global: "useCard" },
		direct: true,
		preHidden: true,
		filter(event, player) {
			if (event.all_excluded || event.player === player || event.player !== _status.currentPhase || !player.hasCards("he")) {
				return false;
			}
			return event.player.getHistory("useCard").indexOf(event) === 1 && ["basic", "trick"].includes(get.type(event.card));
		},
		async content(event, trigger, player) {
			if (player !== game.me && !player.isOnline()) {
				await game.delayx();
			}
			const next = player
				.chooseToDiscard({
					prompt: get.prompt("ciwei", trigger.player),
					prompt2: `弃置一张牌，取消${get.translation(trigger.card)}的所有目标`,
					position: "he",
				})
				.set("ai", card => _status.event.goon / 1.4 - get.value(card))
				.set(
					"goon",
					(() => {
						if (!trigger.targets.length) {
							return -get.attitude(player, trigger.player);
						}
						let num = 0;
						for (const target of trigger.targets) {
							num -= get.effect(target, trigger.card, trigger.player, player);
						}
						return num;
					})()
				)
				.setHiddenSkill(event.name);
			next.logSkill = ["ciwei", trigger.player];
			const result = await next.forResult();
			if (!result.bool) {
				return;
			}
			trigger.targets.length = 0;
			trigger.all_excluded = true;
		},
	},
	ciwei_ai: {
		mod: {
			aiOrder(player, card, num) {
				if (
					player != _status.currentPhase ||
					player.getHistory("useCard").length > 1 ||
					!game.hasPlayer(function (current) {
						return current != player && (get.realAttitude || get.attitude)(current, player) < 0 && current.hasSkill("ciwei") && current.countCards("he") > 0;
					})
				) {
					return;
				}
				if (player.getHistory("useCard").length == 0) {
					if (["basic", "trick"].includes(get.type(card))) {
						return num + 10;
					}
					return;
				}
				if (!["basic", "trick"].includes(get.type(card))) {
					return num + 10;
				}
				if (!player._ciwei_temp) {
					player._ciwei_temp = true;
					num /= Math.max(1, player.getUseValue(card));
				}
				delete player._ciwei_temp;
				return num;
			},
		},
		trigger: { player: "dieAfter" },
		sourceSkill: "ciwei",
		filter() {
			return !game.hasPlayer(current => current.hasSkill("ciwei", null, null, false), true);
		},
		silent: true,
		forceDie: true,
		async content(_) {
			game.removeGlobalSkill("ciwei_ai");
		},
	},
	caiyuan: {
		audio: 2,
		trigger: { player: "phaseJieshuBegin" },
		forced: true,
		preHidden: true,
		filter(event, player) {
			if (player.phaseNumber <= 1) {
				return false;
			}
			const history1 = _status.globalHistory,
				history2 = player.actionHistory;
			for (let i = 0; i < Math.min(history1.length, history2.length); i++) {
				let i1 = history1.length - 1 - i,
					i2 = history2.length - 1 - i;
				if (i > 0 && history2[i2].isMe) {
					break;
				}
				if (history1[i1].changeHp.some(evt => evt.player == player && evt.num < 0)) {
					return false;
				}
			}
			return true;
		},
		async content(event, trigger, player) {
			await player.draw(2);
		},
	},
};

export const translate = {
	jin_yanghuiyu: "晋羊徽瑜",
	jin_yanghuiyu_prefix: "晋",
	huirong: "慧容",
	huirong_info: "隐匿技，锁定技。当你登场后，你令一名角色将手牌数摸至/弃至与体力值相同（至多摸至五张）。",
	ciwei: "慈威",
	ciwei_info: "一名角色于其回合内使用第二张牌时，若此牌为基本牌或普通锦囊牌，则你可以弃置一张牌，取消此牌的所有目标。",
	caiyuan: "才媛",
	caiyuan_info: "锁定技，结束阶段，若你于你的上一个回合结束后未扣减过体力，则你摸两张牌。",
	"#huirong1": "红尘洗练，慧容不改。",
	"#huirong2": "花貌易改，福惠长存。",
	"#ciwei1": "乃家乃邦，是则是效。",
	"#ciwei2": "其慈有威，不舒不暴。",
	"#caiyuan1": "柳絮轻舞，撷芳赋诗。",
	"#caiyuan2": "秀媛才德，知书达理。",
	"#jin_yanghuiyu:die": "韶华易老，佳容不再……",
};

export const characterTitle = {
	jin_yanghuiyu: "景献皇后",
};

export const rank = "b";

export const rarity = "epic";
