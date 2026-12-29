import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	std_huangchong: {
		sex: "male",
		group: "shu",
		hp: 3,
		skills: ["stdjuxian", "stdlijun"],
	},
};

export const skill = {
	//黄崇
	stdjuxian: {
		trigger: { global: "gainBefore" },
		filter(event, player) {
			return event.player != player && event.cards.some(card => get.owner(card) == player && "he".includes(get.position(card)));
		},
		forced: true,
		async content(event, trigger, player) {
			trigger.cancel();
		},
		mod: {
			cardGiftable(card, player, target) {
				if (player != target && get.type(card, null, false) != "equip") {
					return false;
				}
			},
		},
		ai: {
			effect: {
				target(card, player, target) {
					if (card.name == "shunshou") {
						return "zeroplayertarget";
					}
				},
			},
		},
	},
	stdlijun: {
		trigger: { player: "phaseZhunbeiBegin" },
		filter(event, player) {
			return game.hasPlayer(target => target.countCards("h"));
		},
		async cost(event, trigger, player) {
			event.result = await player
				.chooseTarget(get.prompt2(event.skill), [1, player.getHp()], (card, player, target) => {
					return target.countCards("h");
				})
				.set("ai", target => {
					const player = get.player(),
						att = get.attitude(player, target);
					if (att > 0) {
						return target.countCards("h", card => target.hasValueTarget(card, true, false));
					}
					return true;
				})
				.forResult();
		},
		async content(event, trigger, player) {
			const { targets } = event;
			for (const target of targets.sortBySeat()) {
				const result = await player.choosePlayerCard(target, `励军：请展示${get.translation(target)}一张手牌`, "h", true).forResult();
				if (result?.cards?.length) {
					const card = result.cards[0];
					await player.showCards([card], `${get.translation(target)}被展示的牌`);
					let resultx;
					if (target.hasUseTarget(card, true, false)) {
						resultx = await target.chooseUseTarget(`励军：使用${get.translation(card)}或者取消并弃置之`, card, false).forResult();
					} else {
						resultx = { bool: false };
					}
					if (!resultx.bool) {
						await target.modedDiscard(card);
					}
				}
			}
		},
	},
};

export const translate = {
	std_huangchong: "标黄崇",
	std_huangchong_prefix: "标",
	stdjuxian: "据险",
	stdlijun: "励军",
	stdjuxian_info: "锁定技，当其他角色获得你的牌时，你防止之。",
	stdlijun_info: "准备阶段，你展示至多X名的角色的各一张手牌，然后被以此法展示牌的角色依次选择一项：1.使用以此法展示的牌；2.弃置以此法展示的牌（X为你的体力值）。",
};

export const characterTitle = {
	std_huangchong: "星陨绵竹",
};

export const rank = "bm";

export const rarity = "rare";
