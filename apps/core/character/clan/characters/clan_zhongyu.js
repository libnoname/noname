import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	clan_zhongyu: {
		sex: "male",
		group: "wei",
		hp: 3,
		skills: ["clanjiejian", "clanhuanghan", "clanbaozu"],
		clans: ["颍川钟氏"],
	},
};

export const skill = {
	//族钟毓
	clanjiejian: {
		audio: 2,
		trigger: { player: "useCardToPlayered" },
		filter(event, player) {
			if (!event.isFirstTarget || get.type(event.card) == "equip") {
				return false;
			}
			return get.cardNameLength(event.card) == player.getHistory("useCard").indexOf(event.getParent()) + 1;
		},
		direct: true,
		locked: false,
		async content(event, trigger, player) {
			const num = get.cardNameLength(trigger.card);
			const result = await player
				.chooseTarget(get.prompt("clanjiejian"), `令一名目标角色摸${get.cnNumber(num)}张牌`, (card, player, target) => {
					return trigger.targets.includes(target);
				})
				.set("ai", target => get.attitude(player, target))
				.forResult();
			if (result.bool) {
				const [target] = result.targets;
				player.logSkill("clanjiejian", target);
				await target.draw(num);
			}
		},
		ai: {
			threaten: 3,
			effect: {
				player_use(card, player, target) {
					if (!target || typeof card !== "object" || player._clanjiejian_mod_temp || get.type(card) === "equip" || get.attitude(player, target) <= 0 || get.cardNameLength(card) !== player.getHistory("useCard").length + 1) {
						return;
					}
					let targets = [target],
						evt = _status.event.getParent("useCard");
					targets.addArray(ui.selected.targets);
					if (evt && evt.card == card) {
						targets.addArray(evt.targets);
					}
					return [1, (0.8 * get.cardNameLength(card)) / targets.length];
				},
			},
		},
		mod: {
			aiOrder(player, card, num) {
				if (typeof card == "object" && get.type(card) !== "equip") {
					let cs = get.cardNameLength(card) - player.getHistory("useCard").length - 1;
					if (cs < 0) {
						return num;
					}
					if (cs > 0) {
						return num / 3;
					}
					player._clanjiejian_mod_temp = true;
					let bool = game.hasPlayer(target => {
						if (get.attitude(player, target) <= 0 || !player.canUse(card, target, null, true)) {
							return false;
						}
						return get.effect(target, card, player, player) + get.effect(target, { name: "draw" }, player, player) > 0;
					});
					delete player._clanjiejian_mod_temp;
					if (bool) {
						return num + 15;
					}
				}
			},
		},
	},
	clanhuanghan: {
		audio: 2,
		trigger: { player: "damageEnd" },
		filter(event, player) {
			if (!event.card) {
				return false;
			}
			var num = get.cardNameLength(event.card);
			return typeof num == "number" && num > 0;
		},
		check(event, player) {
			let num = get.cardNameLength(event.card) - player.getDamagedHp();
			if (num >= 0) {
				return true;
			}
			if (num < -1) {
				return false;
			}
			if (
				player.hasSkill("clanbaozu", null, false, false) &&
				player.awakenedSkills.includes("clanbaozu") &&
				player.getHistory("useSkill", evt => {
					return evt.skill == "clanhuanghan";
				}).length
			) {
				return true;
			}
			return false;
		},
		async content(event, trigger, player) {
			player.addTempSkill("clanhuanghan_used");
			player.addMark("clanhuanghan_used");
			const num = player.countMark("clanhuanghan_used");
			await player.draw(get.cardNameLength(trigger.card));
			if (player.isDamaged()) {
				await player.chooseToDiscard(player.getDamagedHp(), "he", true);
			}
			if (num > 1 && player.hasSkill("clanbaozu", null, false, false) && player.awakenedSkills.includes("clanbaozu")) {
				player.restoreSkill("clanbaozu");
				player.popup("保族");
				game.log(player, "恢复了技能", "#g【保族】");
			}
		},
		ai: {
			threaten: 3,
			effect: {
				target(card, player, target) {
					if (!lib.translate[card.name] || !get.tag(card, "damage") || player.hasSkillTag("jueqing", false, target)) {
						return;
					}
					let num = get.cardNameLength(card) - target.getDamagedHp();
					if (num > 0) {
						return [1, 0.8 * num + 0.1];
					}
				},
			},
		},
		subSkill: {
			used: {
				charlotte: true,
				onremove: true,
			},
		},
	},
};

export const translate = {
	clan_zhongyu_prefix: "族",
	clan_zhongyu: "族钟毓",
	clanjiejian: "捷谏",
	clanjiejian_info: "当你于一回合使用第X张牌指定第一个目标后，若此牌不为装备牌，则你可以令一名目标角色摸X张牌。（X为此牌牌名字数）",
	clanhuanghan: "惶汗",
	clanhuanghan_info: `当你受到牌造成的伤害后，你可以摸X张牌并弃置Y张牌（X为此牌牌名字数，Y为你已损失的体力值），然后若此次技能发动不为你本回合首次发动此技能，你重置技能${get.poptip("clanbaozu")}。`,
	"#clanjiejian1": "庙胜之策，不临矢石。",
	"#clanjiejian2": "王者之兵，有征无战。",
	"#clanhuanghan1": "居天子阶下，故诚惶诚恐。",
	"#clanhuanghan2": "战战惶惶，汗出如浆。",
	"#clan_zhongyu:die": "百年钟氏，一朝为尘矣……",
	"#clanbaozu_clan_zhongyu1": "弟会腹有恶谋，不可不防。",
	"#clanbaozu_clan_zhongyu2": "会期大祸将至，请晋公恕之。",
};

export const characterTitle = {
	clan_zhongyu: "础润殷忧",
};

export const rank = "bp";

export const rarity = "epic";
