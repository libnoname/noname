import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	shengongbao: {
		sex: "male",
		group: "qun",
		hp: 3,
		skills: ["zhuzhou", "yaoxian"],
	},
};

export const skill = {
	//申公豹
	zhuzhou: {
		usable: 1,
		trigger: {
			global: "damageSource",
		},
		filter(event, player) {
			if (!event.source || event.source == event.player) {
				return false;
			}
			if (!event.source.isIn() || !event.player.isIn()) {
				return false;
			}
			return event.source.isMaxHandcard() && event.player.countCards("h");
		},
		check(event, player) {
			return get.effect(event.player, { name: "shunshou_copy2" }, event.source, player) > 0;
		},
		logTarget: "source",
		prompt2: "令其获得受伤角色的一张手牌",
		async content(event, trigger, player) {
			await trigger.source.gainPlayerCard(trigger.player, "h", true);
		},
	},
	yaoxian: {
		enable: "phaseUse",
		usable: 1,
		selectTarget: 2,
		multitarget: true,
		targetprompt: ["摸牌", "出杀目标"],
		filterTarget(card, player, target) {
			if (ui.selected.targets.length == 0) {
				return true;
			} else {
				return target != player;
			}
		},
		delay: false,
		async content(event, trigger, player) {
			const drawer = event.targets[0],
				target = event.targets[1];
			await drawer.draw(2);
			const result = await drawer
				.chooseToUse(
					function (card, player, event) {
						if (get.name(card) != "sha") {
							return false;
						}
						return lib.filter.filterCard.apply(this, arguments);
					},
					"邀仙：对" + get.translation(target) + "使用一张杀，否则失去1点体力"
				)
				.set("targetRequired", true)
				.set("complexTarget", true)
				.set("complexSelect", true)
				.set("filterTarget", function (card, player, target) {
					if (target != _status.event.sourcex && !ui.selected.targets.includes(_status.event.sourcex)) {
						return false;
					}
					return lib.filter.targetEnabled.apply(this, arguments);
				})
				.set("sourcex", target)
				.forResult();
			if (!result.bool) {
				await drawer.loseHp();
			}
		},
		ai: {
			result: {
				player(player) {
					var players = game.filterPlayer();
					for (var i = 0; i < players.length; i++) {
						if (players[i] != player && get.attitude(player, players[i]) > 1 && get.attitude(players[i], player) > 1) {
							return 1;
						}
					}
					return 0;
				},
				target(player, target) {
					if (ui.selected.targets.length) {
						return -0.1;
					}
					if (target.hp <= 1) {
						return 0;
					}
					return 1;
				},
			},
			order: 8.5,
			expose: 0.2,
		},
	},
};

export const translate = {
	shengongbao: "申公豹",
	zhuzhou: "助纣",
	zhuzhou_info: "每回合限一次，手牌数最多的角色造成伤害后，你可以令其获得受伤角色的一张手牌。",
	yaoxian: "邀仙",
	yaoxian_info: "出牌阶段限一次，你可以令一名角色摸两张牌，然后其须对你指定的另一名其他角色使用【杀】，否则其失去1点体力。",
};

export const characterTitle = {
	shengongbao: "道友留步",
};

export const characterIntro = {
	shengongbao: "申公豹是明代神魔小说《封神演义》中的人物，昆仑山玉虚宫元始天尊弟子，其随身佩一宝剑，有法宝开天珠，坐骑是白额虎。<br>申公豹与姜子牙、南极仙翁为阐教同门，然而，其本人性格狂妄自大、心胸狭窄，自诩有几千年的修行而违背元始天尊师命，逆势而为，选择保成汤、扶纣王，与以姜子牙为代表的扶周灭纣立场相悖。<br>申公豹作为《封神演义》中的反面人物，以其蛊惑人心、搬弄是非的形象让人熟知。离开昆仑山后，申公豹四处游说三十六路人马与姜子牙为敌，助纣王攻打西岐，最终，申公豹被元始天尊罚去以身体塞了北海眼，封神时，受封为东海分水将军。",
};

export const rank = "bm";

export const rarity = "epic";
