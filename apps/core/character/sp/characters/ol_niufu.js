import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	ol_niufu: {
		sex: "male",
		group: "qun",
		hp: 4,
		skills: ["olshisuan", "olzonglve"],
	},
};

export const skill = {
	//牛辅
	olshisuan: {
		audio: 2,
		trigger: { player: "damageEnd" },
		filter(event, player) {
			return player.hasCard(card => lib.filter.cardRecastable(card, player), "he");
		},
		forced: true,
		async content(event, trigger, player) {
			const result = await player.chooseToDiscard("he", true, "chooseonly").set("filterCard", lib.filter.cardRecastable).set("prompt", "请重铸一张牌").forResult();
			await player.recast(result.cards);
			const source = trigger.source;
			if (source?.isIn()) {
				player.line(source);
				const resultx = await source
					.chooseToGive(player, "e", "蓍算：交给" + get.translation(player) + "一张装备区的牌，或失去1点体力或将武将牌翻面")
					.set("ai", card => {
						const player = get.player();
						if (get.effect(player, { name: "losehp" }, player, player) > 0 || player.isTurnedOver()) {
							return 0;
						}
						return 8 - get.value(card);
					})
					.forResult();
				if (!resultx?.bool) {
					const result = await source
						.chooseControl("失去体力", "翻面")
						.set("ai", () => {
							const player = get.player(),
								target = get.event().getParent().player;
							if (player.isTurnedOver()) {
								return 0;
							}
							return get.effect(player, { name: "losehp" }, player, player) > 0
								? 0
								: (() => {
										if (player.hasCard(card => get.tag(card, "damage") && player.canUse(card, target, true, true) && player.getCardUsable(get.name(card)) >= 2 && get.effect(target, card, player, player) > 0, "hs")) {
											return 1;
										}
										return player.getHp() + player.countCards("hs", { name: "tao" }) <= 2 ? 1 : 0;
									})();
						})
						.set("prompt", "失去1点体力或将武将牌翻面")
						.forResult();
					if (result.index === 0) {
						await source.loseHp();
					} else {
						await source.turnOver();
					}
				}
			}
		},
		ai: {
			maixie: true,
			maixie_hp: true,
			effect: {
				target(card, player, target) {
					if (_status._olshisuan_temp) {
						return;
					}
					if (get.tag(card, "damage")) {
						if (player.hasSkillTag("jueqing", false, target) || get.effect(player, { name: "losehp" }, player, player) > 0 || player.isTurnedOver()) {
							return [1, -2];
						}
						if (
							player.hasCard(
								cardx =>
									get.tag(cardx, "damage") &&
									player.canUse(cardx, target, true, true) &&
									!(card => {
										let list = [card];
										if (card.cards) {
											list.addArray(card.cards);
										}
										return list;
									})(card).includes(cardx) &&
									player.getCardUsable(get.name(card)) >= 2 &&
									(() => {
										_status._olshisuan_temp = true;
										let eff = get.effect(target, card, player, player) > 0;
										delete _status._olshisuan_temp;
										return eff;
									})(),
								"hs"
							)
						) {
							return [1, -2];
						}
						return [1, -0.5];
					}
				},
			},
		},
	},
	olzonglve: {
		audio: 2,
		trigger: { source: "damageSource" },
		filter(event, player) {
			if (event.player === player || !event.player.isIn() || !event.player.countCards("hej")) {
				return false;
			}
			return event.card?.name === "sha" && (!event.cards.length || event.cards.some(i => get.name(i, false) !== "sha"));
		},
		forced: true,
		locked: false,
		logTarget: "player",
		async content(event, trigger, player) {
			const target = trigger.player;
			const num = ["h", "e", "j"].reduce((sum, pos) => sum + Boolean(target.hasCards(pos)), 0);
			if (num) {
				player.gainPlayerCard({
					target,
					selectButton: num,
					position: "hej",
					forced: true,
					filterButton: button => {
						return !ui.selected.buttons.some(but => get.position(button.link) === get.position(but.link));
					},
				});
			}
		},
		group: "olzonglve_wusheng",
		subSkill: {
			wusheng: {
				audio: "olzonglve",
				enable: "phaseUse",
				usable: 1,
				filter(event, player) {
					return player.countCards("hes") > 0;
				},
				filterCard: true,
				position: "hes",
				viewAs: { name: "sha" },
				prompt: "将一张牌当作【杀】使用",
				check(card) {
					return 6 - get.value(card);
				},
				ai: {
					respondSha: true,
					skillTagFilter(player, tag, arg) {
						if (arg === "respond" || !player.isPhaseUsing()) {
							return false;
						}
						if (player.getStat("skill").olzhonglve_wusheng || !player.countCards("hes")) {
							return false;
						}
					},
				},
			},
		},
	},
};

export const translate = {
	ol_niufu: "OL牛辅",
	ol_niufu_prefix: "OL",
	olshisuan: "蓍算",
	olshisuan_info: "锁定技，当你受到伤害后，你重铸一张牌，然后伤害来源选择一项：①失去1点体力；②交给你一张装备区的牌；③将武将牌翻面。",
	olzonglve: "纵掠",
	olzonglve_info: "①出牌阶段限一次，你可以将一张牌当作【杀】使用。②当你使用【杀】对其他角色造成伤害后，若此【杀】没有实体牌或实体牌不均为【杀】，则你获得其区域里各一张牌。",
	"#olshisuan1": "匹夫，我早就知道你不是好人！",
	"#olshisuan2": "原来，卦象上说的小人，就是你啊！",
	"#olzonglve1": "坑蒙拐骗不算本事，强取豪夺才痛快！",
	"#olzonglve2": "钱、粮、金银珠宝，统统给我带走！",
	"#ol_niufu:die": "哎呦，我的腰呀！",
};

export const characterTitle = {
	ol_niufu: "魔坦",
};

export const rank = "b";

export const rarity = "rare";
