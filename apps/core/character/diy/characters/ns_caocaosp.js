import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	ns_caocaosp: {
		sex: "male",
		group: "qun",
		hp: 3,
		skills: ["nsjianxiong", "nsxionglue"],
	},
};

export const skill = {
	nsjianxiong: {
		trigger: { target: "useCardToBefore" },
		direct: true,
		async content(event, trigger, player) {
			await player.chooseToUse(
				function (card) {
					return !get.info(card).multitarget;
				},
				get.prompt("nsjianxiong", trigger.player),
				trigger.player,
				-1
			);
			if (event.damaged) {
				trigger.cancel();
				if (get.color(trigger.card) == "black") {
					await player.draw();
				}
			}
		},
		subSkill: {
			damage: {
				trigger: { source: "damageAfter" },
				silent: true,
				filter(event, player) {
					return event.getParent(4).name == "nsjianxiong";
				},
				async content(event, trigger, player) {
					trigger.getParent(4).damaged = true;
				},
			},
		},
		group: "nsjianxiong_damage",
		ai: {
			effect: {
				player(card, player, target) {
					if (_status.currentPhase != player) {
						return;
					}
					if (get.tag(card, "damage") && !player.needsToDiscard(1) && target.hp > 1) {
						return "zeroplayertarget";
					}
				},
			},
		},
	},
	nsxionglue: {
		enable: "phaseUse",
		usable: 1,
		filter(event, player) {
			return player.countCards("h", { color: "black" });
		},
		check(card) {
			return 7 - get.value(card);
		},
		filterCard: { color: "black" },
		async content(event, trigger, player) {
			let result;

			// step 0
			let list = get.inpile("trick");
			list = list.randomGets(3);
			list = list.map(name => ["锦囊", "", name]);
			const dialog = ui.create.dialog("选择一张锦囊牌加入你的手牌", [list, "vcard"], "hidden");
			result = await player
				.chooseButton(dialog, true)
				.set("ai", button => {
					const card = { name: button.link[2] };
					const value = get.value(card);
					return value;
				})
				.forResult();

			// step 1
			if (result && result.bool) {
				const choice = result.links?.[0] || (result.buttons?.[0] && result.buttons[0].link);
				if (choice) {
					const name = choice[2];
					await player.gain(game.createCard(name), "draw");
				}
			}
		},
		ai: {
			order: 9,
			result: {
				player: 1,
			},
		},
	},
};

export const translate = {
	ns_caocaosp: "SP曹操",
	ns_caocaosp_prefix: "SP",
	nsjianxiong: "奸雄",
	nsjianxiong_info: "当你成为一名角色牌的目标后你可以对该角色使用一张牌，若此牌对其造成伤害，则该角色的牌失效。若失效的为黑色牌，则你摸一张牌。",
	nsxionglue: "雄略",
	nsxionglue_info: "出牌阶段限一次，你可以弃置一张黑色手牌，然后发现一张锦囊牌。",
};

export const characterTitle = {
	ns_caocaosp: "#g希望教主",
};

export const rank = "bm";

export const rarity = "rare";
