import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	re_xushu: {
		sex: "male",
		group: "shu",
		hp: 4,
		skills: ["zhuhai", "qianxin"],
	},
};

export const skill = {
	zhuhai: {
		audio: 2,
		audioname: ["gz_re_xushu"],
		trigger: { global: "phaseJieshuBegin" },
		direct: true,
		filter(event, player) {
			return event.player.isIn() && event.player.getStat("damage") && lib.filter.targetEnabled({ name: "sha" }, player, event.player) && (player.hasSha() || (_status.connectMode && player.countCards("h") > 0));
		},
		clearTime: true,
		async content(event, trigger, player) {
			await player
				.chooseToUse(
					function (card, player, event) {
						if (get.name(card) != "sha") {
							return false;
						}
						return lib.filter.filterCard.apply(this, arguments);
					},
					"诛害：是否对" + get.translation(trigger.player) + "使用一张杀？"
				)
				.set("logSkill", "zhuhai")
				.set("complexSelect", true)
				.set("complexTarget", true)
				.set("filterTarget", function (card, player, target) {
					if (target != _status.event.sourcex && !ui.selected.targets.includes(_status.event.sourcex)) {
						return false;
					}
					return lib.filter.targetEnabled.apply(this, arguments);
				})
				.set("sourcex", trigger.player);
		},
	},
	qianxin: {
		skillAnimation: true,
		animationColor: "orange",
		audio: 2,
		juexingji: true,
		trigger: { source: "damageSource" },
		forced: true,
		derivation: "jianyan",
		filter(event, player) {
			return player.hp < player.maxHp;
		},
		async content(event, trigger, player) {
			player.awakenSkill(event.name);
			await player.addSkills("jianyan");
			await player.loseMaxHp();
		},
	},
	jianyan: {
		audio: 2,
		enable: "phaseUse",
		usable: 1,
		delay: false,
		filter(event, player) {
			return game.hasPlayer(function (current) {
				return current.hasSex("male");
			});
		},
		async content(event, trigger, player) {
			let result;

			// step 0
			result = await player
				.chooseControl(["red", "black", "basic", "trick", "equip"])
				.set("ai", function () {
					var player = _status.event.player;
					if (!player.hasShan()) {
						return "basic";
					}
					if (player.countCards("e") <= 1) {
						return "equip";
					}
					if (player.countCards("h") > 2) {
						return "trick";
					}
					return "red";
				})
				.forResult();

			// step 1
			let func = function (card) {
				if (get.color(card) == result.control) {
					return true;
				}
				if (get.type(card, "trick") == result.control) {
					return true;
				}
				return false;
			};
			event.card = get.cardPile(func, "cardPile", "top");
			if (!event.card) {
				if (get.cardPile(func, "discardPile", "top")) {
					await game.washCard();
					event.card = get.cardPile(func, "cardPile", "top");
				}
				if (!event.card) {
					return;
				}
			}
			await player.showCards([event.card]);

			// step 2
			result = await player
				.chooseTarget(true, "选择一名男性角色送出" + get.translation(event.card), function (card, player, target) {
					return target.hasSex("male");
				})
				.set("ai", function (target) {
					var att = get.attitude(_status.event.player, target);
					if (_status.event.neg) {
						return -att;
					}
					return att;
				})
				.set("neg", get.value(event.card, player, "raw") < 0)
				.forResult();

			// step 3
			player.line(result.targets, "green");
			await result.targets[0].gain(event.card, "gain2");
		},
		ai: {
			order: 9,
			result: {
				player(player) {
					if (
						game.hasPlayer(function (current) {
							return current.hasSex("male") && get.attitude(player, current) > 0;
						})
					) {
						return 2;
					}
					return 0;
				},
			},
			threaten: 1.2,
		},
	},
};

export const translate = {
	zhuhai: "诛害",
	qianxin: "潜心",
	jianyan: "荐言",
	zhuhai_info: "其他角色的结束阶段开始时，若该角色本回合造成过伤害，你可以对其使用一张【杀】。",
	qianxin_info: `觉醒技，当你造成一次伤害后，若你已受伤，你须减1点体力上限，并获得技能${get.poptip("jianyan")}。`,
	jianyan_info: "出牌阶段限一次，你可以声明一种牌的类别或颜色，并亮出牌库中第一张符合你声明的牌，然后你令一名男性角色获得此牌。",
	re_xushu: "界徐庶",
	re_xushu_prefix: "界",
	"#zhuhai1": "善恶有报，天道轮回！",
	"#zhuhai2": "早知今日，何必当初！",
	"#qianxin1": "既遇明主，天下可图！",
	"#qianxin2": "弃武从文，安邦卫国！",
	"#re_xushu:die": "母亲……孩儿……尽孝来了……",
	"#jianyan1": "开言纳谏，社稷之福。",
	"#jianyan2": "如此如此，敌军自破！",
};

export const characterTitle = {
	re_xushu: "化剑为犂",
};

export const rank = "bm";

export const rarity = "rare";
