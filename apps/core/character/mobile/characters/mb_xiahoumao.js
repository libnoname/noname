import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	mb_xiahoumao: {
		sex: "male",
		group: "wei",
		hp: 4,
		skills: ["mbtongwei", "mbcuguo"],
		names: "夏侯|楙",
	},
};

export const skill = {
	// 夏侯楙
	mbtongwei: {
		audio: 2,
		enable: "phaseUse",
		usable: 1,
		filter(event, player) {
			return player.hasCards("h", card => get.info("mbtongwei").filterCard(card, player));
		},
		filterCard(card, player) {
			return get.type(card) == "basic" && player.canRecast(card);
		},
		selectCard: [1, Infinity],
		position: "h",
		check(card) {
			return 6.5 - get.value(card);
		},
		discard: false,
		lose: false,
		delay: false,
		allowChooseAll: true,
		async content(event, trigger, player) {
			const cards = event.cards;
			await player.recast(cards);
			const cardNames = [...new Set(cards.map(card => card.name))];
			const nameStr = cardNames.map(name => "【" + get.translation(name) + "】").join("、");
			const list = [];
			game.getGlobalHistory("cardMove", evt => {
				if (evt.name != "lose" || evt.type != "discard") {
					return false;
				}
				for (const card of evt.cards) {
					if (get.type(card) === "basic" && cardNames.includes(card.name) && get.position(card, true) == "d") {
						list.push(card);
					}
				}
			});
			const choices = [];
			const choiceList = [`令所有手牌中有${nameStr}的角色各弃置一张基本牌`, `获得${list.length > 0 ? get.translation(list) : "空气"}`, "背水！移除一个可触发【蹙国】的牌名"];
			const targets = game.filterPlayer(current => current.hasCards("h", card => cardNames.includes(card.name)));
			const bool1 = targets.length > 0;
			if (bool1) {
				choices.push("选项一");
			} else {
				choiceList[0] = '<span style="opacity:0.5">' + choiceList[0] + "</span>";
			}
			const bool2 = list.length > 0;
			if (bool2) {
				choices.push("选项二");
			} else {
				choiceList[1] = '<span style="opacity:0.5">' + choiceList[1] + "</span>";
			}
			choices.push("背水！");
			const { control } = await player
				.chooseControl(choices)
				.set("choiceList", choiceList)
				.set("prompt", "统围：请选择一项")
				.set("ai", () => {
					const controls = get.event().controls.slice();
					if (["背水！", "选项一", "选项二"].every(choice => controls.includes(choice))) return "背水！";
					if (controls.includes("选项一")) return "选项一";
					if (controls.includes("选项二")) return "选项二";
					return controls.randomGet();
				})
				.forResult();
			if (!control) {
				return;
			}
			if (control === "背水！") {
				const skipNames = player.getStorage("mbtongwei");
				const vcards = get.inpileVCardList(info => {
					if (skipNames.includes(info[2]) || info[3]) {
						return false;
					}
					return get.is.damageCard({ name: info[2] });
				});
				if (vcards.length > 0) {
					const result = await player
						.chooseButton({
							createDialog: [`统围·背水：选择要移除的牌名`, [vcards, "vcard"]],
							forced: true,
							ai() {
								return Math.random();
							},
						})
						.forResult();
					if (result?.bool) {
						const name = result.links[0][2];
						player.markAuto("mbtongwei", [name]);
						game.log(player, "移除了牌名", "#y" + get.translation(name));
					}
				}
			}
			if (["选项一", "背水！"].includes(control) && bool1) {
				for (const target of targets.sortBySeat()) {
					await target.chooseToDiscard({
						prompt: `统围：请弃置一张基本牌`,
						position: "h",
						forced: true,
						filterCard(card) {
							return get.type(card) === "basic";
						},
						ai(card) {
							return -get.value(card);
						},
					});
				}
			}
			if (["选项二", "背水！"].includes(control) && list.someInD("d")) {
				const gainCards = list.filterInD("d");
				if (gainCards.length > 0) {
					await player.gain(gainCards, "gain2");
				}
			}
		},
		intro: { content: "已移除牌名：$" },
		oneremove: true,
		derivation: "mbcuguo",
		ai: {
			order: 7,
			result: { player: 1 },
		},
	},
	mbcuguo: {
		audio: 2,
		trigger: { player: "useCardToPlayered" },
		filter(event, player) {
			if (!get.is.damageCard(event.card) || !event.isFirstTarget) return false;
			return !player.getStorage("mbtongwei").includes(event.card.name);
		},
		forced: true,
		logTarget: "target",
		async content(event, trigger, player) {
			const card = trigger.card;
			const cardNumber = get.number(card);
			const targets = event.targets;
			const allTargets = [player, ...targets];
			const discardMap = new Map();
			for (const target of allTargets) {
				const hs = target.getCards("h");
				if (hs.length > 0) {
					const maxNum = Math.max(...hs.map(card => get.number(card)));
					const maxCards = hs.filter(card => get.number(card) === maxNum);
					discardMap.set(target, maxCards);
				}
			}
			if (discardMap.size === 0) {
				return;
			}
			let bool = false;
			for (const [target, cards] of discardMap) {
				const result = await target.modedDiscard(cards).forResult();
				if (typeof cardNumber == "number" && result?.cards?.some(card => get.number(card) < cardNumber)) {
					bool = true;
				}
			}
			if (bool) {
				trigger.getParent().effectCount++;
			}
		},
	},
};

export const translate = {
	mb_xiahoumao: "手杀夏侯楙",
	mb_xiahoumao_prefix: "手杀",
	mbtongwei: "统围",
	mbtongwei_info: `出牌阶段限一次，你可重铸手牌中任意张基本牌。然后你选择一项：①令所有手牌中有同名牌的角色弃置一张基本牌。②获得本回合因弃置进入弃牌堆的同名基本牌。③${get.poptip("rule_beishui")}：移除一个可触发${get.poptip("mbcuguo")}的牌名。`,
	mbcuguo: "蹙国",
	mbcuguo_info: "锁定技，当你使用伤害牌指定目标后，弃置你与目标角色点数最大的手牌。若弃置了点数小于此牌的牌，此牌对所有目标额外结算一次。",
};

export const rank = "b";

export const rarity = "rare";
