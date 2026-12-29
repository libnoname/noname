import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	ol_zhangchangpu: {
		sex: "female",
		group: "wei",
		hp: 3,
		skills: ["yanjiao", "olxingshen"],
		dieAudios: ["zhangchangpu"],
	},
};

export const skill = {
	olxingshen: {
		trigger: { player: "damageEnd" },
		frequent: true,
		audio: "xingshen",
		async content(event, trigger, player) {
			const next = player.draw();
			if (get.isLuckyStar(player) || Math.random() < 0.5) {
				next.num = 2;
			}
			const num = player.countMark("olxingshen");
			if (num < 6) {
				player.addMark("olxingshen", Math.min(6 - num, player.getDamagedHp()), false);
			}
			await next;
		},
		intro: {
			content: "下一次发动〖严教〗时多展示X张牌",
		},
	},
};

export const translate = {
	ol_zhangchangpu: "OL张昌蒲",
	ol_zhangchangpu_prefix: "OL",
	olxingshen: "省身",
	olxingshen_info: `当你受到伤害后，你可以随机摸至多两张牌。若如此做，你获得X个“省”，且下一次发动${get.poptip("yanjiao")}展示牌时移去所有“省”并多展示等量的牌。（X为你已损失的体力值，且你至多拥有6个“省”）。`,
};

export const characterTitle = {
	ol_zhangchangpu: "省身明德",
};

export const rank = "bp";

export const rarity = "epic";
