import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	key_michiru: {
		sex: "female",
		group: "key",
		hp: 3,
		skills: ["michiru_sheyuan"],
		names: "远野|小满",
	},
};

export const skill = {
	michiru_sheyuan: {
		charlotte: true,
		enable: "chooseToUse",
		filter(event, player) {
			if (player.hasSkill("michiru_sheyuan_round")) {
				return false;
			}
			let hs = player.getCards("h");
			if (!hs.length) {
				return false;
			}
			for (const i of hs) {
				if (i.hasGaintag("minagi_tag")) {
					return false;
				}
				if (!game.checkMod(i, player, "unchanged", "cardEnabled2", player)) {
					return false;
				}
			}
			for (const name of lib.inpile) {
				let type = get.type(name);
				if (type != "basic" && type != "trick") {
					return false;
				}
				let card = get.autoViewAs({ name: name }, hs);
				if (event.filterCard(card, player, event)) {
					return true;
				}
				if (name == "sha") {
					for (const nature of lib.inpile_nature) {
						card.nature = nature;
						if (event.filterCard(card, player, event)) {
							return true;
						}
					}
				}
			}
			return false;
		},
		hiddenCard(player, name) {
			let type = get.type(name);
			if (type != "basic" && type != "trick") {
				return false;
			}
			if (player.hasSkill("michiru_sheyuan_round")) {
				return false;
			}
			let hs = player.getCards("h");
			if (!hs.length) {
				return false;
			}
			if (_status.connectMode) {
				return true;
			}
			for (const i of hs) {
				if (i.hasGaintag("minagi_tag")) {
					return false;
				}
				if (!game.checkMod(i, player, "unchanged", "cardEnabled2", player)) {
					return false;
				}
			}
			return true;
		},
		chooseButton: {
			dialog(event, player) {
				let list = [],
					hs = player.getCards("h");
				for (const name of lib.inpile) {
					let type = get.type(name);
					if (type != "basic" && type != "trick") {
						continue;
					}
					let card = get.autoViewAs({ name: name }, hs);
					if (event.filterCard(card, player, event)) {
						list.push([type, "", name]);
					}
					if (name == "sha") {
						for (const nature of lib.inpile_nature) {
							card.nature = nature;
							if (event.filterCard(card, player, event)) {
								list.push([type, "", name, nature]);
							}
						}
					}
				}
				return ui.create.dialog("舍愿", [list, "vcard"], "hidden");
			},
			check(button) {
				let player = _status.event.player;
				let card = {
					name: button.link[2],
					nature: button.link[3],
				};
				if (_status.event.getParent().type == "phase") {
					return player.getUseValue(card, null, true);
				}
				return 1;
			},
			backup(links, player) {
				return {
					viewAs: {
						name: links[0][2],
						nature: links[0][3],
					},
					filterCard: true,
					position: "h",
					selectCard: -1,
					onuse(result, player) {
						player.addTempSkill("michiru_sheyuan_round", "roundStart");
					},
				};
			},
			prompt(links, player) {
				return "将所有手牌当做" + (get.translation(links[0][3]) || "") + get.translation(links[0][2]) + "使用，然后摸等量的牌";
			},
		},
		ai: {
			respondSha: true,
			respondShan: true,
			skillTagFilter(player, tag, arg) {
				return lib.skill.michiru_sheyuan.hiddenCard(player, "s" + tag.slice(8));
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
			round: {
				charlotte: true,
				trigger: { player: "useCardAfter" },
				forced: true,
				popup: false,
				filter(event, player) {
					return event.skill == "michiru_sheyuan_backup";
				},
				async content(event, trigger, player) {
					await player.draw(trigger.cards.length);
				},
			},
			backup: {},
		},
	},
};

export const translate = {
	key_michiru: "远野小满",
	michiru_sheyuan: "舍愿",
	michiru_sheyuan_info: "异能技，每轮限一次。若你没有“米券”，则你可以将所有手牌当做任意基本牌或普通锦囊牌使用，然后摸等量的牌。",
	michiru_sheyuan_append: `<span style="font-family:yuanli">异能技：带有Charlotte标签，带有该标签的技能不受【技能失效】效果以及【技能失去】效果的影响</span>`,
};

export const rarity = "legend";
