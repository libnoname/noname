import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	pe_zhonghui: {
		sex: "male",
		group: "wei",
		hp: 4,
		skills: ["zyquanji", "zypaiyi"],
		clans: ["颍川钟氏"],
	},
};

export const skill = {
	//战役篇国战将转身份
	//钟会
	zyquanji: {
		audio: "gzquanji",
		trigger: {
			player: "damageEnd",
			source: "damageSource",
		},
		frequent: true,
		filter(event, player, name) {
			if (name === "damageEnd") {
				return true;
			}
			const evt = event.getParent();
			if (evt.player !== player) {
				return false;
			}
			return evt.card && evt.type === "card" && evt.targets.length === 1;
		},
		async content(event, trigger, player) {
			await player.draw();
			const hs = player.getCards("he");
			if (!hs.length) {
				return;
			}
			const result = hs.length === 1 ? { bool: true, cards: hs } : await player.chooseCard("he", true, "选择一张牌作为“权”").forResult();
			if (result?.bool && result?.cards?.length) {
				const next = player.addToExpansion(result.cards, player, "give");
				next.gaintag.add(event.name);
				await next;
			}
		},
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
		locked: false,
		mod: {
			maxHandcard(player, num) {
				return num + player.getExpansions("zyquanji").length;
			},
		},
		ai: { notemp: true },
	},
	zypaiyi: {
		audio: "gzpaiyi",
		enable: "phaseUse",
		usable: 1,
		filter(event, player) {
			return player.getExpansions("zyquanji").length > 0;
		},
		chooseButton: {
			dialog(event, player) {
				return ui.create.dialog("排异", player.getExpansions("zyquanji"), "hidden");
			},
			backup(links, player) {
				return {
					audio: "gzpaiyi",
					filterTarget: true,
					filterCard() {
						return false;
					},
					selectCard: -1,
					card: links[0],
					delay: false,
					content: lib.skill.zypaiyi.contentx,
					ai: {
						order: 10,
						result: {
							target(player, target) {
								if (target !== player) {
									return 0;
								}
								if (player.getExpansions("zyquanji").length <= 1 || (player.needsToDiscard() && !player.getEquip("zhuge") && !player.hasSkill("new_paoxiao"))) {
									return 0;
								}
								return 1;
							},
						},
					},
				};
			},
			prompt() {
				return "请选择【排异】的目标";
			},
		},
		async contentx(event, trigger, player) {
			const { target } = event;
			const card = lib.skill.zypaiyi_backup.card;
			await player.loseToDiscardpile(card);
			const num = player.getExpansions("zyquanji").length;
			if (num > 0) {
				await target.draw(Math.min(7, num));
			}
			if (target.countCards("h") > player.countCards("h")) {
				await target.damage();
			}
		},
		ai: {
			order(item, player) {
				const num = player.getExpansions("zyquanji").length;
				if (num === 1) {
					return 8;
				}
				return 1;
			},
			result: {
				player: 1,
			},
			combo: "zyquanji",
		},
	},
};

export const translate = {
	pe_zhonghui: "战役篇钟会",
	pe_zhonghui_prefix: "战役篇",
	zyquanji: "权计",
	zyquanji_info: "①当你受到伤害后或使用牌对唯一目标造成伤害后，你可以摸一张牌并将一张牌置于武将上，称为“权”。②你的手牌上限+X（X为“权”数）。",
	zypaiyi: "排异",
	zypaiyi_backup: "排异",
	zypaiyi_info: "出牌阶段限一次。你可以移去一张“权”并令一名角色摸X张牌（X为“权”数，且至多为7），然后若其手牌数大于你，你对其造成1点伤害。",
	"#gzquanji1": "不露圭角，择时而发！",
	"#gzpaiyi1": "排斥异己，为王者必由之路！",
	"#gzpaiyi2": "非吾友，则必敌也！",
};

export const characterTitle = {
	//储备皮肤，暂未命名，先用别的
	pe_zhonghui: "桀骜的野心家",
};

export const rank = "bp";

export const rarity = "epic";
