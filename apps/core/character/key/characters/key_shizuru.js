import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	key_shizuru: {
		sex: "female",
		group: "key",
		hp: 3,
		skills: ["shizuru_nianli", "shizuru_benzhan"],
		names: "中津|静流",
	},
};

export const skill = {
	//中津静流
	shizuru_nianli: {
		enable: "chooseToUse",
		charlotte: true,
		prompt: "展示一张♦/♣/♥/♠手牌，然后视为使用一张雷【杀】/【闪】/【桃】/【无懈可击】",
		viewAs(cards, player) {
			let name = false;
			let nature = null;
			switch (get.suit(cards[0], player)) {
				case "club":
					name = "shan";
					break;
				case "diamond":
					name = "sha";
					nature = "thunder";
					break;
				case "spade":
					name = "wuxie";
					break;
				case "heart":
					name = "tao";
					break;
			}
			if (name) {
				return { name: name, nature: nature, isCard: true };
			}
			return null;
		},
		check(card) {
			let player = _status.event.player;
			if (_status.event.type == "phase") {
				let max = 0;
				let name2;
				let list = ["sha", "tao"];
				let map = { sha: "diamond", tao: "heart" };
				for (let i = 0; i < list.length; i++) {
					let name = list[i];
					if (
						player.countCards("h", card => {
							return get.suit(card, player) == map[name];
						}) > 0 &&
						player.getUseValue({
							name: name,
							nature: name == "sha" ? "fire" : null,
						}) > 0
					) {
						let temp = get.order({
							name: name,
							nature: name == "sha" ? "fire" : null,
						});
						if (temp > max) {
							max = temp;
							name2 = map[name];
						}
					}
				}
				if (name2 == get.suit(card, player)) {
					return 1;
				}
				return 0;
			}
			return 1;
		},
		ignoreMod: true,
		filterCard(card, player, event) {
			event = event || _status.event;
			let filter = event._backup.filterCard;
			let name = get.suit(card, player);
			if (name == "club" && filter({ name: "shan" }, player, event)) {
				return true;
			}
			if (name == "diamond" && filter({ name: "sha", nature: "thunder" }, player, event)) {
				return true;
			}
			if (name == "spade" && filter({ name: "wuxie" }, player, event)) {
				return true;
			}
			if (name == "heart" && filter({ name: "tao" }, player, event)) {
				return true;
			}
			return false;
		},
		filter(event, player) {
			if (player.hasSkill("shizuru_nianli_round")) {
				return false;
			}
			let filter = event.filterCard;
			if (filter({ name: "sha", nature: "thunder" }, player, event) && player.countCards("h", { suit: "diamond" })) {
				return true;
			}
			if (filter({ name: "shan" }, player, event) && player.countCards("h", { suit: "club" })) {
				return true;
			}
			if (filter({ name: "tao" }, player, event) && player.countCards("h", { suit: "heart" })) {
				return true;
			}
			if (filter({ name: "wuxie" }, player, event) && player.countCards("h", { suit: "spade" })) {
				return true;
			}
			return false;
		},
		log: false,
		async precontent(event, trigger, player) {
			player.logSkill("shizuru_nianli");
			player.addTempSkill("shizuru_nianli_clear");
			player.addTempSkill("shizuru_nianli_round", "roundStart");
			player.showCards(get.translation(player) + "发动了【念力】", event.result.cards.slice(0));
			event.result.card.cards = [];
			event.result.cards = [];
			delete event.result.card.suit;
			delete event.result.card.number;
			event.getParent().addCount = false;
			event.getParent().shizuru_nianli = true;
		},
		ai: {
			respondSha: true,
			respondShan: true,
			skillTagFilter(player, tag) {
				if (player.hasSkill("shizuru_nianli_round")) {
					return false;
				}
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
				if (!player.countCards("h", { suit: name })) {
					return false;
				}
			},
			order(item, player) {
				if (player && _status.event.type == "phase") {
					let max = 0;
					let list = ["sha", "tao"];
					let map = { sha: "diamond", tao: "heart" };
					for (let i = 0; i < list.length; i++) {
						let name = list[i];
						if (
							player.countCards("h", card => {
								return get.suit(card, player) == map[name];
							}) > 0 &&
							player.getUseValue({
								name: name,
								nature: name == "sha" ? "thunder" : null,
							}) > 0
						) {
							let temp = get.order({
								name: name,
								nature: name == "sha" ? "thunder" : null,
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
			if (name == "wuxie") {
				return (
					player.countCards("h", card => {
						return _status.connectMode || get.suit(card) == "spade";
					}) > 0 && !player.hasSkill("shizuru_nianli_round")
				);
			}
			if (name == "tao") {
				return player.countCards("h", { suit: "heart" }) > 0 && !player.hasSkill("shizuru_nianli_round");
			}
			return false;
		},
		subSkill: {
			round: {
				charlotte: true,
				mark: true,
				intro: { content: "本轮已发动" },
			},
			clear: {
				charlotte: true,
				trigger: { player: "useCardAfter" },
				lastDo: true,
				silent: true,
				filter(event, player) {
					return event.getParent().shizuru_nianli == true;
				},
				async content(event, trigger, player) {
					player.getHistory("useCard").remove(trigger);
				},
			},
		},
	},
	shizuru_benzhan: {
		trigger: { global: ["useCard", "respond"] },
		usable: 1,
		filter(event, player) {
			return Array.isArray(event.respondTo) && event.respondTo[0] != event.player && [event.respondTo[0], event.player].includes(player);
		},
		async cost(event, trigger, player) {
			event.type = get.type(trigger.card) == "basic";
			let prompt = event.type ? "令一名角色摸两张牌或弃置两张牌" : "令一名角色回复1点体力或对其造成1点伤害";
			event.result = await player
				.chooseTarget(get.prompt(event.skill), prompt)
				.set("ai", function (target) {
					let player = _status.event.player;
					if (_status.event.getParent().type) {
						let att = get.attitude(player, target);
						if (target.hasSkillTag("nogain")) {
							return -att;
						}
						if (target.countCards("he") == 1 && att < 0) {
							att /= 2;
						}
						return Math.abs(att) * (1 + 0.1 * Math.min(0, 5 - target.countCards("h")));
					}
					return Math.max(get.recoverEffect(target, player, player), get.damageEffect(target, player, player));
				})
				.forResult();
		},
		async content(event, trigger, player) {
			const type = get.type(trigger.card) == "basic";
			const target = event.targets[0];
			const trans = get.translation(target);
			let list;
			if (type) {
				if (!target.countCards("he")) {
					target.draw(2);
					player.addExpose(0.2);
					return;
				}
				list = ["令" + trans + "摸两张牌", "令" + trans + "弃置两张牌"];
			} else {
				if (target.isHealthy()) {
					target.damage();
					player.addExpose(0.2);
					return;
				}
				list = ["令" + trans + "回复1点体力", "对" + trans + "造成1点伤害"];
			}
			const result = await player
				.chooseControl()
				.set("choiceList", list)
				.set(
					"choice",
					(() => {
						if (type) {
							return get.attitude(player, target) > 0 ? 0 : 1;
						}
						return get.recoverEffect(target, player, player) > get.damageEffect(target, player, player) ? 0 : 1;
					})()
				)
				.set("ai", () => _status.event.choice)
				.forResult();
			player.addExpose(0.2);
			if (type) {
				if (result.index == 0) {
					await target.draw(2);
				} else {
					await target.chooseToDiscard(2, "he", true);
				}
			} else {
				if (result.index == 0) {
					await target.recover();
				} else {
					await target.damage();
				}
			}
		},
	},
};

export const translate = {
	key_shizuru: "中津静流",
	shizuru_nianli: "念力",
	shizuru_nianli_info: "异能技，每轮限一次，你可以展示一张♦/♣/♥/♠手牌，然后视为使用一张不计入次数限制和记录的雷【杀】/【闪】/【桃】/【无懈可击】。",
	shizuru_nianli_append: `<span style="font-family:yuanli">异能技：带有Charlotte标签，带有该标签的技能不受【技能失效】效果以及【技能失去】效果的影响</span>`,
	shizuru_benzhan: "奔战",
	shizuru_benzhan_info: "每回合限一次。当你使用或打出牌响应其他角色，或其他角色使用或打出牌响应你后，若此牌为：基本牌，你可令一名角色弃置两张牌或令一名角色摸两张牌；非基本牌，你可对一名角色造成1点伤害或令一名其他角色回复1点体力。",
};

export const rank = "s";

export const rarity = "epic";
