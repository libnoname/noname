import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	xizheng: {
		sex: "male",
		group: "shu",
		hp: 3,
		skills: ["dcdanyi", "dcwencan"],
	},
};

export const skill = {
	//郤正
	dcdanyi: {
		audio: 2,
		trigger: { player: "useCardToPlayered" },
		filter(event, player) {
			if (!event.isFirstTarget) {
				return false;
			}
			if (!event.targets || !event.targets.length) {
				return false;
			}
			const evt = lib.skill.dcjianying.getLastUsed(player, event.getParent());
			if (!evt || !evt.targets || !evt.targets.length) {
				return false;
			}
			return event.targets.some(target => evt.targets.includes(target));
		},
		frequent: true,
		locked: false,
		async content(event, trigger, player) {
			const evt = lib.skill.dcjianying.getLastUsed(player, trigger.getParent());
			player.draw(trigger.targets.filter(target => evt.targets.includes(target)).length);
		},
		mod: {
			aiOrder(player, card, num) {
				const evt = player.getLastUsed();
				if (
					evt &&
					evt.targets &&
					evt.targets.length &&
					game.hasPlayer(current => {
						return evt.targets.includes(current) && player.canUse(card, current) && get.effect(current, card, player, player) > 0;
					})
				) {
					return num + 10;
				}
			},
		},
		ai: {
			effect: {
				player_use(card, player, target) {
					const evt = player.getLastUsed();
					if (evt && evt.targets.includes(target)) {
						return [1, 1];
					}
				},
			},
		},
	},
	dcwencan: {
		audio: 2,
		enable: "phaseUse",
		usable: 1,
		filterTarget(card, player, target) {
			if (ui.selected.targets.length && ui.selected.targets[0].hp === target.hp) {
				return false;
			}
			return target !== player;
		},
		selectTarget: [1, 2],
		complexTarget: true,
		multiline: true,
		async content(event, trigger, player) {
			const target = event.target;
			const nofear = player.countCards("hs", card => get.tag(card, "damage") && player.canUse(card, target, false) && get.effect(target, card, player, target) <= 0) < target.hp;
			const result = await target
				.chooseToDiscard({
					prompt: `${get.translation(player)}对你发动了【文灿】`,
					prompt2: "是否弃置两张花色不同的牌？或者点击“取消”，令其本回合对你使用牌无距离和次数限制",
					position: "he",
					selectCard: 2,
					filterCard: (card, player) => {
						if (!ui.selected.cards.length) {
							return true;
						}
						const suit = get.suit(card, player);
						for (const selectedCard of ui.selected.cards) {
							if (get.suit(selectedCard, player) === suit) {
								return false;
							}
						}
						return true;
					},
					complexCard: true,
					ai: card => (nofear ? 0 : 5 - get.value(card)),
				})
				.forResult();
			if (!result.bool) {
				player.addTempSkill("dcwencan_paoxiao");
				player.markAuto("dcwencan_paoxiao", [target]);
			}
		},
		subSkill: {
			paoxiao: {
				charlotte: true,
				onremove: true,
				marktext: "灿",
				intro: { content: "对$使用牌无距离和次数限制" },
				forced: true,
				trigger: { player: "useCard1" },
				filter(event, player) {
					if (!event.targets?.some(target => player.getStorage("dcwencan_paoxiao").includes(target))) {
						return false;
					}
					return event.card.name === "sha";
				},
				async content(event, trigger, player) {
					trigger.addCount = false;
					const stat = player.getStat().card;
					const name = trigger.card.name;
					if (typeof stat[name] === "number") {
						stat[name]--;
					}
				},
				mod: {
					cardUsableTarget(card, player, target) {
						if (player.getStorage("dcwencan_paoxiao").includes(target)) {
							return true;
						}
					},
					targetInRange(card, player, target) {
						if (player.getStorage("dcwencan_paoxiao").includes(target)) {
							return true;
						}
					},
				},
			},
		},
		ai: {
			order: 9,
			result: { target: -1 },
		},
	},
};

export const translate = {
	xizheng: "郤正",
	dcdanyi: "耽意",
	dcdanyi_info: "当你使用牌指定第一个目标后，你可以摸X张牌（X为此牌目标数与你使用的上一张牌相同的目标数）。",
	dcwencan: "文灿",
	dcwencan_info: "出牌阶段限一次。你可以选择至多两名体力值不同的其他角色，这些角色依次选择一项：1.弃置两张花色不同的牌；2.本回合你对其使用牌无距离和次数限制。",
	"#dcdanyi1": "满城锦绣，何及笔下春秋？",
	"#dcdanyi2": "一心向学，不闻窗外风雨。",
	"#dcwencan1": "宴友以文，书声喧哗，众宾欢也。",
	"#dcwencan2": "众星灿于九天，犹雅文耀于万世。",
	"#xizheng:die": "此生有涯，奈何学海无涯……",
};

export const characterTitle = {
	xizheng: "君子有取",
};

export const characterIntro = {
	xizheng: "郤正（？－278年），本名郤纂，字令先，司州河南郡偃师县（今河南省偃师市）人，三国蜀汉至西晋时期学者、官员。少好学，广读古籍。弱冠即善写文章，为蜀汉朝廷征为秘书吏，官至秘书令。公元263年（景耀六年），曹魏攻伐蜀汉，后主刘禅投降，郤正为之撰写投降书。后随刘禅前往洛阳，受封关内侯，又得到晋武帝司马炎赏识，任巴西郡太守，公元278年（咸宁四年）去世。郤正为人不重名利，曾作《释讥》，表明自己淡泊之心境；又醉心于文学，共作诗歌、论著、辞赋等近百篇，但多散佚于后世。",
};

export const rank = "bp";

export const rarity = "rare";
