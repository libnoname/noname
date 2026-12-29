import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	xf_tangzi: {
		sex: "male",
		group: "wei",
		hp: 4,
		skills: ["xinfu_xingzhao"],
	},
};

export const skill = {
	xz_xunxun: {
		filter(event, player) {
			const num = game.countPlayer(current => current.isDamaged());
			return num >= 1 && !player.hasSkill("xunxun");
		},
		audio: 2,
		trigger: {
			player: "phaseDrawBegin1",
		},
		//priority:10,
		async content(event, trigger, player) {
			const cards = get.cards(4);
			await game.cardsGotoOrdering(cards);
			const result = await player
				.chooseToMove({
					prompt: "恂恂：将两张牌置于牌堆顶",
					forced: true,
					list: [["牌堆顶", cards], ["牌堆底"]],
					processAI: list => {
						const cards = list[0][1].slice().sort((a, b) => get.value(b) - get.value(a));
						return [cards, cards.splice(2)];
					},
				})
				.set("filterMove", (from, to, moved) => {
					if (to === 1 && moved[1].length >= 2) {
						return false;
					}
					return true;
				})
				.set("filterOk", moved => moved[1].length === 2)
				.forResult();
			const top = result.moved[0];
			const bottom = result.moved[1];
			top.reverse();
			for (const card of top) {
				ui.cardPile.insertBefore(card, ui.cardPile.firstChild);
			}
			for (const card of bottom) {
				ui.cardPile.appendChild(card);
			}
			game.updateRoundNumber();
			await game.delayx();
		},
	},
	xinfu_xingzhao: {
		audio: 2,
		group: ["xz_xunxun", "xinfu_xingzhao2", "xinfu_xingzhao3"],
		trigger: {
			player: "loseAfter",
			global: ["equipAfter", "addJudgeAfter", "gainAfter", "loseAsyncAfter", "addToExpansionAfter"],
		},
		forced: true,
		filter(event, player) {
			if (game.countPlayer(current => current.isDamaged()) < 2) {
				return false;
			}
			const evt = event.getl(player);
			if (event.name === "equip" && event.player === player) {
				return true;
			}
			return evt && evt.es.length;
		},
		getIndex(event, player) {
			const evt = event.getl(player);
			if (event.name === "equip" && event.player === player && evt && evt.es.length) {
				return 2;
			}
			return 1;
		},
		async content(event, trigger, player) {
			await player.draw();
		},
		derivation: "xz_xunxun",
		mark: true,
		intro: {
			content(storage, player) {
				const num = game.countPlayer(current => current.isDamaged());
				let str = "<li>造成的伤害+1";
				if (num >= 1) {
					str = "<li>视为拥有技能“恂恂”";
				}
				if (num >= 2) {
					str += "<br><li>装备牌进入或离开你的装备区时摸一张牌";
				}
				if (num >= 3) {
					str += "<br><li>始终跳过弃牌阶段";
				}
				if (num >= 4) {
					str += "<br><li>造成的伤害+1";
				}
				return str;
			},
		},
	},
	xinfu_xingzhao2: {
		audio: "xinfu_xingzhao",
		sourceSkill: "xinfu_xingzhao",
		trigger: {
			player: ["phaseJudgeBefore", "phaseDiscardBefore"],
		},
		forced: true,
		filter(event, player) {
			const num = game.countPlayer(current => current.isDamaged());
			return num >= 3;
		},
		async content(event, trigger, player) {
			trigger.cancel();
			game.log(player, `跳过了${trigger.name === "phaseJudge" ? "判定" : "弃牌"}阶段`);
		},
	},
	xinfu_xingzhao3: {
		audio: "xinfu_xingzhao",
		sourceSkill: "xinfu_xingzhao",
		trigger: {
			source: "damageBegin1",
		},
		forced: true,
		filter(event, player) {
			const num = game.countPlayer(current => current.isDamaged());
			return num === 0 || num >= 4;
		},
		async content(event, trigger, player) {
			trigger.num++;
		},
	},
};

export const translate = {
	xf_tangzi: "唐咨",
	xz_xunxun: "恂恂",
	xz_xunxun_info: "摸牌阶段，你可以观看牌堆顶的四张牌，然后将其中的两张牌置于牌堆顶，并将其余的牌以任意顺序置于牌堆底。",
	xinfu_xingzhao: "兴棹",
	xinfu_xingzhao_info: `锁定技，若场上已受伤的角色数：≥1，你视为拥有技能${get.poptip("xz_xunxun")}；X≥2，有装备牌进入或离开你的装备区时，你摸一张牌；X≥3，判定阶段或弃牌阶段开始时，你跳过此阶段；为0或≥4，当你造成伤害时，此伤害+1。`,
	xinfu_xingzhao2: "兴棹",
	xinfu_xingzhao2_info: "",
	xinfu_xingzhao3: "兴棹",
	"#xinfu_xingzhao1": "拿些上好的木料来。",
	"#xinfu_xingzhao2": "精挑细选，方能成百年之计。",
	"#xz_xunxun1": "让我先探他一探。",
	"#xz_xunxun2": "船，也不是一天就能造出来的。",
	"#xf_tangzi:die": "偷工减料，要不得啊……",
};

export const characterTitle = {
	xf_tangzi: "工学之奇才",
};

export const rank = "bp";

export const rarity = "rare";
