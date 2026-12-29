import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	jsrg_machao: {
		sex: "male",
		group: "qun",
		hp: 4,
		skills: ["jsrgzhuiming", "mashu"],
	},
};

export const skill = {
	jsrgzhuiming: {
		trigger: {
			player: "useCardToPlayered",
		},
		filter(event, player) {
			if (event.card.name != "sha") {
				return false;
			}
			return event.isFirstTarget && event.targets.length == 1 && event.target.isIn();
		},
		direct: true,
		async content(event, trigger, player) {
			let target = trigger.target;
			let colors = Object.keys(lib.color).remove("none");
			let result = await player
				.chooseControl(colors, "cancel2")
				.set("prompt", get.prompt("jsrgzhuiming"))
				.set("prompt2", `声明一种颜色并令${get.translation(trigger.target)}弃置任意张牌`)
				.set("ai", () => {
					let player = get.player(),
						target = get.event().target,
						att = get.attitude(player, target) > 0 ? 1 : -1,
						colors = get.event().controls,
						known = target.getCards("e");
					if (att > 0) {
						return "cancel2";
					}
					known.addArray(target.getKnownCards(player));
					if (colors.includes("red") && !known.some(i => get.color(i) != "red")) {
						return "red";
					}
					known = 2 * known.filter(i => get.color(i) == colors[0]).length - known.length;
					if (Math.abs(known) > 1) {
						if (known > 1) {
							return colors[0];
						}
						return colors[1];
					}
					let list = get
						.event()
						.controls.map(i => [
							i,
							target
								.getCards("he")
								.map(get.value)
								.reduce((p, c) => p + c, 0),
						])
						.sort((a, b) => {
							return att * (a[1] - b[1]);
						});
					return list[0][0];
				})
				.set("target", target)
				.forResult();
			let color = result.control;
			if (color == "cancel2") {
				event.finish();
				return;
			}
			player.logSkill("jsrgzhuiming", target);
			player.popup(color, color == "red" ? "fire" : "thunder");
			game.log(player, "声明了", color);
			let prompt = `追命：${get.translation(player)}声明了${get.translation(color)}`,
				prompt2 = `请弃置任意张牌，然后其展示你一张牌，若此牌颜色为${get.translation(color)}，此【杀】不计入次数限制、不可被响应且伤害+1`;
			await target
				.chooseToDiscard(prompt, prompt2, [1, Infinity], "he", true, "allowChooseAll")
				.set("ai", card => {
					let color = get.event().color,
						player = get.player();
					if (get.position(card) == "e" && get.color(card) == color) {
						return 2;
					}
					if (player.getHp() <= 2 && get.color(card) == color) {
						return Math.random() < 0.5;
					}
					return 0;
				})
				.set("color", color);
			if (target.countCards("he")) {
				result = await player
					.choosePlayerCard(target, "he", true)
					.set("ai", button => {
						let color = get.event().color,
							att = get.event().att;
						if (get.position(button.link) == "e" && get.color(button.link) == color) {
							return 100 * att;
						}
						return 1 + Math.random();
					})
					.set("color", color)
					.set("att", get.attitude(player, target) > 0 ? 1 : -1)
					.forResult();
			} else {
				event.finish();
				return;
			}
			let card = result.cards[0];
			player.showCards(card, `${get.translation(target)}因【追命】被展示`);
			if (get.color(card) == color) {
				trigger.directHit.addArray(game.players);
				let evt = trigger.getParent();
				if (evt.addCount !== false) {
					evt.addCount = false;
					const stat = player.getStat().card,
						name = trigger.card.name;
					if (typeof stat[name] == "number") {
						stat[name]--;
					}
				}
				let map = trigger.getParent().customArgs;
				let id = target.playerid;
				if (!map[id]) {
					map[id] = {};
				}
				if (typeof map[id].extraDamage != "number") {
					map[id].extraDamage = 0;
				}
				map[id].extraDamage++;
				game.log(trigger.card, "不计入次数限制、不可被响应、伤害+1");
			}
		},
	},
};

export const translate = {
	jsrg_machao: "转马超",
	jsrg_machao_prefix: "转",
	jsrgzhuiming: "追命",
	jsrgzhuiming_info: "当你使用【杀】指定唯一目标后，你可以声明一种颜色并令目标角色弃置任意张牌，然后你展示目标角色一张牌。若此牌颜色与你声明的颜色相同，则此【杀】不计入次数限制、不可被响应且伤害+1。",
};

export const characterTitle = {
	jsrg_machao: "潼关之勇",
};

export const rank = "d";

export const rarity = "rare";
