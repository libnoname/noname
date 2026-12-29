import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	lingtong: {
		sex: "male",
		group: "wu",
		hp: 4,
		skills: ["xuanfeng"],
	},
};

export const skill = {
	xuanfeng: {
		audio: 2,
		audioname: ["boss_lvbu3"],
		audioname2: {
			re_heqi: "fenwei_heqi",
		},
		trigger: {
			player: ["loseAfter", "phaseDiscardEnd"],
			global: ["equipAfter", "addJudgeAfter", "gainAfter", "loseAsyncAfter", "addToExpansionAfter"],
		},
		filter(event, player) {
			if (event.name == "phaseDiscard") {
				var cards = [];
				player.getHistory("lose", function (evt) {
					if (evt && evt.type == "discard" && evt.getParent("phaseDiscard") == event && evt.hs) {
						cards.addArray(evt.hs);
					}
				});
				return cards.length > 1;
			} else {
				var evt = event.getl(player);
				return evt && evt.es && evt.es.length > 0;
			}
		},
		async cost(event, trigger, player) {
			event.result = await player
				.chooseTarget({
					prompt: get.prompt2("xuanfeng"),
					filterTarget(event, player, target) {
						return player !== target && target.countDiscardableCards(player, "he") > 0;
					},
					ai(target) {
						const player = get.player();
						return -get.attitude(player, target);
					},
				})
				.forResult();
		},
		async content(event, trigger, player) {
			const target1 = event.targets[0];
			player.line(target1, "green");
			await player.discardPlayerCard({
				target: target1,
				position: "he",
				forced: true,
			});

			const result = await player
				.chooseTarget({
					prompt: "旋风：弃置一名其他角色的一张牌",
					filterTarget(event, player, target) {
						return player !== target && target.countDiscardableCards(player, "he") > 0;
					},
					ai(target) {
						const player = get.player();
						return -get.attitude(player, target);
					},
				})
				.forResult();
			if (!result.bool || !result.targets?.length) {
				return;
			}

			const target2 = result.targets[0];
			player.line(target2, "green");
			await player.discardPlayerCard({
				target: target2,
				position: "he",
				forced: true,
			});
		},
		ai: {
			effect: {
				target(card, player, target, current) {
					if (get.type(card) == "equip" && !get.cardtag(card, "gifts")) {
						return [1, 3];
					}
				},
			},
			reverseEquip: true,
			noe: true,
		},
	},
	jiangchi: {
		audio: 2,
		trigger: { player: "phaseDrawBegin2" },
		filter(event, player) {
			return !event.numFixed;
		},
		async cost(event, trigger, player) {
			const result = await player
				.chooseControl({
					controls: ["jiangchi_less", "jiangchi_more", "cancel2"],
					ai() {
						const player = get.player();
						if (player.countCards("h") > 3 && player.countCards("h", "sha") > 1) {
							return "jiangchi_less";
						}
						if (player.countCards("h", "sha") > 2) {
							return "jiangchi_less";
						}
						if (player.hp - player.countCards("h") > 1) {
							return "jiangchi_more";
						}
						return "cancel2";
					},
				})
				.forResult();

			event.result = {
				bool: result.control !== "cancel2",
				cost_data: {
					control: result.control,
				},
			};
		},
		async content(event, trigger, player) {
			const { control } = event.cost_data;
			if (control == "jiangchi_less") {
				trigger.num--;
				player.addTempSkill("jiangchi2", "phaseUseEnd");
			} else if (control == "jiangchi_more") {
				trigger.num++;
				player.addTempSkill("jiangchi3", "phaseUseEnd");
			}
		},
	},
	jiangchi2: {
		mod: {
			targetInRange(card, player, target, now) {
				if (card.name == "sha") {
					return true;
				}
			},
			cardUsable(card, player, num) {
				if (card.name == "sha") {
					return num + 1;
				}
			},
		},
	},
	jiangchi3: {
		mod: {
			cardEnabled2(card) {
				if (card.name == "sha") {
					return false;
				}
			},
		},
	},
	xinzhan: {
		audio: 2,
		enable: "phaseUse",
		filter(event, player) {
			return player.countCards("h") > player.maxHp;
		},
		usable: 1,
		async content(event, trigger, player) {
			const cards = get.cards(3);
			const result = await player
				.chooseCardButton({
					prompt: "选择获得的红桃牌",
					cards,
					filter(button) {
						return get.suit(button.link) === "heart";
					},
					select: [1, Infinity],
				})
				.forResult();
			if (result.bool) {
				await player.gain({
					cards: result.links,
					animate: "draw",
				});
				cards.removeArray(result.links);
			}
			for (const card of cards.slice(0).reverse()) {
				ui.cardPile.insertBefore(card, ui.cardPile.firstChild);
			}
		},
		ai: {
			order: 11,
			result: {
				player: 1,
			},
		},
	},
	huilei: {
		audio: 2,
		trigger: { player: "die" },
		forced: true,
		forceDie: true,
		filter(event) {
			return event.source && event.source.isIn();
		},
		logTarget: "source",
		skillAnimation: true,
		animationColor: "thunder",
		async content(event, trigger, player) {
			trigger.source.discard(trigger.source.getCards("he"));
		},
		ai: {
			threaten: 0.7,
		},
	},
};

export const translate = {
	lingtong: "凌统",
	xuanfeng: "旋风",
	jiangchi: "将驰",
	jiangchi_less: "少摸一张",
	jiangchi_more: "多摸一张",
	xinzhan: "心战",
	xinzhan_gain: "获得",
	xinzhan_place: "牌堆顶",
	huilei: "挥泪",
	xuanfeng_info: "当你失去装备区内的牌时，或于弃牌阶段弃置了两张或更多的手牌后，你可以依次弃置一至两名其他角色的共计两张牌。",
	jiangchi_info: "摸牌阶段摸牌时，你可以选择一项：1、额外摸一张牌，若如此做，你不能使用或打出【杀】直到回合结束。 2、少摸一张牌，若如此做，你使用【杀】无距离限制且可以多使用一张【杀】直到回合结束。",
	xinzhan_info: "出牌阶段限一次，若你的手牌数大于你的体力上限，你可以观看牌堆顶的三张牌，然后展示其中任意红桃牌并获得之。",
	huilei_info: "锁定技，当你死亡时，杀死你的角色弃置所有的牌。",
	"#jiangchi1": "谨遵父训，不可逞匹夫之勇。",
	"#jiangchi2": "吾定当身先士卒，振魏武雄风！",
	"#xuanfeng1": "伤敌于千里之外！",
	"#xuanfeng2": "索命于须臾之间！",
	"#lingtong:die": "大丈夫，不惧死亡……",
};

export const characterTitle = {
	lingtong: "豪情烈胆",
};

export const characterIntro = {
	lingtong: "字公绩，吴郡馀杭人，三国时期吴国名将。凌操之子，官至偏将军。",
};

export const rank = "c";

export const rarity = "junk";
