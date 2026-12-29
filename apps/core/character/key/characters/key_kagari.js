import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	key_kagari: {
		sex: "female",
		group: "shen",
		groupInGuozhan: "key",
		hp: 3,
		skills: ["kagari_zongsi"],
		names: "未来来|篝",
	},
};

export const skill = {
	//篝
	kagari_zongsi: {
		enable: "phaseUse",
		usable: 1,
		async content(event, trigger, player) {
			let result;

			const controls = [];
			if (ui.cardPile.hasChildNodes()) {
				controls.push("选择牌堆中的一张牌");
			}
			if (ui.discardPile.hasChildNodes()) {
				controls.push("选择弃牌堆中的一张牌");
			}
			if (game.hasPlayer(current => current.countCards("hej") > 0)) {
				controls.push("选择一名角色区域内的一张牌");
			}
			if (!controls.length) {
				event.finish();
				return;
			}
			const next = player.chooseControl();
			next.set("choiceList", controls);
			next.set("prompt", "请选择要移动的卡牌的来源");
			next.set("ai", () => 0);
			result = await next.forResult();
			event.index = ["弃牌堆", "牌堆", "角色"].findIndex(item => controls[result.index].includes(item));
			if (event.index == 2) {
				result = await player.chooseTarget("请选择要移动的卡牌的来源", true, (card, kagari, target) => target.countCards("hej") > 0).forResult();
			} else {
				const source = ui[event.index == 0 ? "discardPile" : "cardPile"].childNodes;
				const cardList = [...source];
				if (event.index == 0) {
					cardList.reverse();
				}
				const next = player.chooseButton(["请选择要移动的卡牌", cardList], true);
				next.set("ai", get.buttonValue);
				result = await next.forResult();
			}
			if (event.index == 2) {
				player.line(result.targets[0]);
				event.target1 = result.targets[0];
				result = await player.choosePlayerCard(result.targets[0], true, "hej").set("visible", true).forResult();
			} else {
				event.card = result.links[0];
			}
			if (event.index == 2) {
				event.card = result.cards[0];
			}
			const destControls = ["将这张牌移动到牌堆的顶部或者底部", "将这张牌移动到弃牌堆的顶部或者底部", "将这张牌移动到一名角色对应的区域里"];
			const next2 = player.chooseControl();
			next2.set("prompt", "要对" + get.translation(event.card) + "做什么呢？");
			next2.set("choiceList", destControls);
			next2.set("ai", () => 2);
			result = await next2.forResult();
			event.index2 = ["弃牌堆", "牌堆", "角色"].findIndex(item => destControls[result.index].includes(item));
			if (event.index2 == 2) {
				const next3 = player.chooseTarget("要将" + get.translation(event.card) + "移动到哪一名角色的对应区域呢", true);
				next3.set("ai", target => (target == _status.event.player ? 1 : 0));
				result = await next3.forResult();
			} else {
				result = await player
					.chooseControl("顶部", "底部")
					.set("prompt", "把" + get.translation(event.card) + "移动到" + (event.index2 == 0 ? "弃" : "") + "牌堆的...")
					.forResult();
			}
			if (event.index2 != 2) {
				event.way = result.control;
			} else {
				event.target2 = result.targets[0];
				const zoneList = ["手牌区"];
				if (lib.card[event.card.name].type == "equip" && event.target2.canEquip(event.card)) {
					zoneList.push("装备区");
				}
				if (lib.card[event.card.name].type == "delay" && !event.target2.isDisabledJudge() && !event.target2.hasJudge(event.card.name)) {
					zoneList.push("判定区");
				}
				if (zoneList.length == 1) {
					result = { control: zoneList[0] };
				} else {
					const next4 = player.chooseControl(zoneList);
					next4.set("prompt", "把" + get.translation(event.card) + "移动到" + get.translation(event.target2) + "的...");
					next4.set("ai", () => 0);
					result = await next4.forResult();
				}
			}
			if (event.index2 != 2) {
				const node = ui[event.index2 == 0 ? "discardPile" : "cardPile"];
				if (event.target1) {
					const next = event.target1.lose(event.card, event.position);
					if (event.way == "顶部") {
						next.insert_card = true;
					}
					await next;
				} else {
					if (event.way == "底部") {
						node.appendChild(event.card);
					} else {
						node.insertBefore(event.card, node.firstChild);
					}
				}
				game.updateRoundNumber();
				event.finish();
				return;
			}
			if (result.control == "手牌区") {
				const next = event.target2.gain(event.card);
				if (event.target1) {
					next.source = event.target1;
					next.animate = "giveAuto";
				} else {
					next.animate = "draw";
				}
				await next;
			} else if (result.control == "装备区") {
				if (event.target1) {
					event.target1.$give(event.card, event.target2);
				}
				event.target2.equip(event.card);
			} else {
				if (event.target1) {
					event.target1.$give(event.card, event.target2);
				}
				event.target2.addJudge(event.card);
			}
			game.updateRoundNumber();
		},
		ai: {
			order: 10,
			result: { player: 1 },
		},
	},
};

export const translate = {
	key_kagari: "篝",
	kagari_zongsi: "纵丝",
	kagari_zongsi_info: "出牌阶段限一次，你可以选择一张不在游戏外的牌，然后将其置于牌堆/弃牌堆的顶部/底部或一名角色的对应区域内。",
};

export const rank = "a";

export const rarity = "legend";
