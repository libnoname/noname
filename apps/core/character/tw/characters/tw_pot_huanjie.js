import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	tw_pot_huanjie: {
		sex: "male",
		group: "wei",
		hp: 4,
		hujia: 1,
		skills: ["twpotgongmou", "potzhengshuo"],
		dieAudios: ["pot_huanjie"],
		tempname: ["pot_huanjie"],
	},
};

export const skill = {
	//势桓阶
	twpotgongmou: {
		audio: "potgongmou",
		trigger: { player: "phaseZhunbeiBegin" },
		filter(event, player) {
			return game.hasPlayer(target => {
				if (target == player || target.countCards("h") + player.countCards("h") == 0) {
					return false;
				}
				return true;
			});
		},
		async cost(event, trigger, player) {
			event.result = await player
				.chooseTarget("你可发动共谋，与1名其他角色交换手牌并获得技能", (card, player, target) => {
					if (target == player || target.countCards("h") + player.countCards("h") == 0) {
						if (target != player) {
							target.prompt("没牌交换", "fire");
						}
						return false;
					}
					return true;
				})
				.set("ai", target => {
					const player = get.player();
					return -get.attitude(player, target) * (target.countCards("h") - player.countCards("h"));
				})
				.forResult();
		},
		async content(event, trigger, player) {
			const target = event.targets[0];
			await player.swapHandcards(target);
			await player.draw(1);
			await player.addTempSkills(get.info(event.name).derivation[0]);
		},
		derivation: ["qice"],
		ai: {
			threaten: 3,
		},
	},
};

export const translate = {
	tw_pot_huanjie: "TW势桓阶",
	tw_pot_huanjie_prefix: "TW|势",
	twpotgongmou: "共谋",
	twpotgongmou_info: `准备阶段，你可以与一名其他角色交换手牌，若如此做，你摸一张牌且获得技能${get.poptip("qice")}至本回合结束。`,
};

export const characterTitle = {
	tw_pot_huanjie: "定计谋国",
};

export const rank = "bp";

export const rarity = "rare";
