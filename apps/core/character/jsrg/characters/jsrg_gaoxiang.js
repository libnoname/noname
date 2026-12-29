import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	jsrg_gaoxiang: {
		sex: "male",
		group: "shu",
		hp: 4,
		skills: ["jsrgchiying"],
		dieAudios: ["gaoxiang"],
	},
};

export const skill = {
	jsrgchiying: {
		audio: "dcchiying",
		enable: "phaseUse",
		usable: 1,
		filterTarget: true,
		async content(event, trigger, player) {
			const target = event.target;
			const targets = game.filterPlayer(current => target.inRange(current) && current != player).sortBySeat(player);
			if (!targets.length) {
				return;
			}
			while (targets.length) {
				const current = targets.shift();
				if (current.countCards("he")) {
					await current.chooseToDiscard("驰应：请弃置一张牌", "he", true);
				}
			}
			let cards = [];
			game.getGlobalHistory("cardMove", evt => {
				if (evt.getParent(3) == event) {
					cards.addArray(evt.cards.filter(card => get.type(card) == "basic"));
				}
			});
			if (cards.length <= target.getHp()) {
				cards = cards.filterInD("d");
				if (cards.length) {
					await target.gain(cards, "gain2");
				}
			}
		},
		ai: {
			order: 6,
			result: {
				player(player, target) {
					const targets = game.filterPlayer(current => target.inRange(current) && current != player);
					let eff = 0;
					for (const targetx of targets) {
						let effx = get.effect(targetx, { name: "guohe_copy2" }, targetx, player);
						eff += effx;
					}
					return eff;
				},
				target(player, target) {
					return (
						(game.countPlayer(current => {
							return current !== player && target.inRange(current) && current.countCards("h");
						}) /
							2) *
						get.effect(target, { name: "draw" }, target, target)
					);
				},
			},
		},
	},
};

export const translate = {
	jsrg_gaoxiang: "合高翔",
	jsrg_gaoxiang_prefix: "合",
	jsrgchiying: "驰应",
	jsrgchiying_info: "出牌阶段限一次。你可以选择一名角色，令其攻击范围内的其他角色依次弃置一张牌。若以此法弃置的基本牌数不大于其体力值，其获得这些基本牌。",
};

export const characterTitle = {
	jsrg_gaoxiang: "玄乡侯",
};

export const rank = "bp";

export const rarity = "rare";
