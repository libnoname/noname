import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	ol_jsrg_zhangliao: {
		sex: "male",
		group: "qun",
		hp: 4,
		skills: ["olzhengbing", "jsrgtuwei"],
		doubleGroup: ["wei", "qun"],
		dieAudios: ["jsrg_zhangliao"],
	},
};

export const skill = {
	//闪张辽
	olzhengbing: {
		audio: "jsrgzhengbing",
		enable: "phaseUse",
		usable: 3,
		filter(event, player) {
			return player.group == "qun" && player.countCards("he");
		},
		filterCard: lib.filter.cardRecastable,
		check(card) {
			var player = _status.event.player,
				val = 5 + ["shan", "tao"].includes(get.name(card)) * 1.5;
			if (player.needsToDiscard() > 2 && get.name(card) == "sha" && player.countCards("hs", "sha") > 1) {
				val += 0.5;
			}
			return val - get.value(card);
		},
		position: "he",
		groupSkill: "qun",
		lose: false,
		discard: false,
		delay: false,
		async content(event, trigger, player) {
			const { cards, name } = event;
			await player.recast(cards);
			let type;
			switch (get.name(cards[0])) {
				case "sha":
					type = "sha";
					player.addSkill("olzhengbing_sha");
					player.addMark("olzhengbing_sha", 1, false);
					break;
				case "shan":
					type = "shan";
					await player.draw();
					break;
				case "tao":
				case "jiu":
					type = "tao/jiu";
					player.addTempSkill("olzhengbing_dianjun", { global: ["phaseAfter", "phaseBeforeStart"] });
					break;
			}
			if (type) {
				player.getHistory("custom").push({ skill: name, type });
			}
			if (
				player
					.getAllHistory("custom", evt => {
						return evt.skill == name;
					})
					.map(evt => evt.type)
					.toUniqued().length >= 3
			) {
				await player.changeGroup("wei");
			}
		},
		ai: {
			order: 7,
			result: { player: 1 },
		},
		subSkill: {
			dianjun: {
				audio: "jsrgzhengbing",
				charlotte: true,
				trigger: { player: "phaseEnd" },
				forced: true,
				locked: false,
				async content(event, trigger, player) {
					trigger.phaseList.splice(trigger.num, 0, `phaseUse|${event.name}`);
				},
			},
			sha: {
				charlotte: true,
				onremove: true,
				mod: {
					maxHandcard(player, num) {
						return num + player.countMark("olzhengbing_sha");
					},
				},
				intro: {
					content: "手牌上限+#",
				},
			},
		},
	},
};

export const translate = {
	ol_jsrg_zhangliao: "闪张辽",
	ol_jsrg_zhangliao_prefix: "闪",
	olzhengbing: "整兵",
	olzhengbing_info: "群势力技。出牌阶段限三次。你可以重铸一张牌，若此牌为：【杀】，你的手牌上限+1；【闪】，你摸一张牌；【桃】/【酒】，你于此回合结束时执行一个出牌阶段。然后若你以此法触发过所有选项，变更势力为魏。",
};

export const characterTitle = {
	ol_jsrg_zhangliao: "利刃风骑",
};

export const rank = "c";

export const rarity = "epic";
