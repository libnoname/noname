import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	mazhong: {
		sex: "male",
		group: "shu",
		hp: 4,
		skills: ["fuman"],
	},
};

export const skill = {
	fuman: {
		audio: 2,
		enable: "phaseUse",
		filterTarget(card, player, target) {
			if (target == player) {
				return false;
			}
			return !player.getStorage("fuman_used").includes(target);
		},
		filter(event, player) {
			return player.countCards("h") > 0 && game.hasPlayer(current => lib.skill.fuman.filterTarget(null, player, current));
		},
		discard: false,
		lose: false,
		delay: false,
		filterCard: true,
		async content(event, trigger, player) {
			const { cards, target } = event;
			player.addTempSkill(`${event.name}_used`, "phaseChange");
			player.markAuto(`${event.name}_used`, target);
			const next = player.give(cards, target);
			next.gaintag.add(event.name);
			await next;
			target.addSkill(`${event.name}2`);
			player.addSkill(`${event.name}_draw`);
		},
		check(card) {
			return 6 - get.value(card);
		},
		ai: {
			order: 2,
			result: {
				target(player, target) {
					if (!target.hasSha()) {
						return 1.2;
					}
					return 1;
				},
			},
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
				trigger: { global: "useCardAfter" },
				forced: true,
				charlotte: true,
				filter(event, player) {
					return event.player.hasHistory("lose", function (evt) {
						const evtx = evt.relatedEvent || evt.getParent();
						if (evtx != event) {
							return false;
						}
						for (var i in evt.gaintag_map) {
							if (evt.gaintag_map[i].includes("fuman")) {
								return true;
							}
						}
						return false;
					});
				},
				logTarget: "player",
				async content(event, trigger, player) {
					player.draw(
						trigger.player.hasHistory("sourceDamage", evt => {
							return evt.card === trigger.card;
						})
							? 2
							: 1
					);
				},
			},
		},
	},
	fuman2: {
		charlotte: true,
		mod: {
			aiOrder(player, card, num) {
				if (get.itemtype(card) == "card" && card.hasGaintag("fuman")) {
					return num + 1;
				}
			},
			cardname(card, player) {
				if (get.itemtype(card) == "card" && card.hasGaintag("fuman")) {
					return "sha";
				}
			},
		},
	},
};

export const translate = {
	mazhong: "马忠",
	fuman: "抚蛮",
	fuman2: "抚蛮",
	fuman_info: "出牌阶段每名角色限一次，你可以将一张手牌交给一名其他角色并标记为“抚蛮”且“抚蛮”牌的牌名视为【杀】。然后当一名角色使用“抚蛮”牌结算结束后，你摸一张牌。若此牌造成过伤害，则改为摸两张牌。",
	"#fuman1": "恩威并施，蛮夷可为我所用！",
	"#fuman2": "发兵器啦！",
	"#mazhong:die": "丞相不在，你们竟然……",
};

export const characterTitle = {
	mazhong: "笑合南中",
};

export const characterIntro = {
	mazhong: "本名狐笃，字德信，巴西阆中人，初次出场时随丞相诸葛亮南征孟获，诸葛亮遣马忠与赵云两路夹攻，大败蛮将阿会喃。孟获派弟孟优赴汉军处假投降，欲内应外合，诸葛亮将计就计，埋伏擒获孟获和诸洞酋长，马忠亦于此战立下战功。后诸葛亮北伐时亦数次出阵，立下汗马功劳。",
};

export const rank = "b";

export const rarity = "epic";
