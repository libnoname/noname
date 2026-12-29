import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	ty_wangque: {
		sex: "male",
		group: "qun",
		hp: 3,
		skills: ["tydaifa", "tycangshen"],
		names: "null|null",
	},
};

export const skill = {
	tydaifa: {
		inherit: "tysiji",
		filter(event, player) {
			if (
				!game.hasPlayer2(current => {
					if (current === event.player) {
						return false;
					}
					if (
						current.hasHistory("lose", evt => {
							if (evt.type !== "gain") {
								return false;
							}
							const evtx = evt.getParent();
							if (evtx.giver || evtx.getParent().name === "gift") {
								return false;
							}
							const cards = evtx.getg(event.player);
							if (!cards.length) {
								return false;
							}
							const cards2 = evtx.getl(current).cards2;
							for (const card of cards2) {
								if (cards.includes(card)) {
									return true;
								}
							}
							return false;
						})
					) {
						return true;
					}
				})
			) {
				return false;
			}
			return (
				player.countCards("hes") &&
				player.canUse(
					{
						name: "sha",
						nature: "stab",
					},
					event.player,
					false
				)
			);
		},
	},
};

export const translate = {
	ty_wangque: "亡鹊",
	tydaifa: "待发",
	tydaifa_info: "其他角色回合结束时，若其本回合获得过除其外的角色的牌，你可以将一张牌当无距离限制的刺【杀】对其使用。",
};

export const characterTitle = {
	ty_wangque: "神鬼莫测",
};

export const characterIntro = {
	ty_wangque: "刘备率蜀汉雄狮伐吴，途经诸乡。沿途黎庶咸感其仁德之召，箪食壶浆，夹道以迎。刘备屯军修整之际，亦不缀微服私访，察民情、恤疾苦，每以温语慰问，布施恩泽于四方。一日夜阑人静，玄德公自外回营，行至幽深之处，忽逢数名刺客，皆头戴乌鹊之冠，身披轻捷之裳。骤然暴起，意图行刺。虽侍卫忠勇奋激，终因寡不敌众，难以抵挡。玄德公亦年岁已高，此刻难以匹敌。",
};

export const rank = "bp";

export const rarity = "rare";
