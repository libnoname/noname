import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	liupan: {
		sex: "male",
		group: "qun",
		hp: 4,
		skills: ["olpijing"],
	},
};

export const skill = {
	//刘磐
	olpijing: {
		audio: 2,
		trigger: { player: "useCardToPlayered" },
		filter(event, player) {
			return (event.card.name == "sha" || get.type(event.card) == "trick") && event.targets.length == 1;
		},
		usable: 1,
		locked: false,
		async cost(event, trigger, player) {
			const num = Math.max(1, player.getDamagedHp());
			event.result = await player
				.chooseTarget(get.prompt(event.skill), [1, num], (card, player, target) => {
					const trigger = get.event().getTrigger();
					if (target == player) {
						return false;
					}
					if (trigger.targets.includes(target)) {
						return true;
					}
					return lib.filter.targetEnabled2(trigger.card, player, target) && lib.filter.targetInRange(trigger.card, player, target);
				})
				.set("ai", target => {
					const player = get.event().player,
						trigger = get.event().getTrigger();
					return (trigger.targets.includes(target) ? -1 : 1) * get.effect(target, trigger.card, player, player) * (target.getStorage("olpijing_effect").includes(player) ? 2 : 1) + get.effect(target, { name: "shunshou_copy2" }, player, player);
				})
				.set("prompt2", "令至多" + get.cnNumber(num) + "名角色成为或取消成为" + get.translation(trigger.card) + "的目标并随机交给你一张牌")
				.forResult();
		},
		async content(event, trigger, player) {
			const targets = event.targets;
			for (const i of targets) {
				trigger.targets[!trigger.targets.includes(i) ? "add" : "remove"](i);
			}
			for (const target of targets) {
				target.addSkill("olpijing_effect");
				target.markAuto("olpijing_effect", [player]);
				const cards = target.getGainableCards(player, "he");
				if (cards.length) {
					await target.give(cards.randomGets(1), player);
				}
			}
		},
		mod: {
			aiOrder(player, card, num) {
				if (!(card.name == "sha" || get.type(card) == "trick")) {
					return;
				}
				const info = get.info(card);
				if (
					info &&
					!info.notarget &&
					(info.toself || info.singleCard || !info.selectTarget || info.selectTarget == 1) &&
					game.countPlayer(target => {
						if (get.effect(target, card, player, player) <= 0) {
							return false;
						}
						return lib.filter.targetEnabled2(card, player, target) && lib.filter.targetInRange(card, player, target);
					}) > 1
				) {
					return num + 0.01;
				}
			},
		},
		subSkill: {
			effect: {
				charlotte: true,
				onremove: true,
				intro: {
					content: "使用的下一张基本牌或普通锦囊牌指定唯一目标时，可指定$为额外目标或摸一张牌",
				},
				trigger: { player: "useCardToPlayer" },
				filter(event, player) {
					return (get.type(event.card) == "basic" || get.type(event.card) == "trick") && event.targets.length == 1;
				},
				forced: true,
				popup: false,
				async content(event, trigger, player) {
					const storage = player.getStorage("olpijing_effect");
					player.removeSkill("olpijing_effect");
					const { bool, targets } = await player
						.chooseTarget("披荆：请选择此牌的额外目标", [1, storage.length], (card, player, target) => {
							const trigger = get.event().getTrigger();
							return !trigger.targets.includes(target) && get.event().storage.includes(target) && lib.filter.targetEnabled2(trigger.card, player, target) && lib.filter.targetInRange(trigger.card, player, target);
						})
						.set("prompt2", "不选择的角色视为你选择摸牌项")
						.set("ai", target => {
							const player = get.event().player,
								trigger = get.event().getTrigger();
							return get.effect(target, trigger.card, player, player) - get.effect(player, { name: "draw" }, player, player);
						})
						.set("storage", storage)
						.forResult();
					if (bool) {
						player.line(targets);
						trigger.targets.addArray(targets);
						if (storage.length - targets.length > 0) {
							player.draw(storage.length - targets.length);
						}
					} else {
						player.draw(storage.length);
					}
				},
			},
		},
	},
};

export const translate = {
	liupan: "刘磐",
	olpijing: "披荆",
	olpijing_info: "每回合限一次，当你使用【杀】或普通锦囊牌指定唯一目标后，你可以令至多X名其他角色成为或取消成为此牌的额外目标并依次随机交给你一张牌（X为你已损失的体力值且X至少为1）。这些角色下次使用基本牌或普通锦囊牌指定唯一目标时，其可令你成为此牌的额外目标或摸一张牌。",
	"#olpijing1": "今青锋在手，必破敌军于域外。",
	"#olpijing2": "荆楚多锦绣，安能丧于小儿之手！",
	"#liupan:die": "今袍泽离散，无以为战……",
};

export const characterTitle = {
	liupan: "骁隽悍勇",
};

export const characterIntro = {
	liupan: "刘磐（生卒年不详），山阳高平人，荆州牧刘表从子。与南阳人黄忠共守长沙攸县。为人骁勇，数次为寇于艾、西安诸县。江东孙策于是分海昏、建昌为左右六县，以东莱太史慈为建昌都尉，治海昏，并督诸将共拒刘磐。于是刘磐绝迹不复为寇。",
};

export const rank = "c";

export const rarity = "junk";
