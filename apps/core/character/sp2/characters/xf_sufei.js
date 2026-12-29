import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	xf_sufei: {
		sex: "male",
		group: "wu",
		hp: 4,
		skills: ["xinfu_lianpian"],
	},
};

export const skill = {
	xinfu_lianpian: {
		audio: 2,
		usable: 3,
		trigger: {
			player: "useCardToPlayered",
		},
		frequent: true,
		filter(event, player) {
			if (!event.targets?.length || event.getParent()?.triggeredTargets3.length > 1 || !event.isPhaseUsing(player)) {
				return false;
			}
			const evt = player.getLastUsed(1);
			if (!evt?.targets?.length || !evt.isPhaseUsing(player)) {
				return false;
			}
			for (let i = 0; i < event.targets.length; i++) {
				if (evt.targets.includes(event.targets[i])) {
					return true;
				}
			}
			return false;
		},
		async content(event, trigger, player) {
			const { cards } = await player.draw().forResult();
			if (!cards?.length) {
				return;
			}
			const card = cards[0];
			const ablers = player.getLastUsed(1)?.targets.slice(0) ?? [];
			for (let i = 0; i < ablers.length; i++) {
				if (ablers[i] == player || !trigger.targets.includes(ablers[i])) {
					ablers.splice(i--, 1);
				}
			}
			if (get.owner(card) == player && ablers.length) {
				const result = await player
					.chooseTarget({
						prompt: `联翩：是否将${get.translation(card)}交给其他角色`,
						filterTarget(card, player, target) {
							return get.event().ablers.includes(target) && target != player;
						},
						ai: target => 0,
					})
					.set("ablers", ablers)
					.forResult();
				if (result?.bool && result.targets?.length) {
					const target = result.targets[0];
					player.line(target);
					await player.give(card, target, true);
				}
			}
		},
		locked: false,
		mod: {
			aiOrder(player, card, num) {
				if (player.isPhaseUsing() && (!player.storage.counttrigger || !player.storage.counttrigger.xinfu_lianpian || player.storage.counttrigger.xinfu_lianpian < 3)) {
					const evt = player.getLastUsed();
					if (
						evt?.targets?.length &&
						evt.isPhaseUsing(player) &&
						game.hasPlayer(current => {
							return evt.targets.includes(current) && player.canUse(card, current) && get.effect(current, card, player, player) > 0;
						})
					) {
						return num + 10;
					}
				}
			},
		},
		ai: {
			effect: {
				player_use(card, player, target) {
					var evt = player.getLastUsed();
					if (evt && evt.targets.includes(target) && (!player.storage.counttrigger || !player.storage.counttrigger.xinfu_lianpian || player.storage.counttrigger.xinfu_lianpian < 3) && player.isPhaseUsing(player)) {
						return [1.5, 0];
					}
				},
			},
		},
	},
};

export const translate = {
	xf_sufei: "OL苏飞",
	xf_sufei_prefix: "OL",
	xinfu_lianpian: "联翩",
	xinfu_lianpian_info: "每回合限三次。当你于出牌阶段对一名角色连续使用牌时，你可以摸一张牌，然后可以将此牌交给该角色。",
	"#xinfu_lianpian1": "心无旁骛，断而敢行！",
	"#xinfu_lianpian2": "需持续投入，方有回报。",
	"#xf_sufei:die": "恐不能再与兴霸兄……并肩奋战了……",
};

export const characterTitle = {
	xf_sufei: "与子同袍",
};

export const rank = "bm";

export const rarity = "junk";
