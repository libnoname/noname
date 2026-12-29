import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	std_jiangwan: {
		sex: "male",
		group: "shu",
		hp: 3,
		skills: ["stdruwu", "stdchengshi"],
	},
};

export const skill = {
	//蒋琬
	stdruwu: {
		audio: "olxvfa",
		enable: "chooseToUse",
		filter(event, player) {
			if (!event.stdruwu || !event.stdruwu.length) {
				return false;
			}
			if (event.filterCard(get.autoViewAs({ name: "juedou" }, "unsure"), player, event)) {
				return true;
			}
			if (event.filterCard(get.autoViewAs({ name: "wuzhong" }, "unsure"), player, event)) {
				return true;
			}
			return false;
		},
		onChooseToUse(event) {
			if (game.online || event.stdruwu) {
				return;
			}
			var list = event.player.getCards("e");
			var history = game.getGlobalHistory("everything", evt => evt.player == event.player && evt.name == "equip");
			list = list.filter(card => {
				return !history.some(evt => evt.cards && evt.cards.includes(card));
			});
			event.set("stdruwu", list);
		},
		chooseButton: {
			dialog(event, player) {
				var list = [];
				if (event.filterCard(get.autoViewAs({ name: "juedou" }, "unsure"), player, event)) {
					list.push(["锦囊", "", "juedou"]);
				}
				if (event.filterCard(get.autoViewAs({ name: "wuzhong" }, "unsure"), player, event)) {
					list.push(["锦囊", "", "wuzhong"]);
				}
				return ui.create.dialog("儒武", [list, "vcard"]);
			},
			check(button) {
				if (_status.event.getParent().type != "phase") {
					return 1;
				}
				var player = _status.event.player;
				return player.getUseValue({
					name: button.link[2],
					nature: button.link[3],
				});
			},
			backup(links, player) {
				return {
					filterCard(card) {
						return _status.event.stdruwu.includes(card);
					},
					position: "e",
					audio: "olxvfa",
					popname: true,
					check(card) {
						return 8 - get.value(card);
					},
					viewAs: { name: links[0][2] },
				};
			},
			prompt(links, player) {
				return "将装备区里的一张牌当做" + get.translation(links[0][2]) + "使用";
			},
		},
		hiddenCard(player, name) {
			var list = player.getCards("e");
			var history = game.getGlobalHistory("everything", evt => evt.player == player && evt.name == "equip");
			list = list.filter(card => {
				return !history.some(evt => evt.cards && evt.cards.includes(card));
			});
			if (!list.length) {
				return false;
			}
			return ["juedou", "wuzhong"].includes(name);
		},
		ai: {
			order: 1,
			result: {
				player(player) {
					if (_status.event.dying) {
						return get.attitude(player, _status.event.dying);
					}
					return 1;
				},
			},
		},
	},
	stdchengshi: {
		audio: "spjincui",
		trigger: {
			global: "die",
		},
		filter(event, player) {
			return event.player != player;
		},
		check(event, player) {
			return event.player.countCards("e") > player.countCards("e");
		},
		logTarget: "player",
		skillAnimation: true,
		limited: true,
		animationColor: "fire",
		seatRelated: "changeSeat",
		async content(event, trigger, player) {
			const target = event.targets[0];
			player.awakenSkill(event.name);
			game.broadcastAll(
				function (target1, target2) {
					game.swapSeat(target1, target2);
				},
				player,
				target
			);
			await player.swapEquip(target);
		},
		mark: true,
		intro: {
			content: "limited",
		},
		init: (player, skill) => (player.storage[skill] = false),
	},
};

export const translate = {
	std_jiangwan: "标蒋琬",
	std_jiangwan_prefix: "标",
	stdruwu: "儒武",
	stdruwu_info: "你可以将装备区内一张不为本回合置入的装备牌当【无中生有】或【决斗】使用。",
	stdchengshi: "承事",
	stdchengshi_info: "限定技，当一名其他角色死亡时，你可以与其交换座次和装备区内的牌。",
};

export const characterTitle = {
	std_jiangwan: "方整威重",
};

export const rank = "bp";

export const rarity = "rare";
