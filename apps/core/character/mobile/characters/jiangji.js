import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	jiangji: {
		sex: "male",
		group: "wei",
		hp: 3,
		skills: ["twjichou", "jilun"],
		img: "image/character/tw_jiangji.jpg",
		dieAudios: ["tw_jiangji"],
	},
};

export const skill = {
	//蒋济
	jilun: {
		audio: 2,
		trigger: { player: "damageEnd" },
		filter(event, player) {
			return player.hasSkill("twjichou", null, false, false);
		},
		async cost(event, trigger, player) {
			const num = Math.min(Math.max(1, player.getStorage("twjichou").length), 3);
			const list = get
				.inpileVCardList(info => {
					return info[0] == "basic" && !player.getStorage(event.skill).includes(info[2]);
				})
				.addArray(
					player
						.getStorage("twjichou")
						.filter(name => !player.getStorage(event.skill).includes(name))
						.map(name => ["锦囊", "", name])
				);
			const result = await player
				.chooseButton([`###${get.prompt(event.skill)}###摸${get.cnNumber(num)}张牌或者视为使用一张牌`, [[[num, `摸${get.cnNumber(num)}张牌`]], "tdnodes"], [list, "vcard"]])
				.set("filterButton", button => {
					const { player, numx } = get.event();
					const { link } = button;
					if (!Array.isArray(link)) {
						return true;
					}
					return (
						player.hasUseTarget({ name: link[2], nature: link[3] }) &&
						(get.type(link[2]) == "basic" ||
							game.countPlayer(current => {
								return player.canUse({ name: link[2], nature: link[3] }, current);
							}) <= numx)
					);
				})
				.set("ai", button => {
					const { player, numx } = get.event();
					const { link } = button;
					const val = numx > 2 ? Math.min(1.5, 1 + (numx - 2) * 0.1) : 1;
					if (Array.isArray(link)) {
						if (player.getUseValue({ name: link[2], nature: link[3] }) > 4 * val) {
							return 1;
						}
					}
					if (typeof link == "number") {
						return 1;
					}
					return 0;
				})
				.set("numx", num)
				.forResult();
			event.result = {
				bool: result?.bool,
				cost_data: result?.links,
			};
		},
		async content(event, trigger, player) {
			const { cost_data: links } = event;
			if (typeof links[0] == "number") {
				await player.draw(links[0]);
			} else {
				const card = get.autoViewAs({ name: links[0][2], nature: links[0][3], isCard: true });
				player.markAuto(event.name, [card.name]);
				await player.chooseUseTarget(card, true);
			}
		},
		marktext: "论",
		intro: { content: "已记录牌名：$" },
		onremove: true,
		ai: { combo: "twjichou" },
	},
};

export const translate = {
	jiangji: "蒋济",
	jilun: "机论",
	jilun_info: `当你受到伤害后，若你拥有技能${get.poptip("twjichou")}，你可以摸X张牌，或视为使用一张未被此技能记录过的基本牌或〖急筹①〗记录过且未被此技能记录过的合法目标数不大于X的普通锦囊牌并记录此牌（X为〖急筹①〗记录数且至少为1，至多为3）。`,
	"#jilun1": "树化建业，慎在民时。",
	"#jilun2": "推极利弊，当禁文巧之词。",
	"#jiangji:die": "洛水之誓，言犹在耳……咳咳咳……",
};

export const characterTitle = {
	jiangji: "盛魏昌杰",
};

export const rank = "bp";

export const rarity = "rare";
