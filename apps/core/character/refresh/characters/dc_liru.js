import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	dc_liru: {
		sex: "male",
		group: "qun",
		hp: 3,
		skills: ["xinjuece", "dcmieji", "dcfencheng"],
	},
};

export const skill = {
	//李儒
	dcmieji: {
		audio: 2,
		enable: "phaseUse",
		usable: 1,
		filter(event, player) {
			return player.hasCard(lib.skill.dcmieji.filterCard, "eh");
		},
		position: "he",
		filterCard(card) {
			if (get.subtype(card) == "equip1") {
				return true;
			}
			return get.color(card) == "black" && get.type(card, "trick") == "trick";
		},
		filterTarget(card, player, target) {
			return target != player && target.countCards("h") > 0;
		},
		discard: false,
		delay: false,
		check(card) {
			return 8 - get.value(card);
		},
		loseTo: "cardPile",
		insert: true,
		visible: true,
		async content(event, trigger, player) {
			const { cards, target } = event;
			await player.showCards(cards);
			const result = await target.chooseToDiscard("he", true).set("prompt", "请弃置一张锦囊牌，或依次弃置两张非锦囊牌。").forResult();
			if (
				(!result.cards || get.type(result.cards[0], "trick", result.cards[0].original == "h" ? target : false) != "trick") &&
				target.countCards("he", function (card) {
					return get.type(card, "trick") != "trick";
				})
			) {
				await target
					.chooseToDiscard("he", true, function (card) {
						return get.type(card, "trick") != "trick";
					})
					.set("prompt", "请弃置第二张非锦囊牌");
			}
		},
		ai: {
			order: 9,
			result: {
				target: -1,
			},
		},
	},
	dcfencheng: {
		audio: 2,
		audioname: ["ol_liru"],
		audioname2: {
			ol_sb_dongzhuo: "dcfencheng_ol_sb_dongzhuo",
		},
		enable: "phaseUse",
		filterTarget: lib.filter.notMe,
		limited: true,
		line: "fire",
		skillAnimation: "epic",
		animationColor: "fire",
		async content(event, trigger, player) {
			player.awakenSkill(event.name);
			let targets = game.filterPlayer(current => current != player);
			targets.sortBySeat(event.target);
			let num = 1;
			if (targets.length) {
				for (const target of targets) {
					if (target.isIn()) {
						player.line(target, "fire");
						const result = await target
							.chooseToDiscard("he", "焚城：弃置至少" + get.cnNumber(num) + "张牌，或受到2点火焰伤害", [num, Infinity], "allowChooseAll")
							.set("ai", card => {
								if (ui.selected.cards.length >= get.event().num) {
									return -1;
								}
								if (get.player().hasSkillTag("nofire")) {
									return -1;
								}
								if (get.event().res >= 0) {
									return 6 - get.value(card);
								}
								if (get.type(card) != "basic") {
									return 10 - get.value(card);
								}
								return 8 - get.value(card);
							})
							.set("num", num)
							.set("res", get.damageEffect(target, player, target, "fire"))
							.forResult();

						if (!result?.bool) {
							await target.damage(2, "fire");
							num = 1;
						} else {
							num = result.cards.length + 1;
						}
					}
				}
			}
		},
		subSkill: { ol_sb_dongzhuo: { audio: 1 } },
		ai: {
			order: 1,
			result: {
				player(player, target) {
					if (player.hasUnknown(2)) {
						return 0;
					}
					let num = 0,
						eff = 0,
						players = game
							.filterPlayer(current => {
								return current != player;
							})
							.sortBySeat(target);
					for (const target of players) {
						if (get.damageEffect(target, player, target, "fire") >= 0) {
							num = 0;
							continue;
						}
						let shao = false;
						num++;
						if (
							target.countCards("he", card => {
								if (get.type(card) != "basic") {
									return get.value(card) < 10;
								}
								return get.value(card) < 8;
							}) < num
						) {
							shao = true;
						}
						if (shao) {
							eff -= 4 * (get.realAttitude || get.attitude)(player, target);
							num = 0;
						} else {
							eff -= (num * (get.realAttitude || get.attitude)(player, target)) / 4;
						}
					}
					if (eff < 4) {
						return 0;
					}
					return eff;
				},
			},
		},
	},
};

export const translate = {
	dc_liru: "界李儒",
	dc_liru_prefix: "界",
	dcmieji: "灭计",
	dcmieji_info: "出牌阶段限一次，你可以展示一张武器牌或黑色锦囊牌。你将此牌置于牌堆顶，然后令一名有手牌的其他角色选择一项：⒈弃置一张锦囊牌；⒉依次弃置两张非锦囊牌。",
	dcfencheng: "焚城",
	dcfencheng_info: "限定技，出牌阶段，你可以指定一名其他角色，令从其开始的其他角色依次选择一项：⒈弃置至少X张牌（X为上一名角色弃置的牌数+1）。⒉你对其造成2点火焰伤害。",
	"#dcmieji1": "欲成大事，当弃则弃，怎可优柔寡断？",
	"#dcmieji2": "所谓智斗，便是以兑子入局取势，而后成杀。",
	"#dcfencheng1": "堆薪聚垛，以燃焚天之焰！",
	"#dcfencheng2": "就让这熊熊烈焰，为尔等送葬！",
	"#dc_liru:die": "多行不义，必自毙……",
	"#juece_dc_liru1": "乏谋少计，别做无谓挣扎了！",
	"#juece_dc_liru2": "缺兵少粮，看你还能如何应对？",
};

export const characterTitle = {
	dc_liru: "魔仕",
};

export const rank = "b";

export const rarity = "rare";
