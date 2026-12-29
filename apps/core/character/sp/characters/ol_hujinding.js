import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	ol_hujinding: {
		sex: "female",
		group: "shu",
		hp: 3,
		skills: ["olqingyuan", "olchongshen"],
	},
};

export const skill = {
	//胡金定
	olqingyuan: {
		audio: 2,
		trigger: {
			global: ["phaseBefore", "gainAfter", "loseAsyncAfter"],
			player: ["enterGame", "damageEnd"],
		},
		filter(event, player) {
			const storage = player.getStorage("olqingyuan");
			if (event.name == "gain" || event.name == "loseAsync") {
				if (player.hasSkill("olqingyuan_used")) {
					return false;
				}
				return storage.some(target => event.getg(target).length) && storage.some(target => target.hasCard(card => lib.filter.canBeGained(card, target, player), "h"));
			}
			if (!game.hasPlayer(target => !storage.includes(target) && target != player)) {
				return false;
			}
			if (event.name == "damage" && player.getAllHistory("damage").indexOf(event) != 0) {
				return false;
			}
			return event.name != "phase" || game.phaseNumber == 0;
		},
		forced: true,
		async content(event, trigger, player) {
			if (trigger.name == "gain" || trigger.name == "loseAsync") {
				const target = player
					.getStorage("olqingyuan")
					.filter(target => target.hasCard(card => lib.filter.canBeGained(card, target, player), "h"))
					.randomGet();
				player.line(target);
				player.addTempSkill("olqingyuan_used");
				player.gain(
					target
						.getCards("h", card => {
							return lib.filter.canBeGained(card, target, player);
						})
						.randomGet(),
					target,
					"giveAuto"
				);
			} else {
				const filterTarget = (card, player, target) => {
						return target != player && !player.getStorage("olqingyuan").includes(target);
					},
					targetsx = game.filterPlayer(current => filterTarget(null, player, current));
				let result;
				if (targetsx.length == 1) {
					result = { bool: true, targets: targetsx };
				} else {
					result = await player
						.chooseTarget(filterTarget, true)
						.set("prompt2", "每回合限一次，当你以此法选择的角色获得牌后，你随机获得其中一名角色的一张手牌")
						.set("prompt", "请选择【轻缘】的目标")
						.set("ai", target => {
							const player = get.event().player;
							return get.effect(target, new lib.element.VCard({ name: "shunshou_copy2" }), player, player);
						})
						.forResult();
				}
				if (result.bool) {
					const target = result.targets[0];
					player.line(target);
					game.log(player, "选择了", target);
					player.markAuto("olqingyuan", [target]);
				}
			}
		},
		subSkill: { used: { charlotte: true } },
		intro: { content: "已选择$为目标" },
		ai: {
			expose: 0.3,
		},
	},
	olchongshen: {
		audio: 2,
		locked: false,
		enable: "chooseToUse",
		filterCard(card) {
			return get.itemtype(card) == "card" && card.hasGaintag("olchongshen") && get.color(card) == "red";
		},
		position: "h",
		viewAs: { name: "shan" },
		viewAsFilter(player) {
			if (!player.countCards("h", card => card.hasGaintag("olchongshen") && get.color(card) == "red")) {
				return false;
			}
		},
		prompt: "将本轮得到的红色牌当作【闪】使用",
		check(card) {
			return 7 - get.value(card);
		},
		ai: {
			order: 2,
			respondShan: true,
			skillTagFilter(player, tag, arg) {
				if (arg == "respond" || !player.countCards("h", card => _status.connectMode || (card.hasGaintag("olchongshen") && get.color(card) == "red"))) {
					return false;
				}
			},
			effect: {
				target(card, player, target, current) {
					if (get.tag(card, "respondShan") && current < 0) {
						return 0.6;
					}
				},
			},
		},
		group: "olchongshen_mark",
		mod: {
			aiValue(player, card, num) {
				if (get.name(card) != "shan" && get.itemtype(card) == "card" && (!card.hasGaintag("olchongshen") || get.color(card) != "red")) {
					return;
				}
				let cards = player.getCards("hs", card => get.name(card) == "shan" || card.hasGaintag("olchongshen"));
				cards.sort((a, b) => (get.name(b) == "shan" ? 1 : 2) - (get.name(a) == "shan" ? 1 : 2));
				const geti = () => {
					if (cards.includes(card)) {
						return cards.indexOf(card);
					}
					return cards.length;
				};
				if (get.name(card) == "shan") {
					return Math.min(num, [6, 4, 3][Math.min(geti(), 2)]) * 0.6;
				}
				return Math.max(num, [6.5, 4, 3][Math.min(geti(), 2)]);
			},
			aiUseful() {
				return lib.skill.olchongshen.mod.aiValue.apply(this, arguments);
			},
			// ignoredHandcard(card,player){
			// 	if(card.hasGaintag('olchongshen')) return true;
			// },
			// cardDiscardable(card,player,name){
			// 	if(name=='phaseDiscard'&&card.hasGaintag('olchongshen')) return false;
			// },
		},
		init(player) {
			if (game.phaseNumber > 0) {
				const hs = player.getCards("h"),
					history = player.getAllHistory();
				let cards = [];
				for (let i = history.length - 1; i >= 0; i--) {
					for (const evt of history[i].gain) {
						cards.addArray(evt.cards);
					}
					if (history[i].isRound) {
						break;
					}
				}
				cards = cards.filter(i => hs.includes(i));
				if (cards.length) {
					player.addGaintag(cards, "olchongshen");
				}
			}
		},
		onremove(player) {
			player.removeGaintag("olchongshen");
		},
		subSkill: {
			mark: {
				charlotte: true,
				trigger: { player: "gainBegin", global: "roundStart" },
				filter(event, player) {
					return event.name == "gain" || game.roundNumber > 1;
				},
				forced: true,
				popup: false,
				async content(event, trigger, player) {
					if (trigger.name === "gain") {
						trigger.gaintag.add("olchongshen");
					} else {
						player.removeGaintag("olchongshen");
					}
				},
			},
		},
	},
};

export const translate = {
	ol_hujinding: "OL胡金定",
	ol_hujinding_prefix: "OL",
	olqingyuan: "轻缘",
	olqingyuan_info: "锁定技。①游戏开始时，或当你于本局游戏首次受到伤害后，你选择一名未以此法选择过的其他角色。②每回合限一次，你发动〖轻缘①〗选择过的角色得到牌后，你随机获得其中一名角色的随机一张手牌。",
	olchongshen: "重身",
	olchongshen_info: "你可以将本轮得到的红色手牌当作【闪】使用。",
	"#olqingyuan1": "男儿重义气，自古轻别离。",
	"#olqingyuan2": "缘轻义重，倚东篱而叹长生。",
	"#olchongshen1": "妾死则矣，腹中稚婴何辜？",
	"#olchongshen2": "身怀六甲，君忘好生之德乎？",
	"#ol_hujinding:die": "君无愧于天下，可有悔于妻儿？",
};

export const characterTitle = {
	ol_hujinding: "怀子求怜",
};

export const rank = "bp";

export const rarity = "epic";
