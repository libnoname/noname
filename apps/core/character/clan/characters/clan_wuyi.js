import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	clan_wuyi: {
		sex: "male",
		group: "shu",
		hp: 4,
		skills: ["clangaojin", "clanmuyin"],
		clans: ["陈留吴氏"],
	},
};

export const skill = {
	//族吴懿
	clangaojin: {
		audio: 2,
		trigger: { player: "useCard" },
		filter(event, player) {
			return player.getHistory("useCard", evt => evt.card).indexOf(event) == player.getHandcardLimit() - 1;
		},
		async content(event, trigger, player) {
			player.addTempSkill(event.name + "_effect");
			const result = await player
				.chooseButton([
					`高劲：你可以选择至多两项`,
					[
						[
							[0, "手牌上限-1"],
							[1, `摸${player.getHp()}张牌`],
							[2, `手牌上限+1`],
						],
						"tdnodes",
					],
				])
				.set("selectButton", [1, 2])
				.set("ai", button => {
					if (button.link == 1) {
						return get.player().getHp();
					}
					return 0;
				})
				.forResult();
			if (result?.links?.length) {
				const links = result.links;
				if (links.includes(0)) {
					lib.skill.chenliuwushi.change(player, -1);
				}
				if (links.includes(1)) {
					await player.draw(player.getHp());
				}
				if (links.includes(2)) {
					lib.skill.chenliuwushi.change(player, 1);
				}
				if (links.length > 1 && Math.abs(links[0] - links[1]) == 1) {
					await player.chooseToDiscard("he", player.getHandcardLimit(), true);
				}
			}
		},
		subSkill: {
			effect: {
				mod: {
					cardUsable: () => Infinity,
					targetInRange: () => true,
				},
				trigger: {
					player: "useCard1",
				},
				forced: true,
				charlotte: true,
				popup: false,
				firstDo: true,
				async content(event, trigger, player) {
					const { name: skillName } = event;
					player.removeSkill(skillName);
					if (trigger.addCount !== false) {
						trigger.addCount = false;
						const stat = player.getStat().card;
						const name = trigger.card.name;
						if (typeof stat[name] === "number") {
							stat[name]--;
						}
					}
				},
				mark: true,
				intro: {
					content: "使用下一张牌无距离和次数限制",
				},
			},
		},
	},
	//距离变化后神将
	old_clangaojin: {
		audio: 2,
		updateDistanceMap() {
			const obj = {};
			for (const i of game.players) {
				if (!obj[i.playerid]) {
					obj[i.playerid] = {};
				}
				for (const j of game.players) {
					//i到j的距离
					obj[i.playerid][j.playerid] = get.distance(i, j);
				}
			}
			_status.playerDistanceMap = obj;
		},
		hasDistanceChanged(player) {
			const map = _status.playerDistanceMap;
			if (!map) {
				lib.skill.old_clangaojin.updateDistanceMap();
			}
			let bool = false;
			for (const i of game.players) {
				if (map[player.playerid][i.playerid] != get.distance(player, i)) {
					bool = true;
				}
			}
			lib.skill.old_clangaojin.updateDistanceMap();
			return bool;
		},
		init: () => lib.skill.old_clangaojin.updateDistanceMap(),
		trigger: {
			global: ["logSkill", "useSkillAfter", "dieAfter", "changeHp", "equipAfter", "changeSkillsAfter"],
		},
		forced: true,
		filter(event, player) {
			return lib.skill.old_clangaojin.hasDistanceChanged(player);
		},
		async content(event, trigger, player) {
			await player.draw();
		},
		group: "old_clangaojin_buff",
		subSkill: {
			buff: {
				audio: "old_clangaojin",
				trigger: {
					global: ["phaseBefore", "roundStart"],
					player: ["enterGame"],
				},
				filter(event, player, name) {
					return event.name != "phase" || game.phaseNumber == 0;
				},
				forced: true,
				async content(event, trigger, player) {
					player.addMark(event.name, player.getHandcardLimit(), false);
				},
				mod: {
					globalFrom(from, to, current) {
						return current - from.countMark("old_clangaojin_buff");
					},
				},
				intro: {
					content: "计算与其他角色的距离-#",
				},
			},
		},
	},
	clanpoxi: {
		audio: 2,
		enable: "phaseUse",
		usable: 1,
		filterTarget(_, player, target) {
			if (!target.countDiscardableCards(player, "he")) {
				return false;
			}
			return get.distance(player, target) <= 1;
		},
		mod: {
			globalFrom(from, to, current) {
				return current + from.countMark("clanpoxi");
			},
		},
		intro: {
			content: "计算与其他角色的距离+#",
		},
		async content(event, trigger, player) {
			const { target } = event;
			const { cards } = await player
				.discardPlayerCard(target, true)
				.set("ai", function (button) {
					if (!["basic", "equip"].includes(get.type(button.link))) {
						return 0;
					}
					return Math.random();
				})
				.forResult();
			if (["basic", "equip"].includes(get.type(cards?.[0]))) {
				await player.chooseUseTarget({ name: "sha", isCard: true }, cards);
			}
		},
		group: ["clanpoxi_directHit", "clanpoxi_check"],
		subSkill: {
			directHit: {
				direct: true,
				trigger: {
					player: "useCard",
				},
				filter(event, player) {
					return event.getParent(2).name == "clanpoxi";
				},
				async content(event, trigger, player) {
					const { bool } = await player.chooseBool("破袭：是否令此牌不可被响应？").forResult();
					if (bool) {
						trigger.directHit.addArray(trigger.targets);
					}
				},
			},
			check: {
				silent: true,
				trigger: {
					source: "damageSource",
				},
				filter(event, player) {
					return event.getParent(4).name == "clanpoxi";
				},
				async content(event, trigger, player) {
					player.addMark("clanpoxi", 1, false);
				},
			},
		},
		ai: {
			order: 7,
			result: {
				player: 2,
				target: -1,
			},
		},
	},
	clanmuyin: {
		audio: 2,
		clanSkill: true,
		audioname: ["clan_wuxian", "clan_wuban", "clan_wukuang", "clan_wuqiao"],
		trigger: { player: "phaseBegin" },
		isMax(player) {
			var num = player.getHandcardLimit();
			return !game.hasPlayer(function (current) {
				return current != player && current.getHandcardLimit() > num;
			});
		},
		filter(event, player) {
			return game.hasPlayer(function (current) {
				return (current == player || current.hasClan("陈留吴氏")) && !lib.skill.clanmuyin.isMax(current);
			});
		},
		direct: true,
		async content(event, trigger, player) {
			const result = await player
				.chooseTarget(get.prompt("clanmuyin"), "令一名陈留吴氏角色的手牌上限+1", (card, player, current) => {
					return (current == player || current.hasClan("陈留吴氏")) && !lib.skill.clanmuyin.isMax(current);
				})
				.set("ai", target => {
					return get.attitude(_status.event.player, target);
				})
				.forResult();

			if (result.bool) {
				const target = result.targets[0];
				player.logSkill("clanmuyin", target);
				lib.skill.chenliuwushi.change(target, 1);
				await game.delayx();
			}
		},
	},
	chenliuwushi: {
		charlotte: true,
		change(player, num) {
			player.addSkill("chenliuwushi");
			var info = player.storage;
			if (typeof info.chenliuwushi != "number") {
				info.chenliuwushi = 0;
			}
			info.chenliuwushi += num;
			if (info.chenliuwushi == 0) {
				player.unmarkSkill("chenliuwushi");
			} else {
				player.markSkill("chenliuwushi");
			}
			if (num >= 0) {
				game.log(player, "的手牌上限", "#y+" + num);
			} else {
				game.log(player, "的手牌上限", "#g" + num);
			}
		},
		mod: {
			maxHandcard(player, num) {
				var add = player.storage.chenliuwushi;
				if (typeof add == "number") {
					return num + add;
				}
			},
		},
		markimage: "image/card/handcard.png",
		intro: {
			content(num, player) {
				var str = "<li>手牌上限";
				if (num >= 0) {
					str += "+";
				}
				str += num;
				str += "<br><li>当前手牌上限：";
				str += player.getHandcardLimit();
				return str;
			},
		},
	},
};

export const translate = {
	clanmuyin: "穆荫",
	clanmuyin_info: "宗族技，回合开始时，你可以从你或陈留吴氏角色中选择一名手牌上限不为全场最多的角色。该角色的手牌上限+1。",
	chenliuwushi: "陈留·吴氏",
	clan_wuyi: "族吴懿",
	clan_wuyi_prefix: "族",
	clangaojin: "高劲",
	clangaojin_info: "当你于一回合内使用第X张牌时(X为你的手牌上限)，你可令你本回合使用的下一张牌无距离和次数限制，然后你可以选择至多两项：1.手牌上限-1；2.摸体力值数张牌；3.手牌上限+1；若选项相邻，你弃置X张牌。",
	old_clangaojin: "高劲",
	old_clangaojin_info: "锁定技，游戏开始时你计算与其他角色的距离-X，当你计算与其他角色的距离发生变化后，你摸一张牌（X为你的手牌上限）。",
	old_clangaojin_append: `<span style="font-family: yuanli"><li><span style="text-decoration: line-through;">补丁×</span>注意事项：<br>真正意义上的距离变化后时机在无名杀现有框架无法实现，请不要反馈在某些情况距离变化后此技能不发动的问题。</span>`,
	clanpoxi: "破袭",
	clanpoxi_info: "出牌阶段限一次，你可以弃置距离不大于1的一名角色的一张牌，若弃置的牌为装备牌/基本牌，则你可以将此牌当做【杀】使用，且可令目标角色不能响应此【杀】，若以此法造成伤害则你计算与其他角色的距离+1。",
};

export const characterTitle = {
	clan_wuyi: "仞锋矢勇",
};

export const rank = "b";

export const rarity = "rare";
