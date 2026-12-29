import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	prp_zhugeliang: {
		sex: "male",
		group: "shu",
		hp: 3,
		skills: ["nsxingyun", "nshanlang"],
		names: "诸葛|亮",
		clans: ["琅琊诸葛氏"],
	},
};

export const skill = {
	//派对浪客
	nsxingyun: {
		audio: 2,
		enable: "chooseToUse",
		getSixiang(card) {
			if (typeof card == "string") {
				card = { name: card };
			}
			if (card.name == "shan") {
				return "玄武";
			}
			var type = get.type(card, null, false);
			if (type == "delay") {
				return "朱雀";
			}
			if (get.tag(card, "damage")) {
				return "白虎";
			}
			if (get.tag(card, "recover")) {
				return "玄武";
			}
			if (type == "trick") {
				return "青龙";
			}
			return false;
		},
		filter(event, player) {
			if (player.hasSkill("nsxingyun_round")) {
				return false;
			}
			var list = player.getStorage("nsxingyun");
			if (list.length >= 4) {
				return false;
			}
			for (var i of lib.inpile) {
				var type = lib.skill.nsxingyun.getSixiang(i);
				if (!type || list.includes(type)) {
					continue;
				}
				if (event.filterCard(get.autoViewAs({ name: i }, "unsure"), player, event)) {
					return true;
				}
				if (i == "sha") {
					for (var j of lib.inpile_nature) {
						if (event.filterCard(get.autoViewAs({ name: i, nature: j }, "unsure"), player, event)) {
							return true;
						}
					}
				}
			}
			return false;
		},
		chooseButton: {
			dialog(event, player) {
				var map = { 青龙: [], 朱雀: [], 白虎: [], 玄武: [] };
				var list = player.getStorage("nsxingyun");
				for (var i of lib.inpile) {
					var type = lib.skill.nsxingyun.getSixiang(i);
					if (!type || list.includes(type)) {
						continue;
					}
					if (event.filterCard({ name: i }, player, event)) {
						map[type].push([get.type2(i, false), "", i]);
					}
					if (i == "sha") {
						for (var j of lib.inpile_nature) {
							if (event.filterCard({ name: i, nature: j }, player, event)) {
								map[type].push([get.type2(i, false), "", i, j]);
							}
						}
					}
				}
				var dialog = ["星陨", "hidden"];
				for (var i in map) {
					if (map[i].length > 0) {
						dialog.push('<div class="text center">' + i + "</div>");
						dialog.push([map[i], "vcard"]);
					}
				}
				return ui.create.dialog.apply(ui.create, dialog);
			},
			filter(button, player) {
				return _status.event.getParent().filterCard(
					{
						name: button.link[2],
						nature: button.link[3],
					},
					player,
					_status.event.getParent()
				);
			},
			check(button) {
				if (_status.event.getParent().type != "phase") {
					return 1;
				}
				return _status.event.player.getUseValue(
					{
						name: button.link[2],
						nature: button.link[3],
					},
					false
				);
			},
			backup(links, player) {
				return {
					selectCard: 1,
					filterCard: true,
					popname: true,
					position: "hs",
					check(card) {
						return 7 - get.value(card);
					},
					viewAs: { name: links[0][2], nature: links[0][3] },
					async precontent(event, trigger, player) {
						player.addTempSkill("nsxingyun_round");
					},
				};
			},
			prompt(links, player) {
				return "将一张手牌当做" + (get.translation(links[0][3]) || "") + get.translation(links[0][2]) + "使用";
			},
		},
		ai: {
			threaten: 2.6,
			order: 1,
			result: { player: 1 },
		},
		group: "nsxingyun_clear",
		derivation: ["nsxingyun_faq", "bazhen"],
		subSkill: {
			backup: {},
			clear: {
				trigger: { player: "useCardAfter" },
				forced: true,
				popup: false,
				filter(event, player) {
					return event.skill == "nsxingyun_backup" && event.cards.length == 1 && lib.skill.nsxingyun.getSixiang(event.card) != lib.skill.nsxingyun.getSixiang(event.cards[0]) && !player.getStorage("nsxingyun").includes(lib.skill.nsxingyun.getSixiang(event.card));
				},
				async content(event, trigger, player) {
					await player.draw({ num: 2 });
					player.markAuto("nsxingyun", [lib.skill.nsxingyun.getSixiang(trigger.card)]);
					if (player.getStorage("nsxingyun").length >= 4) {
						await player.addSkills("bazhen");
					}
				},
			},
			round: {
				charlotte: true,
				onremove: true,
			},
		},
	},
	nshanlang: {
		trigger: { player: "phaseZhunbeiBegin" },
		filter(event, player) {
			return player.countCards("h") > 0 && game.hasPlayer(current => player != current && player.canCompare(current));
		},
		async cost(event, trigger, player) {
			const goon = player.hasCard(function (card) {
				return get.value(card) <= 7;
			}, "h");
			event.result = await player
				.chooseTarget([1, 3], get.prompt(event.skill), "和至多三名角色进行拼点", function (card, player, target) {
					return target != player && player.canCompare(target);
				})
				.set("ai", function (target) {
					if (!_status.event.goon) {
						return false;
					}
					var att = get.attitude(_status.event.player, target);
					if (att >= 0) {
						return 0;
					}
					if (target.hasSkillTag("noh")) {
						att /= 3;
					}
					return -att / Math.sqrt(target.countCards("h"));
				})
				.set("goon", goon)
				.forResult();
		},
		async content(event, trigger, player) {
			const { targets } = event;
			let result;

			event.max_num = 0;
			targets.sortBySeat();

			const next = player.chooseToCompare(targets);
			next.callback = lib.skill.nshanlang.callback;
			await next;

			if (!event.target) {
				return;
			}

			const target = event.target;
			result = await player
				.chooseBool("是否令" + get.translation(target) + "获得一张牌？")
				.set("goon", get.attitude(player, target) > 0)
				.set("ai", () => _status.event.goon)
				.forResult();

			if (result.bool) {
				const card = get.cardPile2(card => {
					return !lib.skill.nsxingyun.getSixiang(card);
				});
				if (card) {
					await target.gain(card, "gain2");
				}
			}
		},
		async callback(event, trigger, player) {
			const { target } = event;
			var list = [
					[player, event.num1],
					[target, event.num2],
				],
				evt = event.getParent(2);
			for (var i of list) {
				if (i[1] > evt.max_num) {
					evt.max_num = i[1];
					evt.target = i[0];
				} else if (evt.target && i[1] == evt.max_num && i[0] != evt.target) {
					delete evt.target;
				}
			}
		},
	},
};

export const translate = {
	prp_zhugeliang_ab: "诸葛亮",
	prp_zhugeliang: "派对浪客",
	nsxingyun: "星陨",
	nsxingyun_info: `每回合限一次。你可以将一张手牌当做任意一张符合“四象天阵”的牌使用。然后若这两张牌的类型不同，则你删除此“四象天阵”并摸两张牌。当你删除“四象天阵”中的最后一个项目后，你获得技能${get.poptip("bazhen")}。`,
	nsxingyun_faq: "四象天阵",
	nsxingyun_faq_info: "青龙：无标签普通锦囊牌<br>朱雀：延时锦囊牌<br>白虎：伤害类卡牌<br>玄武：【闪】/回复类卡牌",
	nshanlang: "酣浪",
	nshanlang_info: "准备阶段，你可以和至多三名角色拼点。然后若这些角色中有拼点牌唯一最大的角色，则你可以令该角色从牌堆中获得一张不符合“四象天阵”的牌。",
};

export const characterTitle = {
	prp_zhugeliang: "#g阿开木木W🍀",
};

export const rank = "bp";

export const rarity = "epic";
