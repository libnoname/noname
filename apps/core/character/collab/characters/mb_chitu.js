import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	mb_chitu: {
		sex: "male",
		group: "qun",
		hp: 4,
		skills: ["mbjunkui", "mbchiyuan"],
	},
};

export const skill = {
	//赤兔
	mbjunkui: {
		audio: 2,
		trigger: {
			global: "phaseBefore",
			player: "enterGame",
		},
		forced: true,
		filter(event, player) {
			return event.name != "phase" || game.phaseNumber == 0;
		},
		async content(event, trigger, player) {
			const cards = ["cardPile", "discardPile"].flatMap(pos => Array.from(ui[pos].childNodes));
			const filter = card => ["equip3", "equip4", "equip6"].includes(get.subtype(card));
			const cardx = cards.filter(filter);
			if (cardx.length) {
				await game.cardsGotoSpecial(cardx);
				game.log(cardx, "被移出了游戏");
			}
			for (const target of game.filterPlayer()) {
				const cards = target.getCards("hej", filter);
				if (cards.length) {
					target.$throw(cards, 1000);
					game.log(cards, "被移出了游戏");
					await target.lose(cards, ui.special);
				}
			}
		},
		mod: {
			cardUsable(card, player, num) {
				if (card.name == "sha") {
					return num + 1;
				}
			},
		},
	},
	mbchiyuan: {
		group: "mbchiyuan_draw",
		getnum() {
			const arr = game
				.getAllGlobalHistory("everything", evt => evt.name == "useCard" && get.color(evt.card))
				.map(evt => get.color(evt.card))
				.reverse();
			const firstIndex = arr.indexOf("red");
			if (firstIndex == -1 || arr[0] != "red") {
				return 0;
			}
			const restArr = arr.slice(firstIndex);
			const breakIndex = restArr.findIndex(val => val !== "red");
			return breakIndex === -1 ? restArr.length : restArr.slice(0, breakIndex).length;
		},
		trigger: {
			player: "useCard",
		},
		audio: 2,
		forced: true,
		locked: false,
		filter(event, player) {
			return player.getHistory("useCard", evt => evt.card.name == "sha").indexOf(event) == 0;
		},
		async content(event, trigger, player) {
			game.filterPlayer2(() => true, void 0, true).forEach(target => {
				const id = target.playerid;
				const map = trigger.customArgs;
				if (!map[id]) {
					map[id] = {};
				}
				if (typeof map[id].shanRequired == "number") {
					map[id].shanRequired++;
				} else {
					map[id].shanRequired = 2;
				}
			});
		},
		mod: {
			targetInRange(card, player, target, now) {
				if (card.name != "sha") {
					return;
				}
				if (game.online) {
					if (!player.countUsed("sha")) {
						return true;
					}
				} else {
					const evt = _status.event.getParent("phase");
					if (
						evt &&
						evt.name == "phase" &&
						player.getHistory("useCard", evt2 => {
							return evt2.getParent("phase") == evt;
						}).length == 0
					) {
						return true;
					}
				}
			},
		},
		subSkill: {
			draw: {
				audio: "mbchiyuan",
				enable: "phaseUse",
				usable: 1,
				filter(event, player) {
					return get.info("mbchiyuan").getnum() ?? 0 > 0;
				},
				prompt() {
					return `你可摸${get.cnNumber(get.info("mbchiyuan").getnum())}张牌`;
				},
				manualConfirm: true,
				async content(event, trigger, player) {
					const num = get.info("mbchiyuan").getnum();
					if (num) {
						await player.draw(num);
					}
				},
				ai: {
					order: 8,
					result: {
						player(player) {
							return get.info("mbchiyuan").getnum() * get.effect(player, { name: "draw" }, player, player);
						},
					},
				},
			},
		},
	},
};

export const translate = {
	mb_chitu_prefix: "手杀",
	mb_chitu: "手杀赤兔",
	mbjunkui: "骏魁",
	mbjunkui_info: "锁定技，游戏开始时，你将所有坐骑牌移出游戏；你使用【杀】的次数上限+1。",
	mbchiyuan: "驰原",
	mbchiyuan_info: "你每回合使用的第一张【杀】无距离限制且需要额外使用一张【闪】响应。出牌阶段限一次，你可摸X张牌（X为当前连续被使用的红色牌数）。",
	"#mbjunkui1": "凡驹，退场！",
	"#mbjunkui2": "肉骨凡胎，怎比我钢铁之躯！",
	"#mbchiyuan1": "马力全开，红霆裂空！",
	"#mbchiyuan2": "千里疾驰，瞬息之间！",
	"#mb_chitu:die": "敬公之高义，愿与将军同死！",
};

export const characterTitle = {
	mb_chitu: "烈火流霞",
};

export const characterIntro = {
	mb_chitu: "赤兔，并州传奇战斗模板，吕布亲签限定款“赤焰兔兔”！虎牢关单刷三英后激活“无双认证协议”，非武神级斗魂无法开机。布殁后自动转入传奇封存模式，被各路诸侯供为“武力计量原机”。主打人中龙凤，机中赤兔；非神不驭，见驾如晤。",
};

export const rank = "b";

export const rarity = "rare";
