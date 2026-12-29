import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	hs_caohuan: {
		sex: "male",
		group: "wei",
		hp: 3,
		skills: ["hsjunwei", "hsmoran"],
	},
};

export const skill = {
	//青史曹奂
	hsjunwei: {
		enable: "chooseToUse",
		usable: 1,
		filterCard(card) {
			if (!ui.selected.cards.length) {
				return true;
			}
			return get.color(card) === get.color(ui.selected.cards[0]);
		},
		viewAsFilter(player) {
			return player.countCards("hes") > 1;
		},
		viewAs: {
			name: "wuxie",
			storage: {
				hsjunwei: true,
			},
		},
		selectCard: 2,
		position: "hes",
		prompt: "将两张颜色相同的牌当无懈可击使用",
		check(card) {
			return 8 - get.value(card);
		},
		group: ["hsjunwei_effect"],
		subSkill: {
			effect: {
				trigger: { player: "useCardToEnd" },
				filter(event, player) {
					if (event.card.name !== "wuxie" || !event.card?.storage?.hsjunwei || event.getParent()._neutralized) {
						return false;
					}
					const card = event.getParent().respondTo?.[1];
					const evt = event.getParent(6);
					if (!card) {
						return false;
					}
					const info = get.info(card);
					const bool1 = evt.targets && info.allowMultiple !== false && !info.multitarget;
					const bool2 = game.hasPlayer(target => !evt.targets?.includes(target) && lib.filter.targetEnabled2(card, evt.player, target));
					event.set("respondToEvent", evt);
					return bool1 && bool2;
				},
				async cost(event, trigger, player) {
					const evt = trigger.respondToEvent;
					const targets = evt.targets;
					const source = evt.player;
					const card = evt.card;
					event.result = await player
						.chooseTarget({
							prompt: `###${get.prompt("hsjunwei")}###令至多两名角色也成为${get.translation(card)}的目标`,
							selectTarget: [1, 2],
							filterTarget: (card, player, target) => !get.event().targets.includes(target) && lib.filter.targetEnabled2(get.event().card, get.event().sourcex, target),
							ai: target => get.effect(target, get.event().card, get.event().sourcex, get.player()),
						})
						.set("targets", targets)
						.set("sourcex", source)
						.set("card", card)
						.forResult();
				},
				async content(event, trigger, player) {
					const evt = trigger.respondToEvent;
					const targets = event.targets.sortBySeat(evt.player);
					evt.targets.addArray(targets);
					game.log(targets, "也成为", evt.card, "的目标");
				},
			},
		},
	},
	hsmoran: {
		trigger: { player: "damageEnd" },
		forced: true,
		filter(event, player) {
			return event.num > 0;
		},
		async content(event, trigger, player) {
			const list = [1, 2, 3];
			const result = await player
				.chooseControl({
					controls: list,
					prompt: "默然：你选择于一至三个回合结束后（包含此回合）摸两倍所选回合数量的牌，在此期间中你的所有技能失效。",
					ai: () => get.rand(0, 2),
				})
				.forResult();
			if (result?.control) {
				const skill = `${event.name}_draw`;
				const num = result.control;
				player.addMark(skill, num, false);
				player.storage[`${skill}_num`] = num * 2;
				player.addSkill(skill);
				player.addTempSkill("baiban", { player: "dieAfter" });
			}
		},
		subSkill: {
			draw: {
				onremove(player, skill) {
					delete player.storage[skill];
					delete player.storage[`${skill}_num`];
					player.removeSkill("baiban");
				},
				trigger: { global: "phaseEnd" },
				charlotte: true,
				direct: true,
				filter(event, player) {
					return player.hasMark("hsmoran_draw");
				},
				async content(event, trigger, player) {
					player.removeMark(event.name, 1, false);
					if (!player.hasMark(event.name)) {
						const num = player.storage[`${event.name}_num`];
						player.logSkill("hsmoran");
						player.removeSkill(event.name);
						player.draw(num);
					}
				},
				mark: true,
				intro: {
					content(storage, player, skill) {
						return `${storage}个回合结束后你摸${player.storage[`${skill}_num`]}张牌`;
					},
				},
			},
		},
	},
};

export const translate = {
	hs_caohuan: "青史曹奂",
	hs_caohuan_prefix: "青史",
	hsjunwei: "君威",
	hsjunwei_info: "每回合限一次，你可以将两张颜色相同的牌当作【无懈可击】使用，生效后你可以为目标普通锦囊牌选择另外至多两名额外目标角色。",
	hsmoran: "默然",
	hsmoran_info: "锁定技，当你受到伤害后，你选择于一至三个回合结束后（包含此回合）摸两倍所选回合数量的牌，在此期间中你的所有技能失效。",
};

export const characterTitle = {
	hs_caohuan: "陈留王",
};

export const characterIntro = {
	hs_caohuan: "曹奂（246年～302年），原名曹璜，以名讳难避，改名奂，字景明，三国时期曹魏末代皇帝。魏武帝曹操之孙，燕王曹宇之子，奉魏明帝曹叡之祀。曹奂出生于燕王宫。甘露三年（258年），被封为常道乡公。甘露五年（260年）五月，魏帝曹髦被杀，司马昭与众臣商议，立曹奂为帝，同年六月初二曹奂即皇帝位，改年号为景元。咸熙元年（264年），以曹奂为皇帝的魏国朝廷，宣布废除屯田官，以均政役。次年，司马炎篡夺魏国政权，建立西晋，史称晋武帝，魏国自此灭亡。十一月十七日，晋武帝封曹奂为陈留王。太安元年（302年），曹奂去世，谥号为元。",
};

export const rank = "b";

export const rarity = "rare";
