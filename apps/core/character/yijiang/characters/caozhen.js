import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	caozhen: {
		sex: "male",
		group: "wei",
		hp: 4,
		skills: ["xinsidi"],
	},
};

export const skill = {
	xinsidi: {
		audio: "sidi",
		trigger: { global: "phaseUseBegin" },
		filter(event, player) {
			if (event.player == player || event.player.isDead()) {
				return false;
			}
			return player.countCards("e") > 0;
		},
		async cost(event, trigger, player) {
			const attitude = get.attitude(player, trigger.player) >= -0.8;
			const ocards = trigger.player.countCards("h") <= 3;
			const scards = player.countCards("h", "shan") === 0;

			const goon = !(attitude && ocards && scards);
			const es = player.getCards("e");
			// AI给出的神秘去重代码
			const colors = es.map(card => get.color(card)).filter((color, index, self) => self.indexOf(color) === index);

			const color = colors.length === 2 ? "all" : colors[0];

			event.result = await player
				.chooseToDiscard({
					prompt: get.prompt2("xinsidi", trigger.player),
					filterCard(card) {
						if (get.type(card) === "basic") {
							return false;
						}
						const { color } = get.event();
						if (color === "all") {
							return true;
						}
						return get.color(card) === color;
					},
					ai(card) {
						return get.event().goon ? 6 - get.value(card) : 0;
					},
				})
				.set("goon", goon)
				.set("color", color)
				.set("chooseonly", true)
				.forResult();

			event.result.targets = [trigger.player];
		},
		logTarget: "targets",
		async content(event, trigger, player) {
			const { cards } = event;
			await player.discard({
				cards,
				discarder: player,
			});
			trigger.player.addSkill("xinsidi2");
			trigger.player.markAuto("xinsidi2", [get.color(cards[0], cards[0].original === "h" ? player : false)]);
			trigger.player.storage.xinsidi4 = player;
			trigger.player.syncStorage("xinsidi2");
		},
		ai: {
			threaten: 1.5,
		},
	},
	xinsidi2: {
		mark: true,
		group: ["xinsidi2_end"],
		sourceSkill: "xinsidi",
		subSkill: {
			end: {
				trigger: { player: "phaseUseEnd" },
				forced: true,
				popup: false,
				audio: false,
				async content(event, trigger, player) {
					if (player.storage.xinsidi4.isIn() && !player.getHistory("useCard", evt => evt.card.name === "sha").length && player.storage.xinsidi4.canUse({ name: "sha", isCard: true }, player, false)) {
						player.storage.xinsidi4.logSkill("xinsidi", player);
						await player.storage.xinsidi4.useCard({ name: "sha", isCard: true }, player);
					}
					delete player.storage.xinsidi2;
					delete player.storage.xinsidi3;
					delete player.storage.xinsidi4;
					player.removeSkill("xinsidi2");
				},
			},
		},
		mod: {
			cardEnabled(card, player) {
				if (player.getStorage("xinsidi2").includes(get.color(card))) {
					return false;
				}
			},
			cardRespondable(card, player) {
				if (player.getStorage("xinsidi2").includes(get.color(card))) {
					return false;
				}
			},
			cardSavable(card, player) {
				if (player.getStorage("xinsidi2").includes(get.color(card))) {
					return false;
				}
			},
		},
		intro: {
			content: "不能使用或打出$的牌",
		},
	},
	sidi: {
		audio: 2,
		trigger: { global: "useCard" },
		filter(event, player) {
			if (event.card.name != "shan") {
				return false;
			}
			if (event.player == player) {
				return true;
			}
			return _status.currentPhase == player;
		},
		frequent: true,
		intro: {
			content: "expansion",
			markcount: "expansion",
		},
		onremove(player, skill) {
			var cards = player.getExpansions(skill);
			if (cards.length) {
				player.loseToDiscardpile(cards);
			}
		},
		async content(event, trigger, player) {
			player.addToExpansion(get.cards(), "gain2").gaintag.add("sidi");
		},
		group: "sidi2",
	},
	sidi2: {
		trigger: { global: "phaseUseBegin" },
		sourceSkill: "sidi",
		filter(event, player) {
			if (event.player == player || event.player.isDead()) {
				return false;
			}
			if (!player.getExpansions("sidi").length) {
				return false;
			}
			return true;
		},
		check(event, player) {
			if (get.attitude(player, event.player) >= 0) {
				return false;
			}
			if (event.player.getEquip("zhuge")) {
				return false;
			}
			if (event.player.hasSkill("paoxiao")) {
				return false;
			}
			var players = game.filterPlayer();
			for (var i = 0; i < players.length; i++) {
				if (event.player.canUse("sha", players[i]) && get.attitude(player, players[i]) > 0) {
					break;
				}
			}
			if (i == players.length) {
				return false;
			}
			var nh = event.player.countCards("h");
			var nsha = event.player.countCards("h", "sha");
			if (nh < 2) {
				return false;
			}
			switch (nh) {
				case 2:
					if (nsha) {
						return Math.random() < 0.4;
					}
					return Math.random() < 0.2;
				case 3:
					if (nsha) {
						return Math.random() < 0.8;
					}
					return Math.random() < 0.3;
				case 4:
					if (nsha > 1) {
						return true;
					}
					if (nsha) {
						return Math.random() < 0.9;
					}
					return Math.random() < 0.5;
				default:
					return true;
			}
		},
		logTarget: "player",
		async content(event, trigger, player) {
			const cards = player.getExpansions("sidi");
			let button;
			if (cards.length == 1) {
				button = cards[0];
			} else {
				const result = await player
					.chooseCardButton({
						prompt: "弃置一张“司敌”牌",
						cards,
						forced: true,
					})
					.forResult();
				if (result.bool && result.links?.length) {
					button = result.links[0];
				}
			}
			if (button) {
				await player.loseToDiscardpile(button);
				trigger.player.addTempSkill("sidi3", "phaseUseAfter");
				trigger.player.addMark("sidi3", 1, false);
			}
		},
	},
	sidi3: {
		mod: {
			cardUsable(card, player, num) {
				if (card.name == "sha") {
					return num - player.countMark("sidi3");
				}
			},
		},
		onremove: true,
	},
};

export const translate = {
	caozhen: "曹真",
	sidi: "司敌",
	sidi2: "司敌",
	sidi3: "司敌",
	sidi_info: "①当你使用或其他角色在你的回合内使用【闪】时，你可以将牌堆顶的牌置于你的武将牌上，称为“司敌”牌。②其他角色的出牌阶段开始时，你可以移去一张“司敌”牌，令其本阶段使用【杀】的次数上限-1。",
	xinsidi: "司敌",
	xinsidi2: "司敌",
	xinsidi_info: "其他角色出牌阶段开始时，你可以弃置一张与你装备区里的牌颜色相同的非基本牌，然后该角色于此阶段内不能使用和打出与此牌颜色相同的牌。此阶段结束时，若其此阶段没有使用【杀】，视为你对其使用了【杀】。",
	"#sidi1": "筑城固守，司敌备战。",
	"#sidi2": "徒手制敌，能奈我何？",
	"#caozhen:die": "秋雨凄迷，军心已乱……",
};

export const characterTitle = {
	caozhen: "荷国天督",
};

export const characterIntro = {
	caozhen: "曹操族子，官至大将军、大司马。其父为曹操招募人马时被州郡所杀，曹操因怜悯曹真少年丧父而待其如亲子一般，因赞赏曹真的勇猛而让他率领虎豹骑。曹真在镇守曹魏西北边境时表现突出，魏文帝时期督众将大破羌胡联军，平定河西；魏明帝时期屡次对抗诸葛亮的北伐。",
};

export const rank = "c";

export const rarity = "junk";
