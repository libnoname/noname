import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	nezha: {
		sex: "male",
		group: "qun",
		hp: 3,
		skills: ["dcsantou", "dcfaqi"],
		initFilters: ["noZhuHp"],
		names: "李|哪吒",
	},
};

export const skill = {
	//哪吒
	dcsantou: {
		audio: 2,
		trigger: { player: "damageBegin4" },
		forced: true,
		async content(event, trigger, player) {
			var source = trigger.source;
			trigger.cancel();
			var hp = player.getHp();
			var lose = false;
			if (hp >= 3) {
				if (
					player.hasHistory("useSkill", evt => {
						var evtx = evt.event;
						return evt.skill == "dcsantou" && evtx.getTrigger().source == source && evtx.getParent(2) != trigger;
					})
				) {
					lose = true;
				}
			} else if (hp == 2) {
				if (trigger.hasNature()) {
					lose = true;
				}
			} else if (hp == 1) {
				if (trigger.card && get.color(trigger.card) == "red") {
					lose = true;
				}
			}
			if (lose) {
				player.loseHp();
			}
		},
		ai: {
			filterDamage: true,
			skillTagFilter(player, tag, arg) {
				if (arg && arg.player && arg.player.hasSkillTag("jueqing", false, player)) {
					return false;
				}
			},
			effect: {
				target(card, player, target) {
					if (player.hasSkillTag("jueqing", false, target)) {
						return;
					}
					if (player._dcsantou_temp) {
						return;
					}
					if (get.tag(card, "damage")) {
						const hp = target.getHp();
						player._dcsantou_temp = true;
						const losehp = get.effect(target, { name: "losehp" }, target, target) / get.attitude(target, target);
						delete player._dcsantou_temp;
						if (hp >= 3) {
							if (target.hasHistory("useSkill", evt => evt.skill == "dcsantou" && evt.event.getTrigger().source == player)) {
								return [0, losehp, 0, 0];
							} else if (get.attitude(player, target) < 0) {
								let hs = player.getCards("hs", i => {
										return i !== card && (!card.cards || !card.cards.includes(i));
									}),
									num = player.getCardUsable("sha");
								if (card.name === "sha") {
									num--;
								}
								hs = hs.filter(i => {
									if (!player.canUse(i, target)) {
										return false;
									}
									if (get.tag(card, "damage") && get.name(i, player) !== "sha") {
										return true;
									}
									if (num) {
										num--;
										return true;
									}
									return false;
								}).length;
								if (
									player.hasSkillTag("damage", null, {
										target: target,
									})
								) {
									hs++;
								}
								if (!hs) {
									return "zeroplayertarget";
								}
								num = 1 - 2 / 3 / hs;
								return [num, 0, num, 0];
							}
						}
						if ((hp == 2 && get.tag(card, "natureDamage")) || (hp == 1 && typeof card == "object" && get.color(card) == "red")) {
							return [0, losehp, 0, 0];
						}
						return "zeroplayertarget";
					}
				},
			},
		},
	},
	dcfaqi: {
		audio: 2,
		trigger: { player: "useCardAfter" },
		filter(event, player) {
			if (get.type(event.card) != "equip") {
				return false;
			}
			if (!player.isPhaseUsing()) {
				return false;
			}
			for (const name of lib.inpile) {
				if (get.type(name) != "trick") {
					continue;
				}
				if (!player.hasStorage("dcfaqi", name) && player.hasUseTarget({ name: name, isCard: true })) {
					return true;
				}
			}
			return false;
		},
		direct: true,
		async content(event, trigger, player) {
			var list = get.inpileVCardList(info => {
				if (info[0] != "trick") {
					return false;
				}
				var name = info[2];
				return !player.hasStorage("dcfaqi", name) && player.hasUseTarget({ name: name, isCard: true });
			});
			if (list.length) {
				var result = await player
					.chooseButton(["法器：视为使用一张普通锦囊牌", [list, "vcard"]])
					.set("ai", button => {
						return get.player().getUseValue({ name: button.link[2] });
					})
					.forResult();
				if (result.bool) {
					var name = result.links[0][2];
					if (!player.storage.dcfaqi) {
						player.when({ global: "phaseAfter" }).step(async () => delete player.storage.dcfaqi);
					}
					player.markAuto("dcfaqi", name);
					player.chooseUseTarget({ name: name, isCard: true }, true, false).logSkill = "dcfaqi";
				}
			} else {
				event.finish();
			}
		},
		ai: {
			reverseEquip: true,
		},
	},
};

export const translate = {
	nezha: "哪吒",
	dcsantou: "三头",
	dcsantou_info: "锁定技，当你受到伤害时，防止之，然后若以下有条件成立，你失去1点体力：1.你于本回合此前以此法防止过该伤害来源的伤害，且你的体力值不小于3；2.本次伤害为属性伤害，且你的体力值为2；3.本次伤害的渠道为红色的牌，且你的体力值为1。",
	dcfaqi: "法器",
	dcfaqi_info: "当你于出牌阶段使用装备牌结算结束后，你可以视为使用一张本回合未以此法使用过的普通锦囊牌。",
	"#dcsantou1": "任尔计策奇略，我自随机应对。",
	"#dcsantou2": "三相显圣，何惧雷劫地火？",
	"#dcfaqi1": "脚踏风火轮，金印翻天，剑辟阴阳！",
	"#dcfaqi2": "手执火尖枪，红绫混天，乾坤难困我！",
	"#nezha:die": "莲藕花开，始知三清……",
};

export const characterTitle = {
	nezha: "三壇海会大神",
};

export const characterIntro = {
	nezha: "哪吒是中国神话中的民俗神之一，在古典名著《西游记》《封神演义》等及其衍生作品中也多有登场。传说中，哪吒是托塔天王李靖的第三子。哪吒之母怀胎三年，而哪吒出生之时是一个肉球，李靖惊怒之下，用剑劈开了肉球，而哪吒就在肉球中。哪吒广泛流传于道教以及民间传说中，被称为三坛海会大神、威灵显圣大将军、中坛元帅等，民间俗称“三太子”，又常冠其父姓，称为“李哪吒”。哪吒的原型为佛教护法神“那咤”。在不同作品的设定中，哪吒的师承关系有所不同，比如《封神演义》中，哪吒是太乙真人的弟子、元始天尊的徒孙，而《西游记》之中，哪吒则是释迦牟尼（如来佛祖）的弟子。在传说中，哪吒的形象常被形容为可化作三头六臂（封神之中是三头八臂），使用多种武器战斗。比如，《封神演义》中哪吒使用的武器（法宝）为乾坤圈、混天绫、火尖枪和风火轮等，西游记中是斩妖剑、砍妖刀、缚妖索、降妖杵、绣球儿、火轮儿。而哪吒第一次死后被其师父（太乙真人或如来佛祖）以莲花和莲藕复活。",
};

export const rank = "bm";

export const rarity = "epic";
