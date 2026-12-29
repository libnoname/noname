import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	sxrm_luxun: {
		sex: "male",
		group: "wu",
		hp: 3,
		skills: ["sxrmchanyu", "sxrmcongfeng"],
		clans: ["吴郡陆氏"],
	},
};

export const skill = {
	//陆逊
	sxrmchanyu: {
		audio: 2,
		enable: "phaseUse",
		usable: 1,
		filter(event, player) {
			return game.hasPlayer(current => current != player);
		},
		filterTarget: lib.filter.notMe,
		async content(event, trigger, player) {
			const target = event.target;
			if (target.getHp() > 0) {
				await target.draw(target.getHp());
			}
			[player, target].forEach(current => {
				const num = Math.min(...current.getCards("h").map(card => get.number(card, current)));
				current.addGaintag(
					current.getCards("h", card => get.number(card, current) <= num),
					"sxrmchanyu_tag"
				);
			});
			const next = player.chooseToCompare(target);
			next.set("filterCard", (card, player) => {
				const bool = cardx => cardx.hasGaintag("sxrmchanyu_tag");
				return !player?.countCards("h", bool) || bool(card);
			});
			const result = await next.forResult();
			const func = async current => {
				current.removeGaintag("sxrmchanyu_tag");
				await current.showHandcards();
			};
			await game.doAsyncInOrder([player, target], func);
			if (result?.winner) {
				const winner = result.winner,
					loser = [player, target].find(current => current != winner);
				const dialog = [`###谄谀###<div class='text center'>你可以交换你与${get.translation(loser)}其中一种颜色或类别的所有手牌</div>`, `你的手牌`, winner.getCards("h"), `${get.translation(loser)}的手牌`, loser.getCards("h")];
				const list1 = Object.keys(lib.color).filter(color => [winner, loser].some(current => current.hasCards("h", card => get.color(card) == color)));
				const list2 = lib.inpile
					.map(name => get.type2(name))
					.toUniqued()
					.filter(type => [winner, loser].some(current => current.hasCards("h", card => get.type2(card) == type)));
				const result2 = await winner
					.chooseControl(list1.concat(list2), "cancel2")
					.set("dialog", dialog)
					.set("ai", () => get.event().resultx)
					.set(
						"resultx",
						(() => {
							const getFilter = (card, key) => {
								if (list1.includes(key)) {
									return get.color(card) == key;
								}
								return get.type2(card) == key;
							};
							const getV = key => {
								if (key === "cancel2") {
									return 0;
								}
								const cards1 = winner.getCards("h", card => getFilter(card, key)),
									cards2 = loser.getCards("h", card => getFilter(card, key));
								let sum1 = cards1.reduce((sum, card) => {
									sum += get.value(card, winner);
									return sum;
								}, 0);
								let sum2 = cards2.reduce((sum, card) => {
									sum += get.value(card, loser);
									return sum;
								}, 0);
								if (get.attitude(winner, loser) > 0) {
									return Math.abs(sum1 - sum2);
								}
								return sum2 - sum1;
							};
							return list1.addArray([list2, "cancel2"]).maxBy(getV);
						})()
					)
					.forResult();
				if (result2?.control != "cancel2") {
					const control = result2.control,
						getC = current => {
							return current.getCards("h", card => {
								if (list1.includes(control)) {
									return get.color(card) == control;
								}
								return get.type2(card) == control;
							});
						};
					await winner.swapHandcards(loser, getC(winner), getC(loser));
				}
			}
		},
		ai: {
			order: 9,
			result: {
				player: -1,
				target(player, target) {
					return target.getHp() - 1;
				},
			},
		},
	},
	sxrmcongfeng: {
		audio: 2,
		mark: true,
		zhuanhuanji: true,
		marktext: "☯",
		intro: {
			content(storage, player, skill) {
				const bool = player.getStorage(skill, false);
				return `转换技，你使用牌或成为牌的目标后，你可以${bool ? "弃置使用者两张牌" : "与使用者各摸一张牌"}`;
			},
		},
		trigger: {
			player: "useCardToPlayered",
			target: "useCardToTargeted",
		},
		filter(event, player) {
			if (!event.player?.isIn()) {
				return false;
			}
			const bool = player.getStorage("sxrmcongfeng", false);
			return !bool || event.player.countDiscardableCards(player, "he");
		},
		logTarget: "player",
		check(event, player) {
			const bool = player.getStorage("sxrmcongfeng", false),
				getV = (current, name) => get.effect(current, { name: name }, player, player);
			if (bool) {
				return getV(event.player, "guohe_copy2") > 0;
			}
			return getV(event.player, "draw") + getV(player, "draw") > 0;
		},
		async content(event, trigger, player) {
			const bool = player.getStorage(event.name, false);
			player.changeZhuanhuanji(event.name);
			if (bool) {
				const num = Math.min(2, trigger.player.countDiscardableCards(player, "he"));
				if (num > 0) {
					await player.discardPlayerCard(trigger.player, "he", num, true);
				}
			} else {
				await game.asyncDraw([player, trigger.player]);
			}
		},
	},
};

export const translate = {
	sxrm_luxun: "慢陆逊",
	sxrm_luxun_prefix: "慢",
	sxrmchanyu: "谄谀",
	sxrmchanyu_info: "出牌阶段限一次，你可以令一名其他角色摸其体力值张牌并与其用各自点数最小的牌拼点，然后双方展示手牌：赢的角色可以交换双方一种颜色或类别的所有手牌。",
	sxrmchanyu_tag: "invisible",
	sxrmcongfeng: "从风",
	sxrmcongfeng_info: "转换技，你使用牌指定或成为牌的目标后，你可以阳：与使用者各摸一张牌；阴：弃置使用者两张牌。",
	"#sxrmchanyu1": "若无君侯镇此，吴人何以安此隅？",
	"#sxrmchanyu2": "我辈欲眠卧榻，皆仰君侯鼻息。",
	"#sxrmcongfeng1": "议本豪族，又赘孙氏，何谓之无能之辈？",
	"#sxrmcongfeng2": "议得重任，此来陆口，实江东再无人矣！",
	"#sxrm_luxun:die": "君侯逢战则胜，非吾等鼠辈能敌……",
};

export const dynamicTranslate = {
	sxrmcongfeng(player, skill) {
		const bool = player.getStorage(skill, false);
		let yang = "与使用者各摸一张牌",
			yin = "弃置使用者两张牌";
		if (bool) {
			yin = `<span class='bluetext'>${yin}</span>`;
		} else {
			yang = `<span class='firetext'>${yang}</span>`;
		}
		let start = "转换技，你使用牌指定或成为牌的目标后，你可以",
			end = "。";
		return `${start}阳：${yang}；阴：${yin}${end}`;
	},
};

export const characterTitle = {
	sxrm_luxun: "孺子为将",
};

export const rank = "bm";

export const rarity = "rare";
