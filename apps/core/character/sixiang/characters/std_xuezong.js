import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	std_xuezong: {
		sex: "male",
		group: "wu",
		hp: 3,
		skills: ["stdfunan", "stdjiexun"],
	},
};

export const skill = {
	//薛总
	stdfunan: {
		audio: "funan",
		trigger: {
			target: "shaMiss",
			global: "eventNeutralized",
		},
		usable: 1,
		filter(event, player, name) {
			if (event.type != "card" || event.player == player) {
				return false;
			}
			if (name != "shaMiss" && event._neutralize_event.player != player) {
				return false;
			}
			return event.cards && event.cards.someInD();
		},
		async content(event, trigger, player) {
			await player.gain(trigger.cards.filterInD(), "gain2");
		},
	},
	stdjiexun: {
		audio: "jiexun",
		trigger: { player: "phaseJieshuBegin" },
		async cost(event, trigger, player) {
			event.result = await player
				.chooseTarget(get.prompt2(event.skill), function (card, player, target) {
					return target.countCards("h");
				})
				.set("ai", function (target) {
					const player = _status.event.player;
					let eff = get.effect(target, { name: "guohe_copy2" }, player, player);
					if (target == player) {
						return player.countCards("h", { suit: "diamod" }) ? 2 : -2;
					}
					return eff * (target.countCards("h") > 4 ? -1 : 1);
				})
				.forResult();
		},
		async content(event, trigger, player) {
			const target = event.targets[0];
			const result = await target
				.chooseToDiscard("h", 1, true)
				.set("ai", card => {
					if (get.suit(card) == "diamond") {
						return 11 - get.value(card);
					}
					return 5 - get.value(card);
				})
				.forResult();
			if (!result.bool) {
				return;
			}
			if (get.suit(result.cards[0]) == "diamond") {
				await target.draw(2);
			}
		},
	},
};

export const translate = {
	std_xuezong: "标薛综",
	std_xuezong_prefix: "标",
	stdfunan: "复难",
	stdfunan_info: "每回合限一次，其他角色使用的牌被你抵消时，你可以获得之。",
	stdjiexun: "诫训",
	stdjiexun_info: "结束阶段，你可以令一名角色弃置一张手牌，若此牌花色为♦️，其摸两张牌。",
};

export const characterTitle = {
	std_xuezong: "彬彬如玉",
};

export const rank = "b";

export const rarity = "rare";
