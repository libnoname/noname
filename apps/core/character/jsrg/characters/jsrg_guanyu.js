import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	jsrg_guanyu: {
		sex: "male",
		group: "shu",
		hp: 5,
		skills: ["jsrgguanjue", "jsrgnianen"],
		groupBorder: "wei",
	},
};

export const skill = {
	//关羽
	jsrgguanjue: {
		trigger: {
			player: ["useCard", "respond"],
		},
		filter(event, player) {
			return lib.suit.includes(get.suit(event.card));
		},
		forced: true,
		async content(event, trigger, player) {
			const targets = game.filterPlayer(current => current != player);
			const suit = get.suit(trigger.card);
			for (const target of targets) {
				target.addTempSkill("jsrgguanjue_ban");
				target.markAuto("jsrgguanjue_ban", [suit]);
			}
		},
		subSkill: {
			ban: {
				onremove: true,
				charlotte: true,
				mod: {
					cardEnabled(card, player) {
						if (player.getStorage("jsrgguanjue_ban").includes(get.suit(card))) {
							return false;
						}
					},
					cardRespondable(card, player) {
						if (player.getStorage("jsrgguanjue_ban").includes(get.suit(card))) {
							return false;
						}
					},
					cardSavable(card, player) {
						if (player.getStorage("jsrgguanjue_ban").includes(get.suit(card))) {
							return false;
						}
					},
				},
				mark: true,
				marktext: "绝",
				intro: {
					content: "本回合内不能使用或打出$的牌",
				},
			},
		},
	},
	jsrgnianen: {
		enable: ["chooseToUse", "chooseToRespond"],
		filter(event, player) {
			if (!player.countCards("hes")) {
				return false;
			}
			for (let name of lib.inpile) {
				if (get.type2(name) != "basic") {
					continue;
				}
				let card = { name: name };
				if (event.filterCard(get.autoViewAs(card, "unsure"), player, event)) {
					return true;
				}
				if (name == "sha") {
					for (let nature of lib.inpile_nature) {
						card.nature = nature;
						if (event.filterCard(get.autoViewAs(card, "unsure"), player, event)) {
							return true;
						}
					}
				}
			}
			return false;
		},
		derivation: "mashu",
		chooseButton: {
			dialog(event, player) {
				let list = [];
				for (let name of lib.inpile) {
					if (name == "sha") {
						if (event.filterCard(get.autoViewAs({ name }, "unsure"), player, event)) {
							list.push(["基本", "", "sha"]);
						}
						for (let nature of lib.inpile_nature) {
							if (event.filterCard(get.autoViewAs({ name, nature }, "unsure"), player, event)) {
								list.push(["基本", "", "sha", nature]);
							}
						}
					} else if (get.type(name) == "basic" && event.filterCard(get.autoViewAs({ name }, "unsure"), player, event)) {
						list.push(["基本", "", name]);
					}
				}
				let dialog = ui.create.dialog("念恩", [list, "vcard"]);
				dialog.direct = true;
				return dialog;
			},
			filter(button, player) {
				return _status.event.getParent().filterCard(get.autoViewAs({ name: button.link[2], nature: button.link[3] }, "unsure"), player, _status.event.getParent());
			},
			check(button) {
				if (_status.event.getParent().type != "phase") {
					return 1;
				}
				let player = _status.event.player;
				if (["wugu", "zhulu_card", "yiyi", "lulitongxin", "lianjunshengyan", "diaohulishan"].includes(button.link[2])) {
					return 0;
				}
				return player.getUseValue({
					name: button.link[2],
					nature: button.link[3],
				});
			},
			backup(links, player) {
				return {
					audio: "jsrgnianen",
					filterCard: true,
					popname: true,
					check(card) {
						return 8 - get.value(card);
					},
					position: "hes",
					viewAs: { name: links[0][2], nature: links[0][3] },
					log: false,
					async precontent(event, trigger, player) {
						player.logSkill("jsrgnianen");
						const card = event.result.card;
						if ((card != null && get.color(card, player) != "red") || get.name(card) != "sha" || get.natureList(card).length) {
							player.tempBanSkill("jsrgnianen");
							player.addTempSkill("jsrgnianen_blocker");
							player.addAdditionalSkill("jsrgnianen_blocker", "mashu");
						}
					},
				};
			},
			prompt(links, player) {
				return "将一张牌当做" + (get.translation(links[0][3]) || "") + get.translation(links[0][2]) + "使用";
			},
		},
		hiddenCard(player, name) {
			if (!lib.inpile.includes(name)) {
				return false;
			}
			let type = get.type2(name);
			return type == "basic" && player.countCards("hes") > 0 && !player.isTempBanned("jsrgnianen");
		},
		ai: {
			fireAttack: true,
			respondSha: true,
			respondShan: true,
			skillTagFilter(player) {
				if (!player.countCards("hes") || player.isTempBanned("jsrgnianen")) {
					return false;
				}
			},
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
		subSkill: {
			blocker: {
				charlotte: true,
				mark: true,
				marktext: "恩",
				intro: { content: "视为拥有〖马术〗" },
			},
		},
	},
};

export const translate = {
	jsrg_guanyu: "承关羽",
	jsrg_guanyu_prefix: "承",
	jsrgguanjue: "冠绝",
	jsrgguanjue_info: "锁定技，当你使用或打出有花色的牌时，你令所有其他角色于此回合内不能使用或打出该花色的牌。",
	jsrgnianen: "念恩",
	jsrgnianen_info: `你可以将一张牌当任意基本牌使用或打出，然后若此牌不为红色或你以此法使用或打出的牌不为普通【杀】，则直到此回合结束，该技能失效且你视为拥有${get.poptip("mashu")}。`,
};

export const characterTitle = {
	jsrg_guanyu: "羊左之义",
};

export const rank = "d";

export const rarity = "rare";
