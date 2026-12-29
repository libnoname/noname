import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	key_inari: {
		sex: "female",
		group: "key",
		hp: 2,
		skills: ["inari_baiwei", "inari_huhun"],
		names: "空门|稻荷",
	},
};

export const skill = {
	//稻荷
	inari_baiwei: {
		enable: ["chooseToUse", "chooseToRespond"],
		hiddenCard(player, name) {
			return name != "du" && get.type(name) == "basic" && player.countCards("hes", { suit: "diamond" }) > 0;
		},
		filter(event, player) {
			if (event.type == "wuxie" || !player.countCards("hse", { suit: "diamond" })) {
				return false;
			}
			for (let i = 0; i < lib.inpile.length; i++) {
				let name = lib.inpile[i];
				if (name != "du" && get.type(name) == "basic" && event.filterCard(get.autoViewAs({ name: name }, "unsure"), player, event)) {
					return true;
				}
			}
			return false;
		},
		chooseButton: {
			dialog(event, player) {
				let list = [];
				for (let i = 0; i < lib.inpile.length; i++) {
					let name = lib.inpile[i];
					if (name == "du") {
						continue;
					}
					if (name == "sha") {
						list.push(["基本", "", "sha"]);
						for (const j of lib.inpile_nature) {
							list.push(["基本", "", name, j]);
						}
					} else if (get.type(name) == "basic") {
						list.push(["基本", "", name]);
					}
				}
				return ui.create.dialog("摆尾", [list, "vcard"], "hidden");
			},
			filter(button, player) {
				return _status.event.getParent().filterCard(get.autoViewAs({ name: button.link[2] }, "unsure"), player, _status.event.getParent());
			},
			check(button) {
				if (_status.event.getParent().type == "phase") {
					let player = _status.event.player;
					let fakecard = {
						name: button.link[2],
						nature: button.link[3],
					};
					if (player.getUseValue(fakecard) > 0) {
						return get.order(fakecard);
					}
					return 0;
				}
				return 1;
			},
			backup(links, player) {
				return {
					selectCard: 1,
					filterCard: { suit: "diamond" },
					popname: true,
					check(card) {
						if (get.type(card) == "basic") {
							return 6;
						}
						return 1 / Math.max(0.1, get.value(card));
					},
					position: "hse",
					viewAs: { name: links[0][2], nature: links[0][3] },
				};
			},
			prompt(links, player) {
				return "将一张♦牌当做" + (get.translation(links[0][3]) || "") + get.translation(links[0][2]) + "使用或打出";
			},
		},
		ai: {
			order(item, player) {
				if (player && _status.event.type == "phase") {
					let max = 0;
					for (let i = 0; i < lib.inpile.length; i++) {
						let name = lib.inpile[i];
						if (get.type(name) == "basic" && player.getUseValue({ name: name }) > 0) {
							let temp = get.order({ name: name });
							if (temp > max) {
								max = temp;
							}
						}
					}
					if (max > 0) {
						max += 0.5;
					}
					return max;
				}
				return 4;
			},
			result: {
				player: 1,
			},
			respondSha: true,
			fireAttack: true,
			skillTagFilter(player, tag) {
				return tag == "fireAttack" || player.countCards("he", { suit: "diamond" }) > 0;
			},
		},
		group: ["inari_baiwei_draw"],
	},
	inari_baiwei_draw: {
		trigger: { player: ["useCardAfter", "respondAfter"] },
		forced: true,
		popup: false,
		filter(event, player) {
			return event.skill && event.skill.indexOf("inari_baiwei") == 0;
		},
		async content(event, trigger, player) {
			await player.draw();
		},
	},
	inari_huhun: {
		mod: {
			suit(card, suit) {
				if (suit == "club") {
					return "diamond";
				}
			},
			maxHandcard(player, num) {
				return num + 1;
			},
		},
	},
};

export const translate = {
	key_inari: "稻荷",
	//〖破围〗不会因为〖铁骑〗无效
	inari_baiwei: "摆尾",
	inari_baiwei_draw: "摆尾",
	inari_baiwei_info: "你可以将一张♦牌当做任意基本牌使用或打出。此牌结算完成后，你摸一张牌。",
	//你不能以此法使用【毒】
	inari_baiwei_backup: "摆尾",
	inari_baiwei_sha: "摆尾",
	inari_baiwei_shan: "摆尾",
	inari_huhun: "狐魂",
	inari_huhun_info: "锁定技，你的♣牌的花色均视为♦。你的手牌上限+1。",
};

export const rank = "ap";

export const rarity = "legend";
