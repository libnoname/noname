import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	zhugedan: {
		sex: "male",
		group: "wei",
		hp: 4,
		skills: ["gongao", "juyi"],
		names: "诸葛|诞",
		clans: ["琅琊诸葛氏"],
	},
};

export const skill = {
	gongao: {
		audio: 2,
		trigger: { global: "dieAfter" },
		forced: true,
		async content(event, trigger, player) {
			player.gainMaxHp();
			player.recover();
		},
		ai: {
			threaten: 1.5,
		},
	},
	juyi: {
		skillAnimation: true,
		animationColor: "thunder",
		audio: 2,
		derivation: ["benghuai", "weizhong"],
		trigger: { player: "phaseZhunbeiBegin" },
		filter(event, player) {
			return player.maxHp > game.countPlayer();
		},
		forced: true,
		juexingji: true,
		async content(event, trigger, player) {
			player.awakenSkill(event.name);
			player.draw(player.maxHp);
			player.addSkills(["benghuai", "weizhong"]);
		},
	},
	benghuai_zhugedan: { audio: 1 },
	weizhong: {
		audio: 1,
		trigger: { player: ["gainMaxHpEnd", "loseMaxHpEnd"] },
		forced: true,
		async content(event, trigger, player) {
			player.draw(player.isMinHandcard() ? 2 : 1);
		},
	},
	kuangfu: {
		trigger: { source: "damageSource" },
		audio: 2,
		filter(event) {
			if (event._notrigger.includes(event.player)) {
				return false;
			}
			return event.card && event.card.name == "sha" && event.player.countCards("e");
		},
		logTarget: "player",
		preHidden: true,
		check(event, player) {
			return get.attitude(player, event.player) <= 0;
		},
		async content(event, trigger, player) {
			const neg = get.attitude(player, trigger.player) <= 0;
			const result = await player
				.choosePlayerCard("e", trigger.player)
				.set("ai", function (button) {
					if (_status.event.neg) {
						return get.buttonValue(button);
					}
					return 0;
				})
				.set("neg", neg)
				.forResult();
			if (result.bool) {
				event.card = result.links[0];
				let boolResult;
				if (player.canEquip(event.card)) {
					const boolNext = player.chooseBool("是否将" + get.translation(event.card) + "置入自己的装备区？");
					boolNext.ai = function () {
						return true;
					};
					boolResult = await boolNext.forResult();
				} else {
					event._result = { bool: false };
					boolResult = event._result;
				}
				if (boolResult.bool) {
					trigger.player.$give(event.card, player, false);
					player.equip(event.card);
				} else {
					await trigger.player.discard(event.card);
				}
			} else {
				event.finish();
			}
		},
	},
};

export const translate = {
	zhugedan: "诸葛诞",
	kuangfu: "狂斧",
	kuangfu_info: "当你使用【杀】对目标角色造成伤害后，你可以选择一项：弃置其装备区内的一张牌，或将其装备区内的一张牌移动到你的装备区内。",
	gongao: "功獒",
	gongao_info: "锁定技，当一名角色死亡后，你增加1点体力上限，回复1点体力。",
	juyi: "举义",
	juyi_info: `觉醒技，准备阶段开始时，若你的体力上限大于存活角色数，你摸等同于体力上限张数的牌，然后获得技能${get.poptip("benghuai")}和${get.poptip("weizhong")}。`,
	weizhong: "威重",
	weizhong_info: "锁定技，当你的体力上限增加或减少时，你摸一张牌。若你的手牌数为全场最少，则你改为摸两张牌。",
	"#gongao1": "恪尽职守，忠心事主。",
	"#gongao2": "攻城拔寨，建功立业。",
	"#juyi1": "司马氏篡权，我当替天伐之！",
	"#juyi2": "若国有难，吾当举义。",
	"#benghuai_zhugedan1": "咳……咳咳……",
	"#weizhong1": "定当夷司马氏三族！",
	"#zhugedan:die": "诸葛一氏定会为我复仇！",
};

export const characterTitle = {
	zhugedan: "薤露蒿里",
};

export const characterIntro = {
	zhugedan: "字公休，曹魏后期的重要将领，诸葛亮的族弟。曾与司马师一同平定毌丘俭、文钦的叛乱。之后因与被诛的夏侯玄、邓飏交厚，且见到王凌、毌丘俭等人的覆灭而心不自安，于甘露二年起兵，并得到东吴的支援，但于次年被镇压，被大将军司马胡奋所斩。",
};

export const rank = "b";

export const rarity = "junk";
