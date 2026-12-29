import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	re_madai: {
		sex: "male",
		group: "shu",
		hp: 4,
		skills: ["mashu", "reqianxi"],
	},
};

export const skill = {
	//马岱
	reqianxi: {
		audio: 2,
		trigger: { player: "phaseZhunbeiBegin" },
		frequent: true,
		async content(event, trigger, player) {
			let result;
			await player.draw();
			if (
				player.hasCard(card => {
					return lib.filter.cardDiscardable(card, player, "reqianxi");
				}, "he")
			) {
				result = await player
					.chooseToDiscard("he", true)
					.set("ai", card => {
						let player = get.event().player;
						if (get.color(card, player)) {
							return 7 - get.value(card, player);
						}
						return 4 - get.value(card, player);
					})
					.forResult();
			} else {
				return;
			}
			if (result.bool && game.hasPlayer(current => current != player && get.distance(player, current) <= 1)) {
				var selectedColor = get.color(result.cards[0], player);
				var color = get.translation(selectedColor);
				result = await player
					.chooseTarget(true, "选择【潜袭】的目标", "令其本回合不能使用或打出" + color + "手牌，且" + color + "防具失效，且回复体力时，你摸两张牌", function (card, player, target) {
						return target != player && get.distance(player, target) <= 1;
					})
					.set("ai", function (target) {
						return -get.attitude(_status.event.player, target) * Math.sqrt(1 + target.countCards("he"));
					})
					.forResult();
			} else {
				return;
			}
			if (result.bool) {
				var target = result.targets[0];
				player.line(target, "green");
				target.storage.reqianxi_effect = [selectedColor, player];
				target.addTempSkill("reqianxi_effect");
				target.markSkill("reqianxi_effect");
			}
		},
		subSkill: {
			effect: {
				mark: true,
				intro: {
					markcount: () => 0,
					content(storage, player) {
						var color = get.translation(storage[0]),
							source = get.translation(storage[1]);
						return "本回合不能使用或打出" + color + "手牌，且" + color + "防具失效，且回复体力时，" + source + "摸两张牌";
					},
				},
				charlotte: true,
				onremove: true,
				mod: {
					cardEnabled2(card, player) {
						if (get.itemtype(card) === "card" && get.color(card) === player.getStorage("reqianxi_effect")[0] && get.position(card) === "h") {
							return false;
						}
					},
				},
				trigger: { player: "recoverEnd" },
				forced: true,
				popup: false,
				filter(event, player) {
					return player.storage.reqianxi_effect && player.storage.reqianxi_effect[1].isIn();
				},
				async content(event, trigger, player) {
					const target = player.storage.reqianxi_effect[1];
					target.logSkill("reqianxi", player);
					await target.draw(2);
				},
				ai: {
					unequip2: true,
					skillTagFilter(player) {
						var evt = _status.event,
							color = player.getStorage("reqianxi_effect")[0];
						if (evt.name == "lose" && evt.loseEquip) {
							var card = evt.cards[evt.num];
							if (card && get.subtype(card, false) == "equip2" && get.color(card) == color) {
								return true;
							}
							return false;
						} else {
							var equip = player.getEquip(2);
							if (equip && get.color(equip) == color) {
								return true;
							}
							return false;
						}
					},
				},
			},
		},
	},
};

export const translate = {
	re_madai: "界马岱",
	re_madai_prefix: "界",
	reqianxi: "潜袭",
	reqianxi_info: "准备阶段开始时，你可摸一张牌，然后弃置一张牌并选择一名距离为1的其他角色。该角色于本回合内：{不能使用或打出与此牌颜色相同的手牌，且其装备区内与此牌颜色相同的防具牌无效，且当其回复体力时，你摸两张牌。}",
	"#reqianxi1": "暗影深处，袭敌斩首！",
	"#reqianxi2": "哼，出不了牌了吧？",
	"#re_madai:die": "丞相临终使命，岱已达成……",
};

export const characterTitle = {
	re_madai: "临危受命",
};

export const rank = "bm";

export const rarity = "rare";
