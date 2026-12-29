import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	lvlingqi: {
		sex: "female",
		group: "qun",
		hp: 4,
		skills: ["guowu", "zhuangrong"],
	},
};

export const skill = {
	//吕玲绮
	guowu: {
		audio: 2,
		trigger: { player: "phaseUseBegin" },
		frequent: true,
		filter(event, player) {
			return player.countCards("h") > 0;
		},
		preHidden: true,
		async content(event, trigger, player) {
			const hs = player.getCards("h");
			await player.showCards(hs, get.translation(player) + "发动了【帼武】");
			const list = [];
			for (const c of hs) {
				list.add(get.type2(c, player));
				if (list.length >= 3) {
					break;
				}
			}
			if (list.length >= 1) {
				const card = get.discardPile(i => i.name == "sha");
				if (card) {
					await player.gain(card, "gain2");
				}
			}
			if (list.length >= 2) {
				player.addTempSkill("guowu_dist", "phaseUseAfter");
			}
			if (list.length >= 3) {
				player.addTempSkill("guowu_add", "phaseUseAfter");
			}
		},
		subSkill: {
			dist: {
				charlotte: true,
				mod: { targetInRange: () => true },
			},
			used: { charlotte: true },
			add: {
				audio: "guowu",
				charlotte: true,
				trigger: { player: "useCard1" },
				direct: true,
				filter(event, player) {
					var info = get.info(event.card, false);
					if (info.allowMultiple == false) {
						return false;
					}
					if (event.card.name != "sha" && (info.type != "trick" || get.mode() == "guozhan" || player.hasSkill("guowu_used"))) {
						return false;
					}
					if (event.targets && !info.multitarget) {
						if (
							game.hasPlayer(function (current) {
								return !event.targets.includes(current) && lib.filter.targetEnabled2(event.card, player, current) && lib.filter.targetInRange(event.card, player, current);
							})
						) {
							return true;
						}
					}
					return false;
				},
				async content(event, trigger, player) {
					let result;

					// step 0
					const num = game.countPlayer(current => {
						return !trigger.targets.includes(current) && lib.filter.targetEnabled2(trigger.card, player, current) && lib.filter.targetInRange(trigger.card, player, current);
					});
					result = await player
						.chooseTarget("帼武：是否为" + get.translation(trigger.card) + "增加" + (num > 1 ? "至多两个" : "一个") + "目标？", [1, Math.min(2, num)], function (card, player, target) {
							const trigger = _status.event.getTrigger();
							card = trigger.card;
							return !trigger.targets.includes(target) && lib.filter.targetEnabled2(card, player, target) && lib.filter.targetInRange(card, player, target);
						})
						.set("ai", function (target) {
							const player = _status.event.player;
							const card = _status.event.getTrigger().card;
							return get.effect(target, card, player, player);
						})
						.forResult();
					// step 1
					if (!result.bool) {
						return;
					}

					if (player != game.me && !player.isOnline()) {
						await game.delayx();
					}
					// step 2
					const targets = result.targets.sortBySeat();
					player.logSkill("guowu_add", targets);
					trigger.targets.addArray(targets);
					if (get.mode() == "guozhan") {
						player.addTempSkill("guowu_used", "phaseUseAfter");
					}
				},
			},
		},
	},
	zhuangrong: {
		derivation: ["llqshenwei", "wushuang"],
		audio: 2,
		trigger: { global: "phaseEnd" },
		forced: true,
		juexingji: true,
		skillAnimation: true,
		animationColor: "gray",
		filter(event, player) {
			return player.hp == 1 || player.countCards("h") == 1;
		},
		async content(event, trigger, player) {
			player.awakenSkill(event.name);
			await player.loseMaxHp();
			if (player.maxHp > player.hp) {
				await player.recover(player.maxHp - player.hp);
			}
			await player.drawTo(Math.min(5, player.maxHp));
			await player.addSkills(["llqshenwei", "wushuang"]);
		},
	},
	llqshenwei: {
		audio: 2,
		trigger: { player: "phaseDrawBegin2" },
		forced: true,
		filter: event => !event.numFixed,
		async content(event, trigger, player) {
			trigger.num += 2;
		},
		mod: {
			maxHandcard: (player, num) => num + 2,
		},
	},
};

export const translate = {
	lvlingqi: "吕玲绮",
	guowu: "帼武",
	guowu_info: "出牌阶段开始时，你可以展示全部手牌，根据你展示的类型数，你获得对应效果：至少一类，从弃牌堆获得一张【杀】；至少两类，此阶段使用牌无距离限制；至少三类，此阶段使用【杀】或普通锦囊牌可以多指定至多两个目标。",
	guowu_info_guozhan: "出牌阶段开始时，你可以展示全部手牌，根据你展示的类型数，你获得对应效果：至少一类，从弃牌堆获得一张【杀】；至少两类，此阶段使用牌无距离限制；至少三类，此阶段使用【杀】可以多指定至多两个目标（限一次）。",
	zhuangrong: "妆戎",
	zhuangrong_info: `觉醒技，一名角色的回合结束时，若你的体力值或手牌数为1，你减1点体力上限并回复体力至上限，将手牌摸至体力上限，然后获得${get.poptip("llqshenwei")}和${get.poptip("wushuang")}。`,
	llqshenwei: "神威",
	llqshenwei_info: "锁定技，摸牌阶段开始时，你令额定摸牌数+2；你的手牌上限+2。",
	"#guowu1": "方天映黛眉，赤兔牵红妆。",
	"#guowu2": "武姬青丝利，巾帼女儿红。",
	"#zhuangrong1": "锋镝鸣手中，锐戟映秋霜。",
	"#zhuangrong2": "红妆非我愿，学武觅封侯。",
	"#lvlingqi:die": "父亲，女儿好累……",
	"#llqshenwei1": "我乃温侯吕奉先之女！",
	"#llqshenwei2": "继父神威，无坚不摧！",
	"#wushuang_lvlingqi1": "猛将策良骥，长戟破敌营。",
	"#wushuang_lvlingqi2": "杀气腾剑戟，严风卷戎装。",
};

export const characterTitle = {
	lvlingqi: "无双虓姬",
};

export const characterIntro = {
	lvlingqi: "吕玲绮，虚拟人物，源于日本光荣株式会社（现光荣特库摩公司）旗下游戏《真·三国无双》系列，初次登场于《真三国无双7：猛将传》。吕布的女儿，寂寥而威风凛凛的战姬，发挥着不亚于父亲的武艺，非常勇敢地身先士卒立于前线。虽然有着能够直面困难的坚强意志，却由于过去的经历而有着非常害怕孤独的一面。",
};

export const rank = "am";

export const rarity = "epic";
