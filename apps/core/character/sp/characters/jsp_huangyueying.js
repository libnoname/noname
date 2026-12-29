import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	jsp_huangyueying: {
		sex: "female",
		group: "qun",
		hp: 3,
		skills: ["jiqiao", "linglong"],
	},
};

export const skill = {
	jiqiao: {
		audio: 2,
		trigger: { player: "phaseUseBegin" },
		direct: true,
		filter(event, player) {
			return player.countCards("he", { type: "equip" }) > 0;
		},
		async content(event, trigger, player) {
			const next = player
				.chooseToDiscard(
					get.prompt2("jiqiao"),
					[1, player.countCards("he", { type: "equip" })],
					"he",
					function (card) {
						return get.type(card) == "equip";
					},
					"allowChooseAll"
				)
				.set("ai", function (card) {
					if (card.name == "bagua") {
						return 10;
					}
					return 7 - get.value(card);
				});
			next.logSkill = "jiqiao";
			const result = await next.forResult();
			if (result.bool) {
				event.cards = get.cards(2 * result.cards.length);
				await player.showCards(event.cards);
			} else {
				event.finish();
				return;
			}
			const gained = [];
			const tothrow = [];
			for (let i = 0; i < event.cards.length; i++) {
				if (get.type(event.cards[i]) != "equip") {
					gained.push(event.cards[i]);
				} else {
					tothrow.push(event.cards[i]);
				}
			}
			await player.gain(gained, "gain2");
			await game.cardsDiscard(tothrow);
		},
		ai: {
			threaten: 1.5,
		},
	},
	linglong: {
		audio: 2,
		trigger: {
			player: ["loseAfter", "disableEquipAfter", "enableEquipAfter"],
			global: ["equipAfter", "addJudgeAfter", "gainAfter", "loseAsyncAfter", "addToExpansionAfter", "phaseBefore"],
		},
		init(player, skill) {
			player.addExtraEquip(skill, "bagua", true, player => !player.getEquips(2).length && lib.card.bagua);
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
			let skills = player.additionalSkills["linglong"];
			return (skills && skills.length > 0) != player.hasEmptySlot(5);
		},
		direct: true,
		async content(event, trigger, player) {
			player.removeAdditionalSkill("linglong");
			if (player.hasEmptySlot(5)) {
				player.addAdditionalSkill("linglong", ["reqicai"]);
			}
		},
		group: "linglong_bagua",
		mod: {
			cardUsable(card, player, num) {
				if (card.name == "sha" && player.hasEmptySlot(1)) {
					return num + 1;
				}
			},
			maxHandcard(player, num) {
				if (!player.hasEmptySlot(3) || !player.hasEmptySlot(4)) {
					return;
				}
				return num + 1;
			},
			/*targetInRange(card, player, target, now) {
				if (!player.hasEmptySlot(5)) return;
				var type = get.type(card);
				if (type == "trick" || type == "delay") return true;
			},
			canBeDiscarded(card, source, player) {
				if (!player.hasEmptySlot(5)) return;
				if (get.position(card) == "e" && get.subtypes(card).some(slot => slot == "equip2" || slot == "equip5")) return false;
			},
			cardDiscardable:function (card,player){
				if(player.getEquip(5)) return;
				if(get.position(card)=='e') return false;
			},*/
		},
	},
	linglong_bagua: {
		audio: "linglong",
		audioname2: { re_jsp_huangyueying: "relinglong" },
		inherit: "bagua_skill",
		sourceSkill: "linglong",
		filter(event, player) {
			if (!lib.skill.bagua_skill.filter(event, player)) {
				return false;
			}
			if (!player.hasEmptySlot(2)) {
				return false;
			}
			return true;
		},
		ai: {
			respondShan: true,
			freeShan: true,
			skillTagFilter(player, tag, arg) {
				if (tag !== "respondShan" && tag !== "freeShan") {
					return;
				}
				if (!player.hasEmptySlot(2) || player.hasSkillTag("unequip2")) {
					return false;
				}
				if (!arg || !arg.player) {
					return true;
				}
				if (
					arg.player.hasSkillTag("unequip", false, {
						target: player,
					})
				) {
					return false;
				}
				return true;
			},
			effect: {
				target(card, player, target) {
					if (player == target && get.subtype(card) == "equip2") {
						if (get.equipValue(card) <= 7.5) {
							return 0;
						}
					}
					if (target.getEquip(2)) {
						return;
					}
					return lib.skill.bagua_skill.ai.effect.target.apply(this, arguments);
				},
			},
		},
	},
};

export const translate = {
	jsp_huangyueying: "SP黄月英",
	jsp_huangyueying_prefix: "SP",
	jiqiao: "机巧",
	jiqiao_info: "出牌阶段开始时，你可以弃置任意张装备牌，然后亮出牌堆顶两倍数量的牌并获得其中的非装备牌。",
	linglong: "玲珑",
	linglong_info: `锁定技，若你的装备区有空置的：武器栏，你使用【杀】的次数上限+1；防具栏，视为你装备着【八卦阵】；坐骑栏，你的手牌上限+1；宝物栏，你视为拥有${get.poptip("reqicai")}。`,
	"#jiqiao1": "驭巧器，以取先机。",
	"#jiqiao2": "颖悟之人，不以拙力取胜。",
	"#linglong1": "哼~书中自有玲珑心~",
	"#linglong2": "哼~自然是多多益善咯~",
	"#jsp_huangyueying:die": "只恨不能再助夫君了……",
};

export const characterTitle = {
	jsp_huangyueying: "闺中璞玉",
};

export const rank = "b";

export const rarity = "rare";
