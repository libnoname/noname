import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	mb_huangzu: {
		sex: "male",
		group: "qun",
		hp: 4,
		skills: ["mbchizhang", "mbduanyang"],
	},
};

export const skill = {
	//手杀黄祖
	mbchizhang: {
		mod: {
			targetInRange(card, player, target) {
				if (get.is.damageCard(card)) {
					return true;
				}
			},
		},
		locked: false,
		audio: 2,
		trigger: { player: "useCardToPlayered" },
		filter(event, player) {
			return (
				event.isFirstTarget &&
				get.is.damageCard(event.card) &&
				player.countDiscardableCards(player, "h") &&
				player.hasHistory("lose", evt => {
					const evtx = evt.relatedEvent || evt.getParent();
					return evtx == event.getParent() && evt.hs?.length;
				})
			);
		},
		async cost(event, trigger, player) {
			event.result = await player
				.chooseToDiscard(get.prompt2(event.skill), [1, Infinity], "chooseonly")
				.set("ai", card => {
					const suits = ui.selected.cards?.map(card => get.suit(card, get.player())).unique();
					if (suits?.includes(get.suit(card, get.player()))) {
						return 0;
					}
					return 6 - get.value(card);
				})
				.forResult();
		},
		logTarget(event, player) {
			return game.filterPlayer(target => target != player);
		},
		async content(event, trigger, player) {
			const cards = event.cards,
				colors = cards.map(card => get.color(card)).unique(),
				targets = game.filterPlayer(target => target != player);
			await player.discard(cards);
			targets.forEach(target => target.addTempSkill(event.name + "_global"));
			trigger.card.storage ??= {};
			trigger.card.storage.mbchizhang = [targets, colors];
		},
		subSkill: {
			global: {
				charlotte: true,
				mod: {
					cardEnabled(card, player) {
						let evt = get.event();
						if (evt.name != "chooseToUse") {
							evt = evt.getParent("chooseToUse");
						}
						if (!evt?.respondTo || !evt.respondTo[1]?.storage?.mbchizhang) {
							return;
						}
						const color = get.color(card, player),
							colors = evt.respondTo[1].storage.mbchizhang[1],
							targets = evt.respondTo[1].storage.mbchizhang[0];
						if (color === "unsure" || !targets.includes(player)) {
							return;
						}
						if (colors.includes(color)) {
							return false;
						}
					},
					cardRespondable(card, player) {
						let evt = get.event();
						if (evt.name != "chooseToRespond") {
							evt = evt.getParent("chooseToRespond");
						}
						if (!evt?.respondTo || !evt.respondTo[1]?.storage?.mbchizhang) {
							return;
						}
						const color = get.color(card, player),
							colors = evt.respondTo[1].storage.mbchizhang[1],
							targets = evt.respondTo[1].storage.mbchizhang[0];
						if (color === "unsure" || !targets.includes(player)) {
							return;
						}
						if (colors.includes(color)) {
							return false;
						}
					},
				},
			},
		},
	},
	mbduanyang: {
		audio: 3,
		logAudio: index => (typeof index === "number" ? "mbduanyang" + index + ".mp3" : 2),
		trigger: {
			player: "loseAfter",
			global: ["loseAsyncAfter", "equipAfter", "addJudgeAfter", "gainAfter", "addToExpansionAfter"],
		},
		usable: 1,
		filter(event, player) {
			if (event.getParent().name == "useCard") {
				return false;
			}
			return event.getl?.(player)?.hs?.some(card => get.name(card, false) == "sha" && !get.owner(card));
		},
		async content(event, trigger, player) {
			const card = trigger
				.getl(player)
				.hs.filter(card => get.name(card, false) == "sha" && !get.owner(card))
				.randomGet();
			await player.addToExpansion(card, "gain2").set("gaintag", ["mbduanyang"]);
		},
		intro: {
			markcount: "expansion",
			content: "expansion",
		},
		group: ["mbduanyang_damage", "mbduanyang_use"],
		subSkill: {
			use: {
				audio: ["mbduanyang1.mp3", "mbduanyang2.mp3"],
				charlotte: true,
				trigger: {
					global: "phaseAnyEnd",
				},
				filter(event, player) {
					return player.getExpansions("mbduanyang").length;
				},
				forced: true,
				async content(event, trigger, player) {
					for (const card of player.getExpansions("mbduanyang")) {
						if (!player.hasUseTarget(card, true, false)) {
							continue;
						}
						player.$gain2(card);
						const sha = get.autoViewAs(card, [card]);
						//sha.storage ??= {};
						sha.storage.mbduanyang = true;
						await player.chooseUseTarget(sha, [card], true, false);
					}
					await player.loseToDiscardpile(player.getExpansions("mbduanyang"));
				},
			},
			damage: {
				popup: false,
				trigger: { source: "damageSource" },
				filter(event, player) {
					const target = event.player;
					return event.card?.storage?.mbduanyang && event.card?.name == "sha" && target.isIn() && target.countCards("hej", card => target.canRecast(card));
				},
				async cost(event, trigger, player) {
					const target = trigger.player;
					event.result = await player.choosePlayerCard(get.prompt2(event.skill, target), target, "hej", [1, 2], card => target.canRecast(card)).forResult();
				},
				logTarget: "player",
				async content(event, trigger, player) {
					const cards = event.cards,
						target = trigger.player;
					player.logSkill("mbduanyang", target, null, null, [3]);
					await target.recast(cards);
					await player.draw(4);
				},
			},
		},
	},
};

export const translate = {
	mb_huangzu: "势黄祖",
	mb_huangzu_prefix: "势",
	mbchizhang: "鸱张",
	mbchizhang_info: "你使用伤害牌无距离限制。当你使用手牌中除【闪电】外的伤害牌指定目标后，你可以弃置任意数量的手牌，其他角色不能使用或打出与你此法弃置牌颜色相同的牌响应此牌。",
	mbduanyang: "断鞅",
	mbduanyang_info: "每回合限一次，当你的手牌不因使用而进入弃牌堆时，你可以将其中随机一张【杀】置于武将牌上，并于本阶段结束时使用之；你以此法使用的【杀】造成伤害后，你可以重铸受伤角色区域内至多两张牌，然后摸四张牌。",
	"#mbchizhang1": "孙权屡屡犯我，必将其生擒泄愤!",
	"#mbchizhang2": "竖子，安敢口出狂言！",
	"#mbduanyang1": "众士向前，退者立斩！",
	"#mbduanyang2": "大胆竖子，安敢乱我军心!",
	"#mbduanyang3": "诸将所为甚是得当，吾安可不赏？",
	"#mb_huangzu:die": "人骂汝父作锻锡公，奈何不杀？",
};

export const characterTitle = {
	mb_huangzu: "守殁枭寒",
};

export const rank = "bm";

export const rarity = "rare";
