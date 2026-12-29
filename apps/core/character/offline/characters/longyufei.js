import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	longyufei: {
		sex: "female",
		group: "shu",
		hp: 3,
		skills: ["longyi", "zhenjue"],
	},
};

export const skill = {
	//龙羽飞
	longyi: {
		enable: ["chooseToUse", "chooseToRespond"],
		filter(event, player) {
			if (event.type === "wuxie") {
				return false;
			}
			const hs = player.getCards("h");
			if (!hs.length) {
				return false;
			}
			for (const i of hs) {
				if (game.checkMod(i, player, "unchanged", "cardEnabled2", player) === false) {
					return false;
				}
			}
			for (const i of lib.inpile) {
				if (i !== "du" && get.type(i) === "basic" && event.filterCard({ name: i, cards: hs }, player, event)) {
					return true;
				}
				if (i === "sha") {
					const list = ["fire", "thunder", "ice"];
					for (const j of list) {
						if (event.filterCard({ name: i, nature: j, cards: hs }, player, event)) {
							return true;
						}
					}
				}
			}
			return false;
		},
		chooseButton: {
			dialog(event, player) {
				const vcards = [];
				const hs = player.getCards("h");
				for (const i of lib.inpile) {
					if (i !== "du" && get.type(i) === "basic" && event.filterCard({ name: i, cards: hs }, player, event)) {
						vcards.push(["基本", "", i]);
					}
					if (i === "sha") {
						for (const j of lib.inpile_nature) {
							if (event.filterCard({ name: i, nature: j, cards: hs }, player, event)) {
								vcards.push(["基本", "", i, j]);
							}
						}
					}
				}
				return ui.create.dialog("龙裔", [vcards, "vcard"]);
			},
			check(button, player) {
				if (_status.event.getParent().type !== "phase") {
					return 1;
				}
				return _status.event.player.getUseValue({
					name: button.link[2],
					nature: button.link[3],
				});
			},
			backup(links, player) {
				return {
					audio: "longyi",
					popname: true,
					viewAs: { name: links[0][2], nature: links[0][3] },
					filterCard: true,
					selectCard: -1,
					position: "h",
				};
			},
			prompt(links, player) {
				return `将所有手牌当做${get.translation(links[0][3]) || ""}${get.translation(links[0][2])}使用或打出`;
			},
		},
		hiddenCard(player, name) {
			return name !== "du" && get.type(name) === "basic" && player.countCards("h") > 0;
		},
		ai: {
			respondSha: true,
			respondShan: true,
			skillTagFilter(player) {
				return player.countCards("h") > 0;
			},
			order: 0.5,
			result: {
				player(player) {
					if (_status.event.dying) {
						return get.attitude(player, _status.event.dying);
					}
					if (_status.event.type === "respondShan") {
						return 1;
					}
					let val = 0;
					const hs = player.getCards("h");
					let max = 0;
					for (const i of hs) {
						val += get.value(i, player);
						if (get.type(i, null, player) === "trick") {
							max += 5;
						}
					}
					if (player.hasSkill("zhenjue")) {
						max += 7;
					}
					return val <= max ? 1 : 0;
				},
			},
		},
		group: "longyi_effect",
		subSkill: {
			effect: {
				trigger: { player: ["useCard", "respond"] },
				forced: true,
				charlotte: true,
				popup: false,
				filter(event, player) {
					if (event.skill !== "longyi_backup") {
						return false;
					}
					for (const i of event.cards) {
						const type = get.type2(i, player);
						if (type === "equip" || type === "trick") {
							return true;
						}
					}
					return false;
				},
				async content(event, trigger, player) {
					const map = {};
					for (const i of trigger.cards) {
						map[get.type2(i, player)] = true;
					}
					if (map.trick) {
						player.draw();
					}
					if (map.equip && trigger.directHit) {
						trigger.directHit.addArray(game.players);
					}
				},
			},
			backup: {},
		},
	},
	zhenjue: {
		trigger: { global: "phaseJieshuBegin" },
		filter(event, player) {
			return !player.hasCards("h");
		},
		logTarget: "player",
		async content(event, trigger, player) {
			const result = await trigger.player
				.chooseToDiscard({
					position: "he",
					prompt: `弃置一张牌，或令${get.translation(player)}摸一张牌`,
					ai: card => (_status.event.goon ? 7 - get.value(card) : -get.value(card)),
				})
				.set("goon", get.attitude(trigger.player, player) < 0)
				.forResult();
			if (result.bool) {
				return;
			}
			await player.draw();
		},
	},
};

export const translate = {
	longyufei: "龙羽飞",
	longyi: "龙裔",
	longyi_info: "你可将所有手牌当做任意基本牌使用或打出。若此牌对应的实体牌中：有锦囊牌，你摸一张牌；有装备牌，此牌不可被响应。",
	zhenjue: "阵绝",
	zhenjue_info: "一名角色的结束阶段开始时，若你没有手牌，则你可以令其选择一项：①弃置一张牌。②令你摸一张牌。",
};

export const characterTitle = {
	longyufei: "将魂之星",
};

export const characterIntro = {
	longyufei: "《三国杀·阵面对决》中的虚构角色，设定是由刘备之女夏侯岚、关羽之女关银屏、张飞之女张星彩三人在与吕布之魔魂战斗时，释放雅典娜的惊叹而召唤出来的精元化神。",
};

export const rank = "b";

export const rarity = "epic";
