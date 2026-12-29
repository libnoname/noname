import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	key_kyou: {
		sex: "female",
		group: "key",
		hp: 3,
		skills: ["kyou_zhidian", "kyou_duanfa"],
		names: "藤林|杏",
	},
};

export const skill = {
	//藤林杏
	kyou_zhidian: {
		locked: false,
		mod: {
			targetInRange(card) {
				if (card.kyou_zhidian) {
					return true;
				}
			},
			aiOrder(player, card, numx) {
				let num = _status.event._kyou_zhidian_baseValue;
				if (num > 0 && get.type2(card) == "trick" && player.getUseValue(card) < num) {
					return numx / 10;
				}
			},
		},
		enable: "chooseToUse",
		filter(event, player) {
			return player.countCards("hs", card => get.type2(card) == "trick") > 0;
		},
		filterCard(card) {
			return get.type2(card) == "trick";
		},
		onChooseToUse(event) {
			event._kyou_zhidian_baseValue = event.player.getUseValue({
				name: "sha",
			});
		},
		check(card) {
			let num = _status.event._kyou_zhidian_baseValue,
				player = _status.event.player;
			return num - player.getUseValue(card);
		},
		prompt: "将一张锦囊牌当做【杀】使用",
		viewAs: {
			name: "sha",
			kyou_zhidian: true,
		},
		group: "kyou_zhidian_aim",
		ai: {
			respondSha: true,
			skillTagFilter: player => player.countCards("hs", card => get.type2(card) == "trick") > 0,
		},
		subSkill: {
			aim: {
				trigger: {
					player: "useCardToPlayered",
				},
				forced: true,
				locked: false,
				filter(event, player) {
					return event.isFirstTarget && event.card.name == "sha";
				},
				logTarget: "target",
				async content(event, trigger, player) {
					const list = ["不可被响应", "无视防具", "伤害+1", "不计入次数"];
					list.remove(player.storage.kyou_zhidian);
					const result = await player
						.chooseControl(list)
						.set("prompt", "掷典：请为" + get.translation(trigger.card) + "选择一种效果")
						.set(
							"choice",
							(() => {
								if (list.includes("不计入次数") && player.hasSha()) {
									return "不计入次数";
								}
								if (list.includes("不可被响应") && trigger.target.mayHaveShan(player, "use")) {
									return "不可被响应";
								}
								if (list.includes("伤害+1")) {
									return "伤害+1";
								}
								return list.randomGet();
							})()
						)
						.set("ai", () => _status.event.choice)
						.forResult();
					const target = trigger.target;
					player.storage.kyou_zhidian = result.control;
					game.log(player, "对", target, "的", trigger.card, "#g" + result.control);
					switch (result.control) {
						case "不可被响应":
							trigger.directHit.add(target);
							break;
						case "无视防具":
							target.addTempSkill("qinggang2");
							target.storage.qinggang2.add(trigger.card);
							break;
						case "伤害+1": {
							const map = trigger.customArgs;
							const id = target.playerid;
							if (!map[id]) {
								map[id] = {};
							}
							if (!map[id].extraDamage) {
								map[id].extraDamage = 0;
							}
							map[id].extraDamage++;
							break;
						}
						case "不计入次数": {
							const evt = trigger.getParent();
							if (evt.addCount !== false) {
								evt.addCount = false;
								const stat = player.getStat().card,
									name = trigger.card.name;
								if (typeof stat[name] == "number") {
									stat[name]--;
								}
							}
							break;
						}
					}
				},
			},
		},
	},
	kyou_duanfa: {
		trigger: { player: "damageBegin2" },
		limited: true,
		skillAnimation: true,
		animationColor: "thunder",
		filter(event, player) {
			return player.hp <= event.num;
		},
		async content(event, trigger, player) {
			player.awakenSkill(event.name);
			if (player.countCards("h") > 0) {
				await player.chooseToDiscard("h", true, player.countCards("h"));
			}
			await player.recover();
			trigger.cancel();
			player.addTempSkill("kyou_duanfa_draw", {
				player: "phaseBeginStart",
			});
		},
		subSkill: {
			draw: {
				trigger: { target: "useCardToTargeted" },
				forced: true,
				charlotte: true,
				filter(event, player) {
					if (event.card.name == "sha") {
						return true;
					}
					return get.type(event.card, null, false) == "trick" && get.tag(event.card, "damage") > 0;
				},
				async content(event, trigger, player) {
					await player.draw();
				},
			},
		},
	},
};

export const translate = {
	key_kyou: "藤林杏",
	kyou_zhidian: "掷典",
	kyou_zhidian_info: "你可以将一张锦囊牌当做【杀】使用（无距离限制）。当你使用【杀】指定第一个目标后，你选择一个与上次不同的选项：①此【杀】不可被响应。②此【杀】无视防具。③此【杀】伤害+1。④此【杀】不计入次数限制。",
	kyou_duanfa: "断发",
	kyou_duanfa_info: "限定技，当你受到伤害时，若伤害值不小于你的体力值，则你可弃置所有手牌，防止此伤害并回复1点体力；且当你于你的下回合开始前成为【杀】或伤害性锦囊牌的目标后，你摸一张牌。",
};

export const rank = "a";

export const rarity = "legend";
