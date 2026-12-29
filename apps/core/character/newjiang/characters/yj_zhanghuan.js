import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	yj_zhanghuan: {
		sex: "male",
		group: "qun",
		hp: 4,
		skills: ["dcyiju", "dcshuguo"],
	},
};

export const skill = {
	//张奂
	dcyiju: {
		audio: 2,
		trigger: { target: "useCardToPlayered" },
		forced: true,
		filter(event, player) {
			return event.player != player && event.targets.length == 1 && player.countDiscardableCards(player, "he");
		},
		async content(event, trigger, player) {
			await player.chooseToDiscard(`义拒：请弃置一张牌`, "he", true).set("ai", card => {
				const player = get.player();
				if (player.hasSkill("dcshuguo", null, false, false)) {
					return Math.max(...game.filterPlayer2(target => player.canUse(card, target, true, false)).map(target => get.effect_use(target, card, player, player)));
				}
				return 6 - get.value(card);
			});
		},
		ai: {
			neg: true,
			combo: "dcshuguo",
		},
	},
	dcshuguo: {
		audio: 2,
		trigger: { global: "phaseEnd" },
		filter(event, player) {
			return game.hasGlobalHistory("cardMove", evt => {
				if (evt.type !== "discard") {
					return false;
				}
				return evt.cards2.someInD("d");
			});
		},
		async content(event, trigger, player) {
			const cards = [],
				cards2 = [];
			game.checkGlobalHistory("cardMove", evt => {
				if (evt.type !== "discard") {
					return false;
				}
				const cardsx = evt.cards2.filterInD("d");
				if (cardsx.length) {
					cards.addArray(cardsx);
					if (evt.player !== player) {
						cards2.addArray(cardsx);
					}
				}
			});
			const goon = () => cards.some(card => player.hasUseTarget(card) && get.position(card) == "d");
			while (goon()) {
				const result = await player
					.chooseButton([
						"戍国：请选择要使用的牌",
						[
							cards.map(card => [
								card,
								(() => {
									return cards2.includes(card) ? "其他角色" : "";
								})(),
							]),
							(item, type, position, noclick, node) => {
								node = ui.create.buttonPresets.card(item[0], type, position, noclick);
								game.createButtonCardsetion(item[1], node);
								return node;
							},
						],
					])
					.set("filterButton", button => {
						return get.event().canUse.includes(button.link);
					})
					.set("ai", button => {
						return get.player().getUseValue(button.link);
					})
					.set(
						"canUse",
						cards.filter(card => player.hasUseTarget(card) && get.position(card) == "d")
					)
					.forResult();
				if (result?.bool && result.links?.length) {
					const card = result.links[0];
					cards.remove(card);
					await player.chooseUseTarget(card, true);
					if (cards2.includes(card)) {
						break;
					}
				} else {
					break;
				}
			}
			if (!player.isMaxHandcard(true)) {
				await player.draw(Math.min(cards.length, 5));
			}
		},
	},
};

export const translate = {
	yj_zhanghuan: "新杀张奂",
	yj_zhanghuan_prefix: "新杀",
	dcyiju: "义拒",
	dcyiju_info: "锁定技，其他角色使用牌指定你为唯一目标后，你弃置一张牌。",
	dcshuguo: "戍国",
	dcshuguo_info: "每回合结束时，你可以依次使用本回合因弃置而置入弃牌堆的牌直到你使用了其他角色弃置的牌。若你的手牌数不为全场唯一最多，每有一张本回合弃置的牌没有使用，你摸一张牌（至多摸5）。",
	"#dcyiju1": "公欲以子之腐鼠而饲我邪？",
	"#dcyiju2": "绢帛染了脂血，恐污了清白。",
	"#dcshuguo1": "大丈夫处世，当为国家立功边境。",
	"#dcshuguo2": "但教一息尚存，必横长槊于阴山！",
	"#yj_zhanghuan:die": "通塞命也，始终常也。",
};

export const characterTitle = {
	yj_zhanghuan: "正身洁己",
};

export const rank = "bp";

export const rarity = "epic";
