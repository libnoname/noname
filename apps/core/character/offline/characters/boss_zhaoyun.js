import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	boss_zhaoyun: {
		sex: "male",
		group: "shen",
		hp: 1,
		skills: ["boss_juejing", "xinlonghun", "zhanjiang"],
		groupInGuozhan: "shu",
	},
};

export const skill = {
	//神貂蝉&高达一号
	xinlonghun: {
		audio: "longhun",
		mod: {
			aiOrder(player, card, num) {
				if (num <= 0 || !player.isPhaseUsing() || player.needsToDiscard() < 2) {
					return num;
				}
				const suit = get.suit(card, player);
				if (suit === "heart") {
					return num - 3.6;
				}
			},
			aiValue(player, card, num) {
				if (num <= 0) {
					return num;
				}
				const suit = get.suit(card, player);
				if (suit === "heart") {
					return num + 3.6;
				}
				if (suit === "club") {
					return num + 1;
				}
				if (suit === "spade") {
					return num + 1.8;
				}
			},
			aiUseful(player, card, num) {
				if (num <= 0) {
					return num;
				}
				const suit = get.suit(card, player);
				if (suit === "heart") {
					return num + 3;
				}
				if (suit === "club") {
					return num + 1;
				}
				if (suit === "spade") {
					return num + 1;
				}
			},
		},
		locked: false,
		enable: ["chooseToUse", "chooseToRespond"],
		prompt: "将♦手牌当做火【杀】，♥手牌当做【桃】，♣手牌当做【闪】，♠手牌当做【无懈可击】使用或打出",
		viewAs(cards, player) {
			if (cards.length) {
				let name = false;
				let nature = null;
				switch (get.suit(cards[0], player)) {
					case "club":
						name = "shan";
						break;
					case "diamond":
						name = "sha";
						nature = "fire";
						break;
					case "spade":
						name = "wuxie";
						break;
					case "heart":
						name = "tao";
						break;
				}
				if (name) {
					return { name: name, nature: nature };
				}
			}
			return null;
		},
		check(card) {
			const player = _status.event.player;
			if (_status.event.type === "phase") {
				let max = 0;
				let name2;
				const list = ["sha", "tao"];
				const map = { sha: "diamond", tao: "heart" };
				for (const name of list) {
					if (player.countCards("hs", card => (name !== "sha" || get.value(card) < 5) && get.suit(card, player) === map[name]) > 0 && player.getUseValue({ name: name, nature: name === "sha" ? "fire" : null }) > 0) {
						const temp = get.order({ name: name, nature: name === "sha" ? "fire" : null });
						if (temp > max) {
							max = temp;
							name2 = map[name];
						}
					}
				}
				if (name2 === get.suit(card, player)) {
					return name2 === "diamond" ? 5 - get.value(card) : 20 - get.value(card);
				}
				return 0;
			}
			return 1;
		},
		position: "hs",
		filterCard(card, player, event) {
			event = event || _status.event;
			const filter = event._backup.filterCard;
			const name = get.suit(card, player);
			if (name === "club" && filter({ name: "shan", cards: [card] }, player, event)) {
				return true;
			}
			if (name === "diamond" && filter({ name: "sha", cards: [card], nature: "fire" }, player, event)) {
				return true;
			}
			if (name === "spade" && filter({ name: "wuxie", cards: [card] }, player, event)) {
				return true;
			}
			if (name === "heart" && filter({ name: "tao", cards: [card] }, player, event)) {
				return true;
			}
			return false;
		},
		filter(event, player) {
			const filter = event.filterCard;
			if (filter(get.autoViewAs({ name: "sha", nature: "fire" }, "unsure"), player, event) && player.countCards("hs", { suit: "diamond" })) {
				return true;
			}
			if (filter(get.autoViewAs({ name: "shan" }, "unsure"), player, event) && player.countCards("hs", { suit: "club" })) {
				return true;
			}
			if (filter(get.autoViewAs({ name: "tao" }, "unsure"), player, event) && player.countCards("hs", { suit: "heart" })) {
				return true;
			}
			if (filter(get.autoViewAs({ name: "wuxie" }, "unsure"), player, event) && player.countCards("hs", { suit: "spade" })) {
				return true;
			}
			return false;
		},
		logAudio(event, player) {
			return `longhun${4 - lib.suit.indexOf(get.suit(event.cards[0], player))}.mp3`;
		},
		ai: {
			respondSha: true,
			respondShan: true,
			skillTagFilter(player, tag) {
				let name;
				switch (tag) {
					case "respondSha":
						name = "diamond";
						break;
					case "respondShan":
						name = "club";
						break;
					case "save":
						name = "heart";
						break;
				}
				if (!player.countCards("hs", { suit: name })) {
					return false;
				}
			},
			order(item, player) {
				if (player && _status.event.type === "phase") {
					let max = 0;
					const list = ["sha", "tao"];
					const map = { sha: "diamond", tao: "heart" };
					for (const name of list) {
						if (
							player.countCards("hs", card => (name !== "sha" || get.value(card) < 5) && get.suit(card, player) === map[name]) > 0 &&
							player.getUseValue({
								name: name,
								nature: name === "sha" ? "fire" : null,
							}) > 0
						) {
							const temp = get.order({
								name: name,
								nature: name === "sha" ? "fire" : null,
							});
							if (temp > max) {
								max = temp;
							}
						}
					}
					max /= 1.1;
					return max;
				}
				return 2;
			},
		},
		hiddenCard(player, name) {
			if (name === "wuxie" && _status.connectMode && player.countCards("hs") > 0) {
				return true;
			}
			if (name === "wuxie") {
				return player.countCards("hs", { suit: "spade" }) > 0;
			}
			if (name === "tao") {
				return player.countCards("hs", { suit: "heart" }) > 0;
			}
		},
	},
	zhanjiang: {
		trigger: { player: "phaseZhunbeiBegin" },
		filter(event, player) {
			const players = game.filterPlayer();
			for (const current of players) {
				if (current !== player && current.getEquips("qinggang").length > 0) {
					return true;
				}
			}
		},
		async content(event, trigger, player) {
			const players = game.filterPlayer();
			for (const current of players) {
				if (current === player) {
					continue;
				}

				const equips = current.getEquips("qinggang");
				if (equips.length > 0) {
					player.line(current, "green");
					await player.gain(equips, current, "give", "bySelf");
				}
			}
		},
	},
	boss_juejing: {
		audio: "juejing",
		audioname2: {
			dc_zhaoyun: "dcjuejing",
		},
		trigger: { player: "phaseDrawBefore" },
		forced: true,
		async content(event, trigger, player) {
			trigger.cancel();
		},
		ai: {
			noh: true,
			nogain: true,
		},
		group: "boss_juejing2",
	},
	boss_juejing2: {
		audio: "juejing",
		sourceSkill: "boss_juejing",
		audioname2: {
			dc_zhaoyun: "dcjuejing",
		},
		mod: {
			aiOrder(player, card, num) {
				if (num > 0) {
					return num;
				}
				if (card.name === "zhuge" && player.getCardUsable("sha", true) < 6) {
					return 1;
				}
			},
			aiValue(player, card, num) {
				if (card.name === "zhuge") {
					return 60 / (1 + player.getCardUsable("sha", true));
				}
			},
			aiUseful(player, card, num) {
				if (card.name === "zhuge") {
					return 60 / (1 + player.getCardUsable("sha", true));
				}
			},
		},
		trigger: {
			player: "loseAfter",
			global: ["equipAfter", "addJudgeAfter", "gainAfter", "loseAsyncAfter", "addToExpansionAfter"],
		},
		forced: true,
		filter(event, player) {
			if (event.name === "gain" && event.player === player) {
				return player.countCards("h") > 4;
			}
			let evt = event.getl(player);
			if (!evt || !evt.hs || evt.hs.length === 0 || player.countCards("h") >= 4) {
				return false;
			}
			evt = event;
			for (let i = 0; i < 4; i++) {
				evt = evt.getParent("boss_juejing2");
				if (evt.name !== "boss_juejing2") {
					return true;
				}
			}
			return false;
		},
		async content(event, trigger, player) {
			const num = 4 - player.countCards("h");
			if (num > 0) {
				await player.draw({ num, nodelay: true });
			} else {
				await player.chooseToDiscard("h", true, -num, "allowChooseAll");
			}
		},
		ai: {
			freeSha: true,
			freeShan: true,
			skillTagFilter() {
				return true;
			},
		},
	},
	dcjuejing: { audio: 2 },
};

export const translate = {
	boss_zhaoyun: "高达一号",
	boss_zhaoyun_ab: "神赵云",
	boss_zhaoyun_prefix: "神",
	boss_juejing: "绝境",
	boss_juejing2: "绝境",
	boss_juejing_info: "锁定技，摸牌阶段开始前，你跳过此阶段。当你得到牌/失去手牌后，若你的手牌数大于四/小于四，则你将手牌摸至四张/弃置至四张。",
	zhanjiang: "斩将",
	zhanjiang_info: "准备阶段开始时，如果其他角色的装备区内有【青釭剑】，你可以获得之。",
	"#dcjuejing1": "龙翔九天，曳日月于天地，换旧符于新岁。",
	"#dcjuejing2": "御风万里，辟邪祟于宇外，映祥瑞于神州。",
	"#boss_zhaoyun:die": "血染鳞甲，龙坠九天……",
	"#juejing": "龙战于野，其血玄黄。",
};

export const characterTitle = {
	boss_zhaoyun: "天龙乘云",
};

export const rank = "s";

export const rarity = "legend";
