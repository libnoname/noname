import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	re_jsp_huangyueying: {
		sex: "female",
		group: "qun",
		hp: 3,
		skills: ["rejiqiao", "relinglong"],
	},
};

export const skill = {
	//SP黄月英
	rejiqiao: {
		audio: 2,
		trigger: { player: "phaseUseBegin" },
		filter(event, player) {
			return player.countCards("he") > 0;
		},
		async cost(event, trigger, player) {
			event.result = await player
				.chooseToDiscard(get.prompt2("rejiqiao"), [1, player.countCards("he")], "he", "chooseonly", "allowChooseAll")
				.set("ai", function (card) {
					if (card.name == "bagua") {
						return 10;
					}
					return 7 - get.value(card);
				})
				.forResult();
		},
		async content(event, trigger, player) {
			const { cards } = event;
			await player.modedDiscard(cards);
			const num = cards.length + cards.filter(card => get.type(card) == "equip").length;
			const showCards = get.cards(num);
			await game.cardsGotoOrdering(showCards);
			await player.showCards(showCards);
			await player.gain(
				showCards.filter(card => get.type(card) != "equip"),
				"gain2"
			);
		},
		ai: {
			threaten: 1.6,
		},
	},
	relinglong: {
		audio: 2,
		trigger: {
			player: ["loseAfter", "disableEquipAfter", "enableEquipAfter"],
			global: ["equipAfter", "addJudgeAfter", "gainAfter", "loseAsyncAfter", "addToExpansionAfter", "phaseBefore"],
		},
		init(player, skill) {
			player.addExtraEquip(skill, "bagua", true, player => player.hasEmptySlot(2) && lib.card.bagua);
		},
		onremove(player, skill) {
			delete player.storage[skill];
			player.removeExtraEquip(skill);
		},
		forced: true,
		derivation: "reqicai",
		filter(event, player) {
			if (event.name == "disableEquip" || event.name == "enableEquip") {
				if (!event.slots.includes("equip5")) {
					return false;
				}
			} else if (event.name != "phase" && (event.name != "equip" || event.player != player)) {
				var evt = event.getl(player);
				if (!evt || !evt.es || !evt.es.some(i => get.subtypes(i).includes("equip5"))) {
					return false;
				}
			}
			var skills = player.additionalSkills["relinglong"];
			return (skills && skills.length > 0) != player.hasEmptySlot(5);
		},
		direct: true,
		async content(event, trigger, player) {
			player.removeAdditionalSkill("relinglong");
			if (player.hasEmptySlot(5)) {
				player.addAdditionalSkill("relinglong", ["reqicai"]);
			}
		},
		group: ["linglong_bagua", "relinglong_directhit"],
		mod: {
			maxHandcard(player, num) {
				if (!player.hasEmptySlot(3) || !player.hasEmptySlot(4)) {
					return;
				}
				return num + 2;
			},
		},
		subSkill: {
			directhit: {
				audio: "relinglong",
				trigger: { player: "useCard" },
				forced: true,
				filter(event, player) {
					if (event.card.name != "sha" && get.type(event.card, null, false) != "trick") {
						return false;
					}
					for (var i = 2; i < 6; i++) {
						if (!player.hasEmptySlot(i)) {
							return false;
						}
					}
					return true;
				},
				async content(event, trigger, player) {
					trigger.directHit.addArray(game.players);
					game.log(trigger.card, "不可被响应");
				},
				ai: {
					directHit_ai: true,
					skillTagFilter(player, tag, arg) {
						if (!arg || !arg.card || !arg.target || (arg.card.name != "sha" && get.type(arg.card, null, false) != "trick")) {
							return false;
						}
						for (var i = 2; i < 6; i++) {
							if (!player.hasEmptySlot(i)) {
								return false;
							}
						}
						return true;
					},
				},
			},
		},
	},
};

export const translate = {
	re_jsp_huangyueying: "界SP黄月英",
	re_jsp_huangyueying_prefix: "界SP",
	rejiqiao: "机巧",
	rejiqiao_info: "出牌阶段开始时，你可以弃置任意张牌，然后亮出牌堆顶X张牌（X为你以此法弃置的牌数与其中装备牌数之和），你获得其中所有非装备牌。",
	relinglong: "玲珑",
	relinglong_info: `锁定技，若你的装备区：有空置的防具栏，你视为装备【八卦阵】；有空置的两种坐骑栏，你的手牌上限+2；有空置的宝物栏，你视为拥有${get.poptip("reqicai")}；以上均满足：你使用的【杀】或普通锦囊牌不可被响应。`,
	"#rejiqiao1": "机关将作之术，在乎手巧心灵。",
	"#rejiqiao2": "机巧藏于心，亦如君之容。",
	"#relinglong1": "我夫所赠之玫，遗香自长存。",
	"#relinglong2": "心有玲珑罩，不殇春与秋。",
	"#re_jsp_huangyueying:die": "此心欲留夏，奈何秋风起……",
};

export const characterTitle = {
	re_jsp_huangyueying: "闺中璞玉",
};

export const rank = "am";

export const rarity = "epic";
