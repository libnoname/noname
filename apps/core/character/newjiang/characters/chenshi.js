import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	chenshi: {
		sex: "male",
		group: "shu",
		hp: 4,
		skills: ["qingbei"],
	},
};

export const skill = {
	//陈式
	qingbei: {
		audio: 2,
		trigger: {
			global: "roundStart",
			player: "useCardAfter",
		},
		filter(event, player) {
			if (event.name != "useCard") {
				return true;
			}
			if (!player.getStorage("qingbei_effect").length) {
				return false;
			}
			const suit = get.suit(event.card);
			if (!suit) {
				return false;
			}
			return suit !== "none";
		},
		async cost(event, trigger, player) {
			if (trigger.name == "useCard") {
				event.result = {
					bool: true,
				};
				return;
			}
			const result = await player
				.chooseButton([`###${get.prompt(event.skill)}###<div class='text center'>选择任意个花色，令你本轮不能使用这些花色的牌</div>`, [lib.suit.map(i => ["", "", "lukai_" + i]), "vcard"]], [1, 4])
				.set("ai", button => {
					const player = get.player(),
						suit = button.link[2].slice(6),
						val = player
							.getCards("hs", { suit: suit })
							.map(card => {
								return get.value(card) + player.getUseValue(card) / 3;
							})
							.reduce((sum, value) => {
								return sum + value;
							}, 0);
					if (val > 10 && ui.selected.buttons.length > 0) {
						return -1;
					}
					if (val > 6 && ui.selected.buttons.length == 2) {
						return -1;
					}
					if (ui.selected.buttons.length == 3) {
						return -1;
					}
					return 1 + 1 / val;
				})
				.forResult();
			if (result?.bool && result.links?.length) {
				event.result = {
					bool: true,
					cost_data: result.links,
				};
			}
		},
		async content(event, trigger, player) {
			if (trigger.name == "useCard") {
				await player.draw(player.getStorage("qingbei_effect").length, "nodelay");
				return;
			}
			const { name, cost_data: links } = event;
			const suits = links.map(i => i[2].slice(6)).sort((a, b) => lib.suit.indexOf(b) - lib.suit.indexOf(a));
			const skill = `${name}_effect`;
			player.addTempSkill(skill, "roundStart");
			player.setStorage(skill, suits, true);
			player.addTip(skill, `${get.translation(skill)}${suits.map(i => get.translation(i)).join("")}`);
		},
		ai: {
			threaten: 2.3,
		},
		subSkill: {
			effect: {
				charlotte: true,
				onremove(player, skill) {
					delete player.storage[skill];
					player.removeTip(skill);
				},
				mark: true,
				intro: {
					content: `本轮内不能使用$花色的牌`,
				},
				mod: {
					cardEnabled(card, player) {
						if (player.getStorage("qingbei_effect").includes(get.suit(card))) {
							return false;
						}
					},
					cardSavable(card, player) {
						if (player.getStorage("qingbei_effect").includes(get.suit(card))) {
							return false;
						}
					},
				},
			},
		},
	},
};

export const translate = {
	chenshi: "陈式",
	qingbei: "擎北",
	qingbei_info: "①每轮开始时，你可以选择任意种花色，你不能于本轮内使用这些花色的牌。②你使用有花色的牌结算结束后，你摸X张牌（X为你本轮〖擎北①〗选择的花色数）。",
	"#qingbei1": "待追上那司马懿，定教他没好果子吃！",
	"#qingbei2": "身若不周，吾一人可作擎北之柱。",
	"#chenshi:die": "丞相、丞相！是魏延指使我的！",
};

export const characterTitle = {
	chenshi: "裨将可期",
};

export const characterIntro = {
	chenshi: "陈式，生卒年不详，三国时期蜀汉将领。最初为刘备军中重要的基层指挥官，后成长为高级将领。在诸葛亮第三次北伐期间，在诸葛亮的军事指挥下攻克了魏国的武都、阴平二郡。",
};

export const rank = "a";

export const rarity = "epic";
