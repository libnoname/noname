import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	dc_sunchen: {
		sex: "male",
		group: "wu",
		hp: 4,
		skills: ["dczigu", "dczuowei"],
	},
};

export const skill = {
	//孙綝
	dczigu: {
		audio: 2,
		enable: "phaseUse",
		usable: 1,
		filterCard: lib.filter.cardDiscardable,
		position: "he",
		check(card) {
			const player = get.player();
			if (!player.hasSkill("dczuowei")) {
				return 6 - get.value(card);
			}
			if (player.countCards("h") == player.countCards("e") + 1 && !player.hasCards("h", card => player.hasValueTarget(card))) {
				if (get.position(card) == "e") {
					return 0;
				}
				return 8 - get.value(card);
			}
			return 6 - get.value(card);
		},
		async content(event, trigger, player) {
			let result;
			const targets = game.filterPlayer(current => current.hasGainableCards(player, "e"));
			if (!targets.length) {
				result = { bool: false };
			} else if (targets.length == 1) {
				result = { bool: true, targets: targets };
			} else {
				result = await player
					.chooseTarget("自固：获得一名角色装备区里的一张牌", true, (card, player, target) => {
						return target.hasGainableCards(player, "e");
					})
					.set("ai", target => {
						const player = get.player();
						if (target == player) {
							return 10;
						}
						if (get.attitude(player, target) < 0) {
							if (target.hasCards("e", card => get.value(card, player) >= 6)) {
								return 12;
							}
							return 8;
						}
						return 0;
					})
					.forResult();
			}
			let target;
			if (result?.bool && result.targets?.length) {
				target = result.targets[0];
				event.target = target;
				result = await player.gainPlayerCard("e", target, true).forResult();
			}
			if (!result.bool || target == player || !result.cards || !result.cards.some(i => get.owner(i) == player)) {
				await player.draw();
			}
		},
		ai: {
			order(item, player) {
				if (!player.hasSkill("dczuowei")) {
					return 9;
				}
				if (player.countCards("h") == player.countCards("e") + 1 && !player.hasCard(card => player.hasValueTarget(card), "h")) {
					return 9;
				}
				return 1;
			},
			result: {
				player: 1,
			},
		},
	},
	dczuowei: {
		audio: 2,
		trigger: { player: "useCard" },
		frequent: true,
		filter(event, player) {
			if (_status.currentPhase != player) {
				return false;
			}
			if (!player.hasSkill("dczuowei_ban")) {
				return true;
			}
			return Math.sign(player.countCards("h") - Math.max(1, player.countCards("e"))) >= 0;
		},
		direct: true,
		locked: false,
		async content(event, trigger, player) {
			let result;
			const hs = player.countCards("h");
			const es = Math.max(1, player.countCards("e"));
			const sign = Math.sign(hs - es);
			if (sign > 0) {
				result = await player
					.chooseBool(get.prompt("dczuowei"), "令" + get.translation(trigger.card) + "不可被响应")
					.set("frequentSkill", event.name)
					.set("ai", () => 1)
					.forResult();
			} else if (sign == 0) {
				result = await player
					.chooseTarget(get.prompt("dczuowei"), "对一名其他角色造成1点伤害", lib.filter.notMe)
					.set("ai", target => {
						return get.damageEffect(target, _status.event.player, _status.event.player);
					})
					.forResult();
			} else {
				result = await player
					.chooseBool(get.prompt("dczuowei"), "摸两张牌，然后本回合你不能再触发该分支")
					.set("ai", () => 1)
					.forResult();
			}
			if (!result.bool) {
				return;
			}
			if (sign <= 0 && !event.isMine() && !event.isOnline()) {
				await game.delayx();
			}
			if (sign > 0) {
				player.logSkill("dczuowei");
				trigger.directHit.addArray(game.players);
				return;
			}
			if (sign == 0) {
				const target = result.targets[0];
				player.logSkill("dczuowei", target);
				await target.damage();
				return;
			}
			player.logSkill("dczuowei");
			await player.draw(2);
			player.addTempSkill("dczuowei_ban");
		},
		subSkill: {
			ban: { charlotte: true },
		},
		mod: {
			aiValue(player, card, num) {
				if (_status.currentPhase != player) {
					return;
				}
				const event = get.event();
				if (!player.isPhaseUsing()) {
					return;
				}
				if (event.type != "phase") {
					return;
				}
				const cardsh = [],
					cardse = [];
				for (const cardx of ui.selected.cards) {
					const pos = get.position(cardx);
					if (pos == "h") {
						cardsh.add(cardx);
					} else if (pos == "e") {
						cardse.add(cardx);
					}
				}
				const hs = player.countCards("h") - cardsh.length,
					es = Math.max(1, player.countCards("e") - cardse.length);
				const delt = hs - es;
				if (delt <= 0) {
					return;
				}
				if (get.position(card) == "h" && delt == 1) {
					return num / 1.25;
				}
			},
			aiUseful() {
				return lib.skill.dczuowei.mod.aiValue.apply(this, arguments);
			},
			aiOrder(player, card, num) {
				if (player.hasSkill("dczuowei_ban") || _status.currentPhase != player) {
					return;
				}
				const cardsh = [],
					cardse = [];
				const pos = get.position(card);
				if (pos == "h") {
					cardsh.add(card);
				} else if (pos == "e") {
					cardse.add(card);
				}
				if (get.tag(card, "draw") || get.tag(card, "gain")) {
					const hs = player.countCards("h") - cardsh.length,
						es = Math.max(1, player.countCards("e") - cardse.length + (get.type(card) == "equip"));
					if ((player.hasSkill("dczuowei_ban") && hs < es) || hs == es) {
						return num + 10;
					}
					return num / 5;
				}
			},
		},
		ai: {
			threaten: 3,
			reverseEquip: true,
			effect: {
				player_use(card, player, target, current) {
					if (_status.currentPhase != player) {
						return;
					}
					let cha = player.countCards("h") - Math.max(1, player.countCards("e"));
					if (cha == 0 || (cha < 0 && !player.hasSkill("dczuowei_ban"))) {
						return [1, 2];
					}
				},
			},
		},
	},
};

export const translate = {
	dc_sunchen: "孙綝",
	dczigu: "自固",
	dczigu_info: "出牌阶段限一次。你可以弃置一张牌，然后获得场上的一张装备牌。若你没有因此获得其他角色的牌，你摸一张牌。",
	dczuowei: "作威",
	dczuowei_info: "当你于回合内使用牌时，你可以根据你的手牌数执行对应效果：大于X，令此牌不可被响应；等于X，对一名其他角色造成1点伤害；小于X，摸两张牌且不能于本回合再触发该选项（X为你装备区里牌的数量且至少为1）。",
	"#dczigu1": "卿有成材良木，可妆吾家江山。",
	"#dczigu2": "吾好锦衣玉食，卿家可愿割爱否？",
	"#dczuowei1": "不顺我意者，当填在野之壑。",
	"#dczuowei2": "吾令不从者，当膏霜锋之锷。",
	"#dc_sunchen:die": "臣家火起，请离席救之……",
};

export const characterTitle = {
	dc_sunchen: "凶竖盈溢",
};

export const rank = "a";

export const rarity = "epic";
