import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	tw_simashi: {
		sex: "male",
		group: "wei",
		hp: 4,
		skills: ["baiyi", "twjinglve", "shanli"],
		names: "司马|师",
		groupBorder: "jin",
		dieAudios: ["simashi"],
	},
};

export const skill = {
	//TW司马师
	twjinglve: {
		audio: "jinglve",
		enable: "phaseUse",
		usable: 1,
		filter(event, player) {
			if (player.hasSkill("twjinglve2")) {
				return false;
			}
			return game.hasPlayer(target => lib.skill.twjinglve.filterTarget(null, player, target));
		},
		filterTarget(card, player, target) {
			return target.hasCards("h");
		},
		async content(event, trigger, player) {
			const target = event.target;
			player.markAuto("jinglve4", [target]);
			const result = await player
				.chooseButton(["选择一张牌作为「死士」", target.getCards("h")], true)
				.set("ai", button => {
					const card = button.link;
					const val = get.event().getParent().target.getUseValue(card);
					return Math.max(val, get.value(card));
				})
				.forResult();
			if (result?.bool && result.links?.length) {
				player.storage.twjinglve2 = target;
				player.storage.twjinglve3 = result.links[0];
				player.addSkill("twjinglve2");
			}
		},
		ai: {
			order: 12,
			result: { target: -1 },
		},
	},
	twjinglve2: {
		mark: true,
		intro: {
			name: "死士",
			mark(dialog, content, player) {
				dialog.addText("记录目标");
				dialog.add([content]);
				if (player == game.me || player.isUnderControl()) {
					dialog.addText("死士牌");
					dialog.add([player.storage.twjinglve3]);
				}
			},
		},
		sourceSkill: "twjinglve",
		onremove(player) {
			delete player.storage.twjinglve2;
			delete player.storage.twjinglve3;
		},
		charlotte: true,
		trigger: { global: "dieEnd" },
		filter(event, player) {
			return event.player === player.storage.twjinglve2;
		},
		silent: true,
		lastDo: true,
		async content(event, trigger, player) {
			player.removeSkill("twjinglve2");
		},
		group: "twjinglve3",
	},
	twjinglve3: {
		charlotte: true,
		audio: "jinglve",
		trigger: { global: ["useCard", "phaseAfter"] },
		sourceSkill: "twjinglve",
		filter(event, player) {
			if (event.player !== player.storage.twjinglve2) {
				return false;
			}
			const card = player.storage.twjinglve3;
			if (event.name == "useCard") {
				return event.cards?.includes(card);
			}
			return true;
		},
		forced: true,
		logTarget: "player",
		async content(event, trigger, player) {
			if (trigger.name == "useCard") {
				trigger.all_excluded = true;
				trigger.targets.length = 0;
				game.log(trigger.card, "被无效了");
			} else {
				const card = player.storage.twjinglve3;
				player.removeSkill("twjinglve2");
				if ([...ui.cardPile.childNodes, ...ui.discardPile.childNodes].includes(card) || game.hasPlayer(target => target.getCards("hej").includes(card))) {
					await player.gain(card, ...(get.owner(card) ? [get.owner(card), "give"] : ["gain2"]));
				}
			}
		},
	},
};

export const translate = {
	tw_simashi: "TW司马师",
	tw_simashi_prefix: "TW",
	twjinglve: "景略",
	twjinglve2: "景略",
	twjinglve3: "景略",
	twjinglve_info: "出牌阶段限一次，若场上没有与你对应的「死士」牌，则你可以观看一名角色的手牌，将其中一张牌标记为「死士」。当其使用对应的实体牌中包含「死士」的牌时，你取消此牌的所有目标。其回合结束后，你从牌堆/弃牌堆/一名角色的区域内获得「死士」牌。",
};

export const characterTitle = {
	tw_simashi: "备武行役",
};

export const rank = "bm";

export const rarity = "junk";
