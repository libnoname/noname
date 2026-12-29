import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	sp_ol_zhanghe: {
		sex: "male",
		group: "qun",
		hp: 4,
		skills: ["spolzhouxuan"],
	},
};

export const skill = {
	//新SP张郃
	spolzhouxuan: {
		audio: 2,
		trigger: { player: ["phaseDiscardBegin", "useCard", "phaseUseEnd"] },
		filter(event, player) {
			if (event.name == "phaseDiscard") {
				return player.countCards("h") && player.getExpansions("spolzhouxuan").length < 5;
			}
			return player.countExpansions("spolzhouxuan");
		},
		preHidden: true,
		async cost(event, trigger, player) {
			if (trigger.name != "phaseDiscard") {
				event.result = { bool: true };
			} else {
				event.result = await player
					.chooseCard("h", get.prompt(event.skill), [1, 5 - player.countExpansions(event.skill)], `将至多${get.cnNumber(5 - player.countExpansions(event.skill))}张手牌置于武将牌上`)
					.set("allowChooseAll", true)
					.set("ai", card => {
						const player = get.player();
						if (ui.selected.cards.length >= player.needsToDiscard()) {
							return 6 - get.value(card);
						}
						return 100 - get.useful(card);
					})
					.setHiddenSkill(event.skill)
					.forResult();
			}
		},
		async content(event, trigger, player) {
			if (trigger.name == "phaseDiscard") {
				const next = player.addToExpansion(event.cards, player, "give");
				next.gaintag.add(event.name);
				await next;
			} else if (trigger.name == "useCard") {
				await player.loseToDiscardpile(player.getExpansions(event.name).randomGet());
				let num = 1;
				if (!player.isMaxHandcard(true)) {
					num += player.countExpansions(event.name);
				}
				await player.draw(num);
			} else {
				await player.loseToDiscardpile(player.getExpansions(event.name));
			}
		},
		marktext: "旋",
		intro: {
			content: "expansion",
			markcount: "expansion",
		},
		onremove(player, skill) {
			const cards = player.getExpansions(skill);
			if (cards.length) {
				player.loseToDiscardpile(cards);
			}
		},
	},
};

export const translate = {
	sp_ol_zhanghe: "OLSP张郃",
	sp_ol_zhanghe_prefix: "OL|SP",
	spolzhouxuan: "周旋",
	spolzhouxuan_info: "①弃牌阶段开始时，你可将任意张手牌置于武将牌上，称为“旋”（你至多拥有五张“旋”）。②当你使用牌时，你随机将一张“旋”置入弃牌堆，然后摸一张牌（若你的手牌数不为全场唯一最多则额外摸X张牌，X为“旋”数）。③出牌阶段结束时，你将所有“旋”置入弃牌堆。",
	"#spolzhouxuan1": "详勘细察，洞若观火。",
	"#spolzhouxuan2": "知敌底细，方能百战百胜。",
	"#sp_ol_zhanghe:die": "我终究是看不透这人心……",
};

export const characterTitle = {
	sp_ol_zhanghe: "倾柱覆州",
};

export const rank = "bm";

export const rarity = "junk";
