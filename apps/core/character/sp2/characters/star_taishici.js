import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	star_taishici: {
		sex: "male",
		group: "qun",
		hp: 4,
		skills: ["starchongwei", "starchongzu"],
	},
};

export const skill = {
	//星太史慈
	starchongwei: {
		audio: 2,
		trigger: {
			source: "damageSource",
		},
		mark: true,
		marktext: "围",
		intro: {
			markcount(storage) {
				let num = 3;
				if (typeof storage == "number") {
					num -= storage;
				}
				return Math.max(0, num);
			},
			content(storage, player) {
				let num = 3;
				if (typeof storage == "number") {
					num -= storage;
				}
				num = Math.max(0, num);
				return `计算与其他角色的距离+${num}`;
			},
		},
		async content(event, trigger, player) {
			player.addMark(event.name, 1, false);
			if (player.countMark(event.name) >= 3) {
				await player.recover();
				if (player.getHp() > 0) {
					await player.draw(player.getHp());
				}
				player.setStorage("starchongzu", true);
				await player.removeSkills(event.name);
			}
		},
		onremove: true,
		forced: true,
		mod: {
			globalFrom(from, to, current) {
				const num = Math.max(0, 3 - from.countMark("starchongwei"));
				return current + num;
			},
		},
	},
	starchongzu: {
		audio: 2,
		trigger: {
			player: "useCardAfter",
		},
		filter(event, player) {
			return event.targets?.some(target => target == player);
		},
		async cost(event, trigger, player) {
			let list = [
				["limit", "你使用下一张牌无距离次数限制"],
				["draw", "摸两张牌且此项本回合失效"],
				["damage", "你下次使用牌指定目标后，可对其中一个其他角色造成1点伤害"],
			];
			if (!player.getStorage(event.skill, false)) {
				list.splice(2);
			}
			const result = await player
				.chooseButton([get.prompt(event.skill), [list, "textbutton"]])
				.set("filterButton", button => {
					const { link } = button,
						player = get.player();
					return link != "draw" || !player.hasSkill("starchongzu_used");
				})
				.set("ai", button => {
					const { link } = button;
					return [null, "limit", "damage", "draw"].indexOf(link);
				})
				.forResult();
			if (result.bool) {
				event.result = {
					bool: true,
					cost_data: result.links,
				};
			}
		},
		async content(event, trigger, player) {
			const link = event.cost_data[0];
			switch (link) {
				case "draw": {
					player.addTempSkill(`${event.name}_used`);
					await player.draw(2);
					break;
				}
				case "limit": {
					player
						.when({
							player: "useCard1",
						})
						.step(async (event, trigger, player) => {
							if (trigger.addCount !== false) {
								trigger.addCount = false;
								const stat = player.getStat().card,
									name = trigger.card.name;
								if (typeof stat[name] === "number") {
									stat[name]--;
								}
							}
						})
						.assign({
							mod: {
								cardUsable: () => Infinity,
								targetInRange: () => true,
							},
							ai: {
								presha: true,
							},
						});
					break;
				}
				default: {
					player
						.when({
							player: "useCardToPlayered",
						})
						.filter((evt, player) => evt.targets?.some(target => target != player))
						.step(async (event, trigger, player) => {
							const targets = trigger.targets.filter(target => target != player);
							const result = await player
								.chooseTarget("冲阻：是否对目标角色中的一名其他角色造成1点伤害？", (card, player, target) => {
									return get.event().targetsx.includes(target);
								})
								.set("targetsx", targets)
								.set("ai", target => {
									const player = get.player();
									return get.damageEffect(target, player, player);
								})
								.forResult();
							if (result.bool) {
								const target = result.targets[0];
								player.line(target);
								await target.damage(player);
							}
						});
					break;
				}
			}
		},
		subSkill: {
			used: {
				charlotte: true,
			},
		},
		derivation: "starchongzu_rewrite",
	},
};

export const translate = {
	star_taishici: "星太史慈",
	star_taishici_prefix: "星",
	starchongwei: "重围",
	starchongwei_info: `锁定技，你计算与其他角色的距离+3。当你造成伤害后，此数值-1，减少至0时你回复1点体力并摸体力值张牌，修改${get.poptip("starchongzu")}并失去此技能。`,
	starchongzu: "冲阻",
	starchongzu_info: "你使用指定自己为目标的牌结算完成后，可选择一项：1.你使用下一张牌无距离次数限制；2.摸两张牌且此项本回合失效。",
	starchongzu_rewrite: "冲阻·改",
	starchongzu_rewrite_info: "你使用指定自己为目标的牌结算完成后，可选择一项：1.你使用下一张牌无距离次数限制；2.摸两张牌且此项本回合失效；3.你下次使用牌指定目标后，可对其中一个其他角色造成1点伤害。",
	"#starchongwei1": "敌聚如蝗，不可等闲视之。",
	"#starchongwei2": "贼围甚密，唯乘夜伺隙。",
	"#starchongzu1": "黄天已死，北海当立！",
	"#starchongzu2": "三日练靶，今日便穿汝喉舌！",
	"#star_taishici:die": "士为知已者死，何憾之有？",
};

export const dynamicTranslate = {
	starchongzu(player) {
		if (player.getStorage("starchongzu", false)) {
			return lib.translate["starchongzu_rewrite_info"];
		}
		return lib.translate["starchongzu_info"];
	},
};

export const characterTitle = {
	star_taishici: "信义为先",
};

export const rank = "bp";

export const rarity = "rare";
