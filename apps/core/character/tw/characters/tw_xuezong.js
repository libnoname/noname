import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	tw_xuezong: {
		sex: "male",
		group: "wu",
		hp: 3,
		skills: ["funan", "twjiexun"],
		dieAudios: ["xuezong"],
	},
};

export const skill = {
	//薛综
	twjiexun: {
		intro: { content: "已发动#次" },
		audio: "jiexun",
		trigger: { player: "phaseJieshuBegin" },
		onremove: true,
		derivation: ["twfunanx", "twjiexunx"],
		async cost(event, trigger, player) {
			const suits = {};
			for (const current of game.filterPlayer()) {
				for (const card of current.iterableGetCards("ej")) {
					if (typeof suits[get.suit(card)] !== "number") {
						suits[get.suit(card)] = 0;
					}
					suits[get.suit(card)]++;
				}
			}
			const choices = lib.suit.slice();
			choices.push("cancel2");
			const suitDescription = lib.suit.map(suit => `${get.translation(suit)}：${get.cnNumber(suits[suit] || 0)}张`).join("；");
			const controlResult = await player
				.chooseControl({
					controls: choices,
					prompt: `${get.prompt(event.skill)}（已发动过${get.cnNumber(player.countMark("twjiexun"))}次）`,
					prompt2: `${get.skillInfoTranslation("twjiexun", player, false)}<br>${suitDescription}`,
					ai: (event, player) => {
						const map = {};
						for (const current of game.filterPlayer()) {
							for (const card of current.iterableGetCards("ej")) {
								if (typeof map[get.suit(card)] !== "number") {
									map[get.suit(card)] = 0;
								}
								map[get.suit(card)]++;
							}
						}
						for (const suit of Object.keys(map)) {
							map[suit] = Math.abs(map[suit]);
						}
						const hasFriend = game.hasPlayer(current => get.attitude(player, current) > 0 && player !== current);
						const sortedSuits = lib.suit.slice().sort((a, b) => (hasFriend ? 1 : -1) * ((map[b] || 0) - (map[a] || 0)));
						if ((hasFriend && map[sortedSuits[0]] > 0) || !hasFriend || player.hasMark("twjiexun")) {
							return sortedSuits[0];
						}
						return "cancel2";
					},
				})
				.forResult();
			if (controlResult.control === "cancel2") {
				event.result = { bool: false };
				return;
			}
			const suit = controlResult.control;
			const drawCount = game.countPlayer(current => current.countCards("ej", { suit }));
			const discardCount = player.countMark("twjiexun");
			let targetPrompt = `令一名其他角色摸${get.cnNumber(drawCount)}张牌`;
			if (discardCount) {
				targetPrompt += `，然后弃置${get.cnNumber(discardCount)}张牌`;
			}
			const effect = drawCount >= discardCount && drawCount > 0 ? 1 : -1;
			const targetResult = await player
				.chooseTarget({
					prompt: "请选择【诫训】的目标",
					prompt2: targetPrompt,
					filterTarget: lib.filter.notMe,
					ai: target => {
						const attitude = get.attitude(player, target);
						return effect * get.sgn(attitude) + attitude / 114514;
					},
				})
				.forResult();
			event.result = {
				bool: targetResult.bool,
				targets: targetResult.targets,
				cost_data: { suit, drawCount, discardCount },
			};
		},
		async content(event, trigger, player) {
			const target = event.targets[0];
			const { suit, drawCount, discardCount } = event.cost_data;
			if (player.hasMark("twjiexun") || drawCount) {
				player.addExpose(0.2);
			}
			player.popup(suit);
			game.log(player, "选择了", `#y${get.translation(suit)}`);
			player.addMark("twjiexun", 1, false);
			if (drawCount) {
				await target.draw(drawCount);
			}
			if (!discardCount) {
				return;
			}
			const discardResult = await target
				.chooseToDiscard({
					selectCard: discardCount,
					forced: true,
					position: "he",
				})
				.forResult();
			if (!(discardResult?.cards?.length > 0 && discardResult.autochoose && discardResult.cards.length === discardResult.rawcards?.length) || player.hasSkill("funan_jiexun")) {
				return;
			}
			const optionResult = await player
				.chooseControl({
					choiceList: [`摸${get.cnNumber(discardCount)}张牌，将【诫训】的发动次数归零`, "修改【复难】和【诫训】"],
					ai: event => event.choice,
					prompt: "诫训：选择一项",
					choice: discardCount >= 4 ? 0 : discardCount <= 1 ? 1 : [0, 1].randomGet(),
				})
				.forResult();
			if (optionResult.index === 0) {
				const drawEvent = player.draw(discardCount);
				player.removeMark("twjiexun", player.countMark("twjiexun"), false);
				game.log(player, "归零了", "#g【诫训】", "的发动次数");
				await drawEvent;
			} else {
				game.log(player, "修改了", "#g【复难】", "和", "#g【诫训】");
				player.addSkill("funan_jiexun");
			}
		},
	},
};

export const translate = {
	tw_xuezong: "TW薛综",
	tw_xuezong_prefix: "TW",
	twjiexun: "诫训",
	twjiexun_info: `结束阶段，你可以选择一个花色并令一名其他角色摸等同于场上此花色牌数张牌，然后其弃置X张牌。若其以此法弃置了所有牌，你选择一项：1.摸X张牌，然后将X归零；2.修改${get.poptip("funan")}和此技能（X为此前此技能的发动次数）。`,
};

export const dynamicTranslate = {
	twjiexun(player) {
		return lib.translate[player.hasSkill("funan_jiexun") ? "twjiexunx_info" : "twjiexun_info"];
	},
};

export const characterTitle = {
	tw_xuezong: "笔生万物",
};

export const rank = "bp";

export const rarity = "rare";
