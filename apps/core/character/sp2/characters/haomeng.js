import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	haomeng: {
		sex: "male",
		group: "qun",
		hp: 7,
		skills: ["xiongmang"],
	},
};

export const skill = {
	//郝萌
	xiongmang: {
		audio: 2,
		enable: "chooseToUse",
		viewAs: { name: "sha" },
		viewAsFilter(player) {
			return player.hasCards("hs");
		},
		selectCard() {
			return [1, 4];
		},
		selectTarget() {
			const card = get.card();
			const player = get.player();
			if (card === undefined) {
				return;
			}
			const range = [1, Math.max(1, ui.selected.cards.length)];
			game.checkMod(card, player, range, "selectTarget", player);
			return range;
		},
		complexCard: true,
		filterCard(card) {
			if (!ui.selected.cards.length) {
				return true;
			}
			const suit = get.suit(card);
			for (const i of ui.selected.cards) {
				if (get.suit(i) === suit) {
					return false;
				}
			}
			return true;
		},
		filterOk() {
			if (!ui.selected.targets.length) {
				return false;
			}
			const card = get.card();
			const player = get.player();
			if (card === undefined) {
				return;
			}
			const range = [1, Math.max(1, ui.selected.cards.length)];
			game.checkMod(card, player, range, "selectTarget", player);
			return (range[0] <= ui.selected.targets.length && range[1] >= ui.selected.targets.length) || range[0] === -1;
		},
		check(card) {
			const player = _status.event.player;
			card = get.autoViewAs({ name: "sha" }, ui.selected.cards.concat(card));
			if (game.countPlayer(current => (_status.event.filterTarget || lib.filter.filterTarget)(card, player, current) && get.effect_use(current, card, player, player) > 0) <= ui.selected.cards.length) {
				return 0;
			}
			return 5 - get.value(card);
		},
		position: "hs",
		onuse(links, player) {
			player.addTempSkill("xiongmang_effect");
		},
		ai: {
			order: () => get.order({ name: "sha" }) + 0.2,
			respondSha: true,
			skillTagFilter(player, tag, arg) {
				return player.hasCards("hs");
			},
		},
		subSkill: {
			effect: {
				charlotte: true,
				trigger: { player: "useCardAfter" },
				filter(event, player) {
					return event.skill === "xiongmang";
				},
				forced: true,
				popup: false,
				async content(event, trigger, player) {
					if (!game.getGlobalHistory("changeHp", evt => evt.getParent().name === "damage" && evt.getParent().card && evt.getParent().card === trigger.card).length) {
						await player.loseMaxHp();
					} else {
						player.addTempSkill("xiongmang_more", ["phaseChange", "phaseAfter"]);
						player.addMark("xiongmang_more", 1, false);
					}
				},
			},
			more: {
				charlotte: true,
				onremove: true,
				mod: {
					cardUsable(card, player, num) {
						if (card.name == "sha") {
							return num + player.countMark("xiongmang_more");
						}
					},
				},
				intro: { content: "使用【杀】的额定次数+#" },
			},
		},
	},
};

export const translate = {
	haomeng: "郝萌",
	xiongmang: "雄莽",
	xiongmang_info: "你可将任意张花色各不相同的手牌当做目标数上限为X的【杀】使用（X为此【杀】对应的实体牌数）。此【杀】使用结算结束后，若此牌造成过/未造成过伤害，则你本阶段使用【杀】的额定次数+1/减1点体力上限。",
	"#xiongmang1": "力逮千军，唯武为雄！",
	"#xiongmang2": "莽行沙场，乱世称雄！",
	"#haomeng:die": "曹性，汝欲反我不成？",
};

export const characterTitle = {
	haomeng: "悖虎之伥",
};

export const characterIntro = {
	haomeng: "郝萌（？－196年），东汉末年吕布帐下名将。建安元年（196年），郝萌在袁术的怂恿下反叛吕布，曾一度打得吕布躲入厕所。后来，被吕布部将高顺所阻，其部将曹性临阵反叛，最终被高顺所杀。在小说《三国演义》中，吕布被围下邳时，郝萌护送许汜王楷回城时，被张飞擒获，被曹操所杀。",
};

export const rank = "bm";

export const rarity = "rare";
