import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	tw_mazhong: {
		sex: "male",
		group: "shu",
		hp: 4,
		skills: ["twfuman"],
		dieAudios: ["mazhong"],
	},
};

export const skill = {
	//TW马忠
	twfuman: {
		group: "twfuman_draw",
		audio: "fuman",
		inherit: "fuman",
		filterTarget(card, player, target) {
			if (target == player) {
				return false;
			}
			return !player.getStorage("twfuman_used").includes(target);
		},
		filter(event, player) {
			return (
				player.countCards("h") > 0 &&
				game.hasPlayer(function (current) {
					return lib.skill.twfuman.filterTarget(null, player, current);
				})
			);
		},
		async content(event, trigger, player) {
			const { cards, target } = event;
			player.addTempSkill(`${event.name}_used`, "phaseChange");
			player.markAuto(`${event.name}_used`, target);
			const next = player.give(cards, target);
			next.gaintag.add(event.name);
			await next;
			target.addSkill(`${event.name}2`);
		},
		subSkill: {
			used: {
				charlotte: true,
				onremove: true,
				intro: {
					content: `已发动过的目标：$`,
				},
			},
			draw: {
				audio: "fuman",
				trigger: { global: ["useCardAfter", "respondAfter"] },
				filter(event, player) {
					return event.player.getHistory("lose", function (evt) {
						if ((evt.relatedEvent || evt.getParent()) != event) {
							return false;
						}
						for (var i in evt.gaintag_map) {
							if (evt.gaintag_map[i].includes("twfuman")) {
								return true;
							}
						}
						return false;
					}).length;
				},
				forced: true,
				logTarget: "player",
				async content(event, trigger, player) {
					player.draw(
						trigger.player.getHistory("sourceDamage", evt => {
							return evt.card === trigger.card;
						}).length
							? 2
							: 1
					);
				},
			},
		},
	},
	twfuman2: {
		charlotte: true,
		mod: {
			aiOrder(player, card, num) {
				if (get.itemtype(card) == "card" && card.hasGaintag("twfuman")) {
					return num + 1;
				}
			},
			cardname(card, player) {
				if (get.itemtype(card) == "card" && card.hasGaintag("twfuman")) {
					return "sha";
				}
			},
		},
	},
};

export const translate = {
	tw_mazhong: "TW马忠",
	tw_mazhong_prefix: "TW",
	twfuman: "抚蛮",
	twfuman2: "抚蛮",
	twfuman_info: "①出牌阶段每名角色限一次，你可以将一张手牌交给一名其他角色并标记为“抚蛮”且“抚蛮”牌的牌名视为【杀】。②一名角色使用或打出“抚蛮”牌结算结束后，你摸一张牌（若此牌造成过伤害，则改为摸两张牌）。",
};

export const characterTitle = {
	tw_mazhong: "南征蛮夷",
};

export const rank = "bm";

export const rarity = "rare";
