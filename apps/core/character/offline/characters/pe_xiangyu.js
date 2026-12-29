import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	pe_xiangyu: {
		sex: "male",
		group: "qun",
		hp: 5,
		skills: ["pegaishi", "pefuqin", "peyinghao"],
		isZhugong: true,
	},
};

export const skill = {
	//项羽
	pegaishi: {
		audio: 2,
		forced: true,
		trigger: {
			player: "useCard",
			global: "damageBegin4",
		},
		filter(event, player) {
			const num = player.getSeatNum();
			if (event.name == "damage") {
				return event.source == player && (event.player.getSeatNum() > num || player.hp == 1);
			}
			return game.hasPlayer(current => current.getSeatNum() < num || player.hp == 1);
		},
		logTarget(event, player) {
			const num = player.getSeatNum();
			return event.name == "damage" ? event.player : game.filterPlayer(current => current.getSeatNum() < num || player.hp == 1).sortBySeat();
		},
		async content(event, trigger, player) {
			if (trigger.name == "damage") {
				trigger.num++;
			} else {
				const targets = event.targets;
				trigger.directHit.addArray(targets);
				game.log(targets, "不可响应", trigger.card);
			}
		},
	},
	pefuqin: {
		audio: 2,
		derivation: ["dcfencheng", "jsrgyansha"],
		dutySkill: true,
		frequent: true,
		trigger: { player: "phaseUseBegin" },
		async content(event, trigger, player) {
			const num = 1 + Array.from(ui.discardPile.childNodes).filter(card => get.number(card) == 13).length + game.filterPlayer().flatMap(current => current.getCards("ej", card => get.number(card) == 13)).length;
			await player.draw({ num });
			player.addTempSkill(event.name + "_use", "phaseAnyAfter");
			player.addMark(event.name + "_use", num, false);
		},
		group: ["pefuqin_achieve"],
		subSkill: {
			achieve: {
				audio: "pefuqin",
				forced: true,
				locked: false,
				skillAnimation: true,
				animationColor: "wood",
				trigger: { global: "die" },
				async content(event, trigger, player) {
					if (trigger.source == player) {
						player.awakenSkill("pefuqin");
					}
					await player.addSkills(["dcfencheng", "jsrgyansha"]);
					//太监音太难听了   静音了
					game.broadcastAll(skill => {
						const info = get.info(skill);
						if (info) {
							info.audioname2 ??= {};
							info.audioname2.pe_xiangyu = "pefuqin";
						}
					}, "dcfencheng");
				},
			},
			use: {
				charlotte: true,
				onremove: true,
				intro: { content: "本阶段使用的下#张牌无次数限制" },
				mod: {
					cardUsable: () => Infinity,
				},
				silent: true,
				firstDo: true,
				popup: false,
				trigger: { player: "useCard" },
				filter(event, player) {
					return player.hasMark("pefuqin_use");
				},
				async content(event, trigger, player) {
					player.removeMark(event.name);
					if (trigger.addCount != false) {
						const stat = player.getStat("card"),
							name = trigger.card.name;
						if (typeof stat[name] == "number" && stat[name] > 0) {
							stat[name]--;
						}
					}
					if (!player.hasMark(event.name)) {
						player.removeSkill(event.name);
					}
				},
			},
		},
	},
	peyinghao: {
		audio: 2,
		zhuSkill: true,
		locked: false,
		mod: {
			attackRange(player, num) {
				return num + game.countPlayer(current => current.group == player.group);
			},
		},
	},
};

export const translate = {
	pe_xiangyu: "项羽",
	pegaishi: "盖世",
	pegaishi_info: "锁定技，座位数小于/大于你的角色不能响应你的牌/受到你造成的伤害+1。当你的体力为1时，此技能不受座位数限制。",
	pefuqin: "覆秦",
	pefuqin_info: `使命技，出牌阶段开始时，你可以摸X张牌并令此阶段前X张牌无次数限制（X为场上和弃牌堆中点数为K的牌数+1）。成功：有角色死亡后，你获得${get.poptip("dcfencheng")}和${get.poptip("jsrgyansha")}。若伤害来源不为你，此技能不会失效。`,
	peyinghao: "英豪",
	peyinghao_info: "主公技，场上每有一名与你势力相同的角色，你的攻击范围便+1。",
};

export const characterTitle = {
	pe_xiangyu: "西楚霸王",
};

export const rank = "bp";

export const rarity = "rare";
