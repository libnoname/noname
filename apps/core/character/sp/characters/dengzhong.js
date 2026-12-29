import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	dengzhong: {
		sex: "male",
		group: "wei",
		hp: 4,
		skills: ["dzkanpo", "dzgengzhan"],
	},
};

export const skill = {
	//邓忠
	dzkanpo: {
		audio: 2,
		trigger: { source: "damageSource" },
		filter(event, player) {
			return event.getParent()?.type == "card" && event.card?.name == "sha" && event.player?.hasCards("he");
		},
		logTarget: "player",
		async content(event, trigger, player) {
			const suit = get.suit(trigger.card),
				target = event.targets[0];
			game.log(player, "观看了", target, "的手牌");
			if (target.hasCards("h", card => card.suit == suit)) {
				await player
					.gainPlayerCard({
						target,
						position: "h",
						visible: true,
						forced: true,
						filterButton(button) {
							const { target, suit } = get.event();
							return get.suit(button.link, target) == suit;
						},
					})
					.set("suit", suit)
					.set("target", target)
					.forResult();
			} else {
				await player.viewHandcards(target);
			}
		},
		group: "dzkanpo_sha",
		subSkill: {
			sha: {
				audio: "dzkanpo",
				enable: "chooseToUse",
				usable: 1,
				viewAs: { name: "sha" },
				viewAsFilter(player) {
					return player.countCards("hs") > 0;
				},
				filterCard: true,
				position: "hs",
				prompt: "将一张手牌当做【杀】使用",
				check(card) {
					return 6 - get.value(card);
				},
				ai: {
					respondSha: true,
					skillTagFilter(player) {
						if (player.getStat("skill").dzkanpo_sha) {
							return false;
						}
						if (!player.countCards("hs")) {
							return false;
						}
					},
				},
			},
		},
	},
	dzgengzhan: {
		audio: 2,
		trigger: { global: ["phaseJieshuBegin", "loseAfter", "loseAsyncAfter"] },
		filter(event, player) {
			if (event.name == "phaseJieshu") {
				return player != event.player && !event.player.hasHistory("useCard", evt => evt.card.name == "sha");
			}
			if (player.hasSkill("dzgengzhan_used", null, null, false)) {
				return false;
			}
			if (event.type != "discard" || event.getlx === false || player == _status.currentPhase || !event.isPhaseUsing()) {
				return false;
			}
			return event.cards?.some(card => get.position(card, true) == "d" && get.name(card, event.hs?.includes(card) ? event.player : false) == "sha");
		},
		async cost(event, trigger, player) {
			if (trigger.name == "phaseJieshu") {
				event.result = {
					bool: true,
				};
			} else {
				event.result = await player
					.chooseBool({
						prompt: `更战：随机获得其中一张【杀】`,
						ai: () => true,
					})
					.forResult();
			}
		},
		async content(event, trigger, player) {
			if (trigger.name == "phaseJieshu") {
				player.addTempSkill(event.name + "_effect", { player: "phaseUseAfter" });
				player.addMark(event.name + "_effect", 1, false);
				await game.delayx();
			} else {
				player.addTempSkill(event.name + "_used");
				const cards = trigger.cards.filter(card => get.position(card, true) == "d" && get.name(card, trigger.hs?.includes(card) ? trigger.player : false) == "sha").randomGets(1);
				if (cards.length) {
					await player.gain({ cards, animate: "gain2" });
				}
			}
		},
		subSkill: {
			used: { charlotte: true },
			effect: {
				onremove: true,
				charlotte: true,
				mod: {
					cardUsable(card, player, num) {
						if (card.name == "sha") {
							return num + player.countMark("dzgengzhan_effect");
						}
					},
				},
				intro: { content: "使用杀的次数上限+#" },
			},
		},
	},
};

export const translate = {
	dengzhong: "邓忠",
	dzkanpo: "勘破",
	dzkanpo_info: "①当你使用【杀】对目标造成伤害后，你可以观看目标角色的手牌，然后获得其中一张与此【杀】花色相同的牌。②每回合限一次，你可以将一张手牌当做【杀】使用。",
	dzgengzhan: "更战",
	dzgengzhan_info: "①其他角色的出牌阶段限一次，当有【杀】因弃置而进入弃牌堆后，你可以随机获得一张【杀】。②其他角色的结束阶段，若其本回合内未使用过【杀】，则你下个出牌阶段使用【杀】的次数上限+1。",
	"#dzkanpo1": "兵锋相交，便可知其玄机。",
	"#dzkanpo2": "先发一军，以探敌营虚实。",
	"#dzgengzhan1": "将无常败，军可常胜。",
	"#dzgengzhan2": "前进可活，后退即死。",
	"#dengzhong:die": "杀身报国，死得其所……",
};

export const characterTitle = {
	dengzhong: "惠唐亭侯",
};

export const characterIntro = {
	dengzhong: "邓忠（不详－264年），三国时期曹魏名将邓艾之子。景元五年（264年），钟会谋反事败，士兵哗变，钟会被杀，邓艾部将想追还邓艾父子，但卫瓘却派田续追邓艾，于绵竹西相遇，将邓艾和邓忠等人杀死。直至泰始九年（273年）才恢复名节。",
};

export const rank = "b";

export const rarity = "rare";
