import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	re_xunyou: {
		sex: "male",
		group: "wei",
		hp: 3,
		skills: ["reqice", "rezhiyu"],
		clans: ["颍川荀氏"],
	},
};

export const skill = {
	// 界荀攸
	reqice: {
		audio: 2,
		enable: "phaseUse",
		usable(skill, player) {
			return player.countMark("reqice_mark") + 1;
		},
		filter(event, player) {
			const hs = player.getCards("h");
			if (!hs.length) {
				return false;
			}
			if (
				hs.some(card => {
					const mod2 = game.checkMod(card, player, "unchanged", "cardEnabled2", player);
					return mod2 === false;
				})
			) {
				return false;
			}
			return lib.inpile.some(name => {
				if (get.type(name) != "trick") {
					return false;
				}
				const card = get.autoViewAs({ name }, hs);
				return event.filterCard(card, player, event);
			});
		},
		chooseButton: {
			dialog(event, player) {
				var list = [];
				for (var i = 0; i < lib.inpile.length; i++) {
					if (get.type(lib.inpile[i]) == "trick") {
						list.push(["锦囊", "", lib.inpile[i]]);
					}
				}
				return ui.create.dialog(get.translation("reqice"), [list, "vcard"]);
			},
			filter(button, player) {
				const event = _status.event.getParent(),
					card = get.autoViewAs(
						{
							name: button.link[2],
						},
						player.getCards("h")
					);
				return event.filterCard(card, player, event);
			},
			check(button) {
				var player = _status.event.player;
				var effect = player.getUseValue(button.link[2]);
				if (player.countCards("hs", button.link[2]) > 0) {
					return 0;
				}
				if ((player.getStat("skill").reqice || 0) < player.countMark("reqice_mark") + 1) {
					if (["draw", "gain"].some(i => get.tag(button.link[2], i) >= 1)) {
						return effect * 5;
					}
				}
				if (effect > 0) {
					return effect;
				}
				return 0;
			},
			backup(links, player) {
				return {
					filterCard: true,
					selectCard: -1,
					position: "h",
					audio: "reqice",
					popname: true,
					viewAs: { name: links[0][2] },
				};
			},
			prompt(links, player) {
				return "将所有手牌当【" + get.translation(links[0][2]) + "】使用";
			},
		},
		ai: {
			order: 1,
			result: {
				player(player) {
					var num = 0;
					var cards = player.getCards("h");
					if (cards.length >= 3 && player.hp >= 3 && player.countMark("reqice_mark") < 2) {
						return 0;
					}
					for (var i = 0; i < cards.length; i++) {
						num += Math.max(0, get.value(cards[i], player, "raw"));
					}
					num /= cards.length;
					num /= (player.countMark("reqice_mark") + 1) * 1.3;
					num *= Math.min(cards.length, player.hp);
					return 13 - num;
				},
			},
			nokeep: true,
			skillTagFilter(player, tag, arg) {
				if (tag === "nokeep") {
					return (!arg || (arg.card && get.name(arg.card) === "tao")) && player.isPhaseUsing() && !player.getStat("skill").reqice && player.hasCard(card => get.name(card) != "tao", "h");
				}
			},
			threaten: 1.7,
		},
		subSkill: {
			backup: {},
			mark: {
				charlotte: true,
				onremove: true,
				intro: {
					name2: "奇策",
					content: "mark",
				},
			},
		},
	},
	rezhiyu: {
		audio: 2,
		trigger: { player: "damageEnd" },
		frequent: true,
		async content(event, trigger, player) {
			await player.draw();
			if (!player.countCards("h")) {
				return;
			} else {
				await player.showHandcards();
			}
			let result;
			if (!trigger.source?.isIn()) {
				result = { bool: false, cards: [] };
			} else {
				result = await trigger.source.chooseToDiscard("智愚：请弃置一张手牌", true).forResult();
			}
			let cards = player.getCards("h");
			const bool = cards.map(card => get.color(card, player)).unique().length == 1;
			if (bool) {
				cards = result.cards.filterInD("d");
				if (cards.length) {
					await player.gain(cards, "gain2");
				}
				player.addMark("reqice_mark", 1);
				player.addTempSkill("reqice_mark", { player: "phaseAfter" });
			}
		},
		ai: {
			maixie_defend: true,
			threaten: 0.85,
		},
	},
};

export const translate = {
	re_xunyou: "界荀攸",
	re_xunyou_prefix: "界",
	reqice: "奇策",
	reqice_info: "出牌阶段限X次（X为你的“奇策”数+1），你可以将所有手牌当做任意一张普通锦囊牌使用。",
	rezhiyu: "智愚",
	rezhiyu_info: "当你受到伤害后，你可以摸一张牌，然后展示所有手牌，令伤害来源弃置一张手牌。若你展示的牌颜色均相同，你获得1枚“奇策”直到下回合结束且获得来源弃置的牌。",
	"#reqice1": "攸已有妙计在胸，此事不足为虑。",
	"#reqice2": "主公勿虑，攸有奇策，可解此局。",
	"#rezhiyu1": "经达权变，大智若愚。",
	"#rezhiyu2": "微末伎俩，让阁下见笑了。",
	"#re_xunyou:die": "再不能替主公出谋了……",
};

export const characterTitle = {
	re_xunyou: "曹魏的谋主",
};

export const rank = "bp";

export const rarity = "rare";
