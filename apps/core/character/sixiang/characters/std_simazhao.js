import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	std_simazhao: {
		sex: "male",
		group: "wei",
		hp: 4,
		skills: ["stdzhaoxin"],
		names: "司马|昭",
	},
};

export const skill = {
	//司马昭
	stdzhaoxin: {
		audio: "xinfu_zhaoxin",
		trigger: { player: "phaseZhunbeiBegin" },
		filter(event, player) {
			return player.countCards("h");
		},
		forced: true,
		async content(event, trigger, player) {
			const hs = player.getCards("h");
			if (!hs.length) {
				return;
			}
			await player.showCards(hs, `${get.translation(player)}发动了【${get.translation(event.name)}】`);
			const blacks = hs.filter(card => get.color(card) === "black").length;
			const reds = hs.filter(card => get.color(card) === "red").length;
			if (blacks !== reds) {
				return;
			}
			const result = await player
				.chooseTarget({
					forced: true,
					prompt: "昭心：是否对一名角色造成1点伤害？",
					ai(target) {
						const player = get.player();
						return get.damageEffect(target, player, player);
					},
				})
				.forResult();
			if (result?.bool && result?.targets?.length) {
				await result.targets[0].damage();
			}
		},
	},
};

export const translate = {
	std_simazhao: "标司马昭",
	std_simazhao_prefix: "标",
	stdzhaoxin: "昭心",
	stdzhaoxin_info: "锁定技，准备阶段，你展示所有手牌，若两种颜色的牌数相同，你对一名角色造成1点伤害。",
};

export const characterTitle = {
	std_simazhao: "权倾朝野",
};

export const rank = "b";

export const rarity = "rare";
