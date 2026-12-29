import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	re_lvbu: {
		sex: "male",
		group: "qun",
		hp: 5,
		skills: ["wushuang", "new_liyu"],
	},
};

export const skill = {
	new_liyu: {
		audio: "liyu",
		trigger: {
			source: "damageSource",
		},
		filter(event, player) {
			if (event._notrigger.includes(event.player)) {
				return false;
			}
			return event.card && event.card.name == "sha" && event.player != player && event.player.isIn() && event.player.countGainableCards(player, "hej") > 0;
		},
		direct: true,
		async content(event, trigger, player) {
			const gainResult = await player
				.gainPlayerCard(get.prompt("new_liyu", trigger.player), trigger.player, "hej", "visibleMove")
				.set("ai", function (button) {
					const player = _status.event.player;
					const target = _status.event.target;
					if (get.attitude(player, target) > 0 && get.position(button.link) === "j") {
						return 4 + get.value(button.link);
					}
					if (get.type(button.link) === "equip") {
						return _status.event.juedou;
					}
					return 3;
				})
				.set(
					"juedou",
					(() => {
						if (
							get.attitude(player, trigger.player) > 0 &&
							game.hasPlayer(current => {
								return player.canUse({ name: "juedou" }, current) && current != trigger.player && current != player && get.effect(current, { name: "juedou" }, player, player) > 2;
							})
						) {
							return 5;
						}
						if (
							game.hasPlayer(current => {
								return player.canUse({ name: "juedou" }, current) && current != trigger.player && current != player && get.effect(current, { name: "juedou" }, player, player) < 0;
							})
						) {
							return 1;
						}
						return 4;
					})()
				)
				.set("logSkill", ["new_liyu", trigger.player])
				.forResult();

			if (!gainResult?.bool) return;

			const gained = gainResult.cards?.[0];
			if (!gained) return;

			if (get.type(gained) !== "equip") {
				await trigger.player.draw();
				return;
			}

			if (!game.hasPlayer(current => current != player && current != trigger.player && player.canUse("juedou", current))) {
				return;
			}

			const chooseRes = await trigger.player
				.chooseTarget(
					true,
					(card, player2, target) => {
						const evt = _status.event.getParent();
						return evt.player.canUse({ name: "juedou" }, target) && target != _status.event.player;
					},
					"请选择一名角色，视为" + get.translation(player) + "对其使用【决斗】"
				)
				.set("ai", target => {
					const evt = _status.event.getParent();
					return get.effect(target, { name: "juedou" }, evt.player, _status.event.player) - 2;
				})
				.forResult();

			if (chooseRes?.targets?.length) {
				await player.useCard({ name: "juedou", isCard: true }, chooseRes.targets[0], "noai");
			}
		},
		ai: {
			halfneg: true,
		},
	},
	liyu: {
		audio: 2,
		trigger: { source: "damageSource" },
		forced: true,
		filter(event, player) {
			if (event._notrigger.includes(event.player)) {
				return false;
			}
			return event.card && event.card.name == "sha" && event.player.isIn() && event.player.countGainableCards(player, "he") > 0;
		},
		check() {
			return false;
		},
		async content(event, trigger, player) {
			// step 0
			const result = await trigger.player
				.chooseTarget(function (card, player, target) {
					var evt = _status.event.getParent();
					return evt.player.canUse({ name: "juedou" }, target) && target != _status.event.player;
				}, get.prompt("liyu"))
				.set("ai", function (target) {
					var evt = _status.event.getParent();
					return get.effect(target, { name: "juedou" }, evt.player, _status.event.player) - 2;
				})
				.forResult();

			// step 1
			if (result.bool) {
				await player.gainPlayerCard(trigger.player, "he", true);
				event.target = result.targets[0];
				trigger.player.line(player, "green");
			} else {
				return;
			}

			// step 2
			if (event.target) {
				await player.useCard({ name: "juedou", isCard: true }, event.target, "noai");
			}
		},
		ai: {
			halfneg: true,
		},
	},
};

export const translate = {
	re_lvbu: "界吕布",
	re_lvbu_prefix: "界",
	new_liyu: "利驭",
	new_liyu_info: "当你使用【杀】对一名其他角色造成伤害后，你可以获得其区域内的一张牌。若此牌不为装备牌，则其摸一张牌。若此牌为装备牌，则视为你对其选择的另一名角色使用一张【决斗】。",
	liyu: "利驭",
	liyu_info: "当你使用【杀】对一名其他角色造成伤害后，该角色可令你获得其一张牌，若如此做，则视为你对其选择的另一名角色使用一张【决斗】。",
	"#liyu1": "人不为己，天诛地灭。",
	"#liyu2": "大丈夫，相时而动。",
	"#re_lvbu:die": "我竟然输了……不可能！",
	"#wushuang_re_lvbu1": "三个齐上，也不是我的对手！",
	"#wushuang_re_lvbu2": "还有哪个敢挑战我！？",
};

export const characterTitle = {
	re_lvbu: "不败战神",
};

export const rank = "am";

export const rarity = "rare";
