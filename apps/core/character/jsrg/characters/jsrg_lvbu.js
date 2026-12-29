import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	jsrg_lvbu: {
		sex: "male",
		group: "qun",
		hp: 5,
		skills: ["jsrgwuchang", "jsrgqingjiao", "jsrgchengxu"],
		doubleGroup: ["shu", "qun"],
	},
};

export const skill = {
	//吕布
	jsrgwuchang: {
		forbid: ["guozhan"],
		trigger: {
			player: "gainAfter",
			global: "loseAsyncAfter",
		},
		forced: true,
		filter(event, player) {
			let cards = event.getg(player);
			if (!cards.length) {
				return false;
			}
			return game.hasPlayer(current => {
				if (current == player) {
					return false;
				}
				return event.getl(current).cards2.length;
			});
		},
		group: "jsrgwuchang_add",
		async content(event, trigger, player) {
			const targets = game.filterPlayer(current => current !== player && trigger.getl(current).cards2.length > 0);
			const target = targets[0];
			await player.changeGroup(target.group);
			player.popup(target.group + "2", get.groupnature(target.group, "raw"));
		},
		subSkill: {
			add: {
				trigger: {
					source: "damageBegin1",
				},
				filter(event, player) {
					if (!event.card || !["sha", "juedou"].includes(event.card.name) || event.getParent().type != "card") {
						return false;
					}
					return event.player.group == player.group;
				},
				forced: true,
				async content(event, trigger, player) {
					trigger.num++;
					const group = "qun";
					await player.changeGroup(group);
					player.popup(group + "2", get.groupnature(group, "raw"));
				},
			},
		},
	},
	jsrgqingjiao: {
		enable: "phaseUse",
		filter(event, player) {
			if (player.group != "qun") {
				return false;
			}
			if (!player.countCards("hes")) {
				return false;
			}
			const list = player.getStorage("jsrgqingjiao_used");
			return (
				(!list.includes("tuixinzhifu") &&
					game.hasPlayer(current => {
						return current.countCards("h") > player.countCards("h");
					})) ||
				(!list.includes("chenghuodajie") &&
					game.hasPlayer(current => {
						return current.countCards("h") < player.countCards("h");
					}))
			);
		},
		groupSkill: "qun",
		position: "hes",
		filterCard: true,
		selectCard: 1,
		discard: false,
		lose: false,
		delay: false,
		filterTarget(card, player, target) {
			let mod = game.checkMod(ui.selected.cards[0], player, "unchanged", "cardEnabled2", player);
			if (!mod) {
				return false;
			}
			let del = target.countCards("h") - player.countCards("h");
			if (del == 0) {
				return false;
			}
			let name = del > 0 ? "tuixinzhifu" : "chenghuodajie";
			if (player.getStorage("jsrgqingjiao_used").includes(name)) {
				return false;
			}
			return player.canUse({ name: name, cards: ui.selected.cards }, target);
		},
		async content(event, trigger, player) {
			const { target, cards } = event;
			const del = target.countCards("h") - player.countCards("h");
			const name = del > 0 ? "tuixinzhifu" : "chenghuodajie";
			player.addTempSkill("jsrgqingjiao_used", "phaseUseAfter");
			player.markAuto("jsrgqingjiao_used", name);
			await player.useCard({
				card: get.autoViewAs({ name: name }),
				cards,
				targets: [target],
			});
		},
		ai: {
			order: 7,
			result: {
				player(player, target) {
					let name = target.countCards("h") > player.countCards("h") ? "tuixinzhifu" : "chenghuodajie";
					let list = [];
					if (ui.selected.cards.length) {
						list.addArray(ui.selected.cards);
					}
					let card = get.autoViewAs({ name: name }, list);
					return get.effect(target, card, player, player);
				},
			},
		},
		subSkill: {
			used: {
				onremove: true,
				charlotte: true,
			},
		},
	},
	jsrgchengxu: {
		trigger: { player: "useCard" },
		forced: true,
		locked: false,
		filter(event, player) {
			if (player.group != "shu") {
				return false;
			}
			return game.hasPlayer(current => {
				return current != player && current.group == player.group;
			});
		},
		groupSkill: "shu",
		async content(event, trigger, player) {
			trigger.directHit.addArray(game.filterPlayer(current => current != player && current.group == player.group));
		},
		ai: {
			directHit_ai: true,
			skillTagFilter(player, tag, arg) {
				return player.group == "shu" && player.group == arg.target.group;
			},
		},
	},
};

export const translate = {
	jsrg_lvbu: "承吕布",
	jsrg_lvbu_prefix: "承",
	jsrgwuchang: "无常",
	jsrgwuchang_info: "锁定技。①当你获得其他角色的牌后，你变更势力为与其相同。②当你使用【杀】或【决斗】对与你势力相同的目标角色造成伤害时，此伤害+1，然后变更势力为群。",
	jsrgqingjiao: "轻狡",
	jsrgqingjiao_info: `群势力技。出牌阶段各限一次。你可以将一张牌当${get.poptip("tuixinzhifu")}/${get.poptip("chenghuodajie")}对一名手牌数大于/小于你的角色使用。`,
	jsrgchengxu: "乘虚",
	jsrgchengxu_info: "蜀势力技。与你势力相同的其他角色不能响应你使用的牌。",
};

export const characterTitle = {
	jsrg_lvbu: "虎视中原",
};

export const rank = "c";

export const rarity = "rare";
