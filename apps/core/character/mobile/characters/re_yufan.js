import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	re_yufan: {
		sex: "male",
		group: "wu",
		hp: 3,
		skills: ["zhiyan", "rezongxuan"],
	},
};

export const skill = {
	//虞翻
	rezongxuan: {
		inherit: "zongxuan",
		group: "rezongxuan_place",
	},
	rezongxuan_place: {
		audio: "rezongxuan",
		enable: "phaseUse",
		usable: 1,
		sourceSkill: "rezongxuan",
		async content(event, trigger, player) {
			await player.draw();
			const result = await player.chooseCard("he", true, "将一张牌置于牌堆顶").forResult();
			if (result && result.cards) {
				const card = result.cards[0];
				await player.lose(result.cards, ui.cardPile, "insert");
				game.log(player, "将", get.position(card) == "h" ? "一张牌" : card, "置于牌堆顶");
				game.broadcastAll(function (player) {
					var cardx = ui.create.card();
					cardx.classList.add("infohidden");
					cardx.classList.add("infoflip");
					player.$throw(cardx, 1000, "nobroadcast");
				}, player);
			}
		},
		ai: {
			order: 1,
			result: { player: 1 },
		},
	},
};

export const translate = {
	re_yufan: "手杀界虞翻",
	re_yufan_prefix: "手杀界",
	rezongxuan: "纵玄",
	rezongxuan_place: "纵玄",
	rezongxuan_info: "当你的牌因弃置而进入弃牌堆后，你可以将其中任意张牌以任意顺序置于牌堆顶。出牌阶段限一次，你可以摸一张牌，然后将一张牌置于牌堆顶。",
	"#rezongxuan1": "凡夫俗子，怎识得卦象玄妙？",
	"#rezongxuan2": "微妙玄通，深不可识。",
	"#re_yufan:die": "唉，主公不能容我……",
	"#zhiyan_re_yufan1": "失忠于信，何以侍君！",
	"#zhiyan_re_yufan2": "恕臣耿直，犯言谏正！",
};

export const characterTitle = {
	re_yufan: "狂直之士",
};

export const rank = "bm";

export const rarity = "epic";
