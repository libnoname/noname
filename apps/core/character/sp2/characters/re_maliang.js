import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	re_maliang: {
		sex: "male",
		group: "shu",
		hp: 3,
		skills: ["rexiemu", "heli"],
	},
};

export const skill = {
	rexiemu: {
		audio: 2,
		trigger: { player: "phaseJieshuBegin" },
		filter(event, player) {
			return !game.hasPlayer(current => current.hasMark("rexiemu"));
		},
		async cost(event, trigger, player) {
			event.result = await player
				.chooseTarget({
					prompt: get.prompt2(event.skill),
					filterTarget: lib.filter.notMe,
					ai: target => {
						const player = _status.event.player;
						return get.attitude(player, target) * Math.sqrt(Math.max(1 + player.countCards("h"), 1 + target.countCards("h")));
					},
				})
				.forResult();
		},
		async content(event, trigger, player) {
			const target = event.targets[0];
			target.addMark("rexiemu", 1);
			player.addSkill("rexiemu2");
		},
		intro: { content: "mark" },
		ai: {
			expose: 0.1,
		},
	},
	rexiemu2: {
		audio: "rexiemu",
		trigger: { global: ["loseAfter"] },
		forced: true,
		charlotte: true,
		usable: 1,
		sourceSkill: "rexiemu",
		filter(event, player) {
			return (event.player === player || event.player.hasMark("rexiemu")) && ["useCard", "respond"].includes(event.getParent().name) && event.hs && event.hs.length && event.player !== _status.currentPhase && game.hasPlayer(current => current.hasMark("rexiemu"));
		},
		async content(event, trigger, player) {
			await game.asyncDraw(game.filterPlayer(current => current === player || current === trigger.player || current.hasMark("rexiemu")));
			await game.delayx();
		},
		group: "rexiemu3",
	},
	rexiemu3: {
		trigger: { player: "phaseBegin" },
		forced: true,
		charlotte: true,
		silent: true,
		firstDo: true,
		sourceSkill: "rexiemu",
		async content(event, trigger, player) {
			player.removeSkill("rexiemu2");
			for (const current of game.filterPlayer()) {
				const num = current.countMark("rexiemu");
				if (num) {
					current.removeMark("rexiemu", num);
				}
			}
		},
	},
	heli: {
		audio: 2,
		enable: "phaseUse",
		usable: 1,
		filter(event, player) {
			return game.hasPlayer(current => lib.skill.heli.filterTarget(null, player, current));
		},
		filterTarget(card, player, target) {
			return target.countCards("h") < player.countCards("h");
		},
		async content(event, trigger, player) {
			const target = event.target;
			if (target.hasCards("h")) {
				await target.showHandcards();
			}
			const list = [];
			const cards = [];
			for (const name of lib.inpile) {
				list.add(get.type2(name));
			}
			for (const type of list) {
				if (target.hasCards("h", card => get.type2(card, target) === type)) {
					continue;
				}
				const card = get.cardPile2(card => get.type2(card, false) === type, "random");
				if (card) {
					cards.push(card);
				}
			}
			if (cards.length) {
				await target.gain({
					cards,
					animate: "gain2",
					log: true,
				});
			}
		},
		ai: {
			order: 10,
			result: {
				target(player, target) {
					return 1 / Math.sqrt(1 + target.countCards("h"));
				},
			},
		},
	},
};

export const translate = {
	re_maliang: "新杀马良",
	re_maliang_prefix: "新杀",
	rexiemu: "协穆",
	rexiemu_info: "结束阶段，若全场没有“协穆”标记，你可以选择一名角色获得“协穆”标记直到你的下回合开始。你或该角色在各自的回合外使用或打出手牌时，你与其各摸一张牌（每回合限一次）。",
	heli: "贺励",
	heli_info: "出牌阶段限一次，你可以选择手牌数比你少的一名其他角色。该角色展示所有手牌，然后每缺少一种类型的牌，便从牌堆中随机获得一张此类型的牌。",
};

export const characterTitle = {
	re_maliang: "文经勤类",
};

export const rank = "bp";

export const rarity = "rare";
