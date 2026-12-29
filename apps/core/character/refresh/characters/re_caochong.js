import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	re_caochong: {
		sex: "male",
		group: "wei",
		hp: 3,
		skills: ["rechengxiang", "renxin"],
	},
};

export const skill = {
	//不想突破可以不突破的界曹冲
	rechengxiang: {
		audio: 2,
		audioname2: { sxrm_caocao: "rechengxiang_sxrm_caocao", tw_sxrm_caocao: "rechengxiang_sxrm_caocao" },
		inherit: "chengxiang",
		async callback(event, trigger, player) {
			if (
				event.cards2?.length &&
				event.cards2
					.map(card => {
						return get.number(card);
					})
					.reduce((sum, num) => {
						return (sum += num);
					}, 0) == 13
			) {
				await player.link(false);
				await player.turnOver(false);
			}
		},
	},
};

export const translate = {
	re_caochong: "界曹冲",
	re_caochong_prefix: "界",
	rechengxiang: "称象",
	rechengxiang_info: "当你受到伤害后，你可以亮出牌堆顶的四张牌。然后获得其中任意数量点数之和不大于13的牌。若你得到的牌点数之和为13，你复原武将牌。",
	"#rechengxiang1": "冲有一法，可得其重。",
	"#rechengxiang2": "待我细细算来。",
	"#re_caochong:die": "父亲，兄长……",
	"#renxin_re_caochong1": "见死而不救，非仁者所为。",
	"#renxin_re_caochong2": "遇难而不援，非我之道也。",
};

export const characterTitle = {
	re_caochong: "仁爱的神童",
};

export const rank = "b";

export const rarity = "rare";
