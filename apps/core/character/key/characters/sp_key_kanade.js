import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	sp_key_kanade: {
		sex: "female",
		group: "key",
		hp: 3,
		skills: ["kanade_mapo", "kanade_benzhan"],
		names: "立华|奏",
	},
};

export const skill = {
	//立华奏
	kanade_mapo: {
		audio: 2,
		derivation: "mapodoufu",
		enable: "chooseToUse",
		viewAs: { name: "mapodoufu" },
		filterCard: { suit: "heart" },
		viewAsFilter(player) {
			return player.countCards("hes", { suit: "heart" }) > 0;
		},
		position: "hes",
		mod: {
			selectTarget(card, player, range) {
				if (card.name == "mapodoufu" && range[1] != -1) {
					range[1]++;
				}
			},
		},
		check(card) {
			let player = _status.event.player;
			if (
				game.countPlayer(current => {
					return player.canUse("mapodoufu", current) && get.effect(current, { name: "mapodoufu" }, player, player) > 0;
				}) > 1
			) {
				return 6 - get.value(card);
			}
			return 4 - get.value(card);
		},
	},
	kanade_benzhan: {
		audio: 3,
		trigger: { global: ["useCard", "respond"] },
		usable: 1,
		filter(event, player) {
			return Array.isArray(event.respondTo) && event.respondTo[0] != event.player && [event.respondTo[0], event.player].includes(player);
		},
		async cost(event, trigger, player) {
			event.type = get.type(trigger.card) == "basic";
			let prompt = event.type ? "令一名角色摸两张牌或弃置两张牌" : "令一名角色回复1点体力或对其造成1点伤害";
			event.result = await player
				.chooseTarget(get.prompt(event.skill), prompt)
				.set("ai", function (target) {
					let player = _status.event.player;
					if (_status.event.getParent().type) {
						let att = get.attitude(player, target);
						if (target.hasSkillTag("nogain")) {
							return -att;
						}
						if (target.countCards("he") == 1 && att < 0) {
							att /= 2;
						}
						return Math.abs(att) * (1 + 0.1 * Math.min(0, 5 - target.countCards("h")));
					}
					return Math.max(get.recoverEffect(target, player, player), get.damageEffect(target, player, player));
				})
				.forResult();
		},
		async content(event, trigger, player) {
			const type = get.type(trigger.card) == "basic";
			const target = event.targets[0];
			const trans = get.translation(target);
			let list;
			if (type) {
				if (!target.countCards("he")) {
					target.draw(2);
					player.addExpose(0.2);
					return;
				}
				list = ["令" + trans + "摸两张牌", "令" + trans + "弃置两张牌"];
			} else {
				if (target.isHealthy()) {
					target.damage();
					player.addExpose(0.2);
					return;
				}
				list = ["令" + trans + "回复1点体力", "对" + trans + "造成1点伤害"];
			}
			const result = await player
				.chooseControl()
				.set("choiceList", list)
				.set(
					"choice",
					(() => {
						if (type) {
							return get.attitude(player, target) > 0 ? 0 : 1;
						}
						return get.recoverEffect(target, player, player) > get.damageEffect(target, player, player) ? 0 : 1;
					})()
				)
				.set("ai", () => _status.event.choice)
				.forResult();
			player.addExpose(0.2);
			if (type) {
				if (result.index == 0) {
					await target.draw(2);
				} else {
					await target.chooseToDiscard(2, "he", true);
				}
			} else {
				if (result.index == 0) {
					await target.recover();
				} else {
					await target.damage();
				}
			}
		},
	},
};

export const translate = {
	sp_key_kanade: "SP立华奏",
	sp_key_kanade_prefix: "SP",
	kanade_mapo: "麻婆",
	kanade_mapo_info: "你可以将一张♥牌当做【麻婆豆腐】使用。你使用的【麻婆豆腐】可以多指定一个目标。",
	kanade_benzhan: "奔战",
	kanade_benzhan_info: "每回合限一次。当你使用或打出牌响应其他角色，或其他角色使用或打出牌响应你后，若此牌为：基本牌，你可令一名角色弃置两张牌或令一名角色摸两张牌；非基本牌，你可对一名角色造成1点伤害或令一名其他角色回复1点体力。",
	"#kanade_mapo1": "よくこの麻婆豆腐を前にぼーっとできるものね",
	"#kanade_mapo2": "…あたし、麻婆豆腐が好きなの？",
	"#kanade_benzhan1": "ガードスキル・ハンドソニック・バージョン２",
	"#kanade_benzhan2": "ガードスキル・ハンドソニック",
	"#kanade_benzhan3": "ハンドソニック",
	"#sp_key_kanade:die": "死ぬことなんで…あるの？",
};

export const rank = "s";

export const rarity = "legend";
