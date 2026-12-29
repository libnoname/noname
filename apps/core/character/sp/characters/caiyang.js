import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	caiyang: {
		sex: "male",
		group: "qun",
		hp: 1,
		skills: ["yinka", "zhuishe"],
		isAiForbidden: true,
		isUnseen: true,
	},
};

export const skill = {
	//蔡阳新技能
	zhuishe: {
		mod: {
			cardUsable(card, player, num) {
				if (card.name == "sha") {
					return num + 1;
				}
			},
		},
	},
	//蔡阳
	yinka: {
		trigger: { player: ["drawBegin", "judgeBegin"] },
		direct: true,
		filter() {
			return ui.cardPile.childNodes.length > 0;
		},
		async content(event, trigger, player) {
			const result = await player.chooseButton(["印卡：请选择要置于牌堆" + (trigger.bottom ? "底" : "顶") + "的牌（先选择的在上）", Array.from(ui.cardPile.childNodes)], [1, trigger.num || 1]).forResult();
			if (result.bool) {
				while (result.links.length) {
					if (trigger.bottom) {
						const card = result.links.shift();
						ui.cardPile.removeChild(card);
						ui.cardPile.appendChild(card);
					} else {
						const card = result.links.pop();
						ui.cardPile.removeChild(card);
						ui.cardPile.insertBefore(card, ui.cardPile.firstChild);
					}
				}
			}
		},
		ai: { isLuckyStar: true },
	},
};

export const translate = {
	caiyang: "蔡阳",
	yinka: "印卡",
	zhuishe: "追摄",
	zhuishe_info: "锁定技，你使用【杀】的次数上限+1。",
};

export const characterTitle = {
	caiyang: "一据千里",
};

export const characterIntro = {
	caiyang: "蔡阳（？－201年），又作蔡扬，东汉丞相曹操部下武将，汝南太守。于建安六年（201）奉曹操之命攻击与刘备联合的汝南贼龚都等人，兵败被刘备所杀。明代小说《三国演义》改编为“云长擂鼓斩蔡阳”。",
};

export const rank = "c";

export const rarity = "junk";
