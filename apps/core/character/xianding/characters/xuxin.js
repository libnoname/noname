import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	xuxin: {
		sex: "female",
		group: "wu",
		hp: 3,
		skills: ["dcyuxian", "dcminshan"],
	},
};

export const skill = {
	//徐馨
	dcyuxian: {
		audio: 2,
		trigger: {
			global: "roundStart",
		},
		filter(event, player) {
			return player.countCards("h");
		},
		async cost(event, trigger, player) {
			player.setStorage(event.skill, [], true);
			event.result = await player.chooseCard(get.prompt(event.skill), "依次选择至多四张手牌展示并记录花色", [1, 4]).forResult();
		},
		async content(event, trigger, player) {
			const cards = event.cards;
			await player.showCards(cards, `${get.translation(player)}发动了【育贤】`);
			player.setStorage(
				event.name,
				cards.map(card => get.suit(card, player)),
				true
			);
			player.addTip(event.name, `育贤 ${player.getStorage(event.name).reduce((str, suit) => str + get.translation(suit), "")}`);
		},
		intro: { content: "已记录花色：$" },
		onremove(player, skill) {
			delete player.storage[skill];
			player.removeTip(skill);
		},
		global: "dcyuxian_ai",
		group: "dcyuxian_draw",
		subSkill: {
			ai: {
				mod: {
					aiOrder(player, card, num) {
						const targets = game.filterPlayer(current => {
							if (current === player || !current.hasSkill("dcyuxian")) {
								return false;
							}
							return get.attitude(player, current) >= 0 && current.getStorage("dcyuxian").length;
						});
						if (!targets.length) {
							return;
						}
						const index = player.getHistory("useCard").length;
						if (
							targets.some(target => {
								const list = target.getStorage("dcyuxian");
								return list?.[index] === get.suit(card, player);
							})
						) {
							return num + 10;
						}
					},
					aiValue(player, card, num) {
						return get.info("dcyuxian_ai").mod.aiOrder.apply(this, arguments);
					},
					aiUseful(player, card, num) {
						return get.info("dcyuxian_ai").mod.aiOrder.apply(this, arguments);
					},
				},
			},
			draw: {
				audio: "dcyuxian",
				trigger: { global: "useCard" },
				filter(event, player) {
					if (_status.currentPhase !== event.player || event.player === player) {
						return false;
					}
					const num = event.player.getHistory("useCard").indexOf(event);
					return player.getStorage("dcyuxian")[num] === get.suit(event.card, event.player);
				},
				logTarget: "player",
				check: (event, player) => get.attitude(player, event.player) > 0,
				prompt2: (event, player) => `与${get.translation(event.player)}各摸一张牌`,
				async content(event, trigger, player) {
					await game.asyncDraw([player, trigger.player]);
				},
			},
		},
	},
	dcminshan: {
		audio: 2,
		trigger: { player: "damageEnd" },
		filter(event, player) {
			return event.num > 0;
		},
		getIndex: event => event.num,
		async cost(event, trigger, player) {
			event.result = player
				.chooseTarget(get.prompt2(event.skill))
				.set("ai", target => {
					const player = get.player();
					return get.effect(target, { name: "draw" }, player, player);
				})
				.forResult();
		},
		async content(event, trigger, player) {
			const cards = [];
			if (player.getStorage("dcyuxian").length) {
				while (cards.length < 2) {
					const card = get.cardPile2(card => {
						if (cards.includes(card)) {
							return false;
						}
						const suit = get.suit(card);
						if (player.getStorage("dcyuxian").includes(suit)) {
							return true;
						}
						return false;
					});
					if (card) {
						cards.push(card);
					} else {
						break;
					}
				}
			}
			if (cards.length < 2) {
				cards.addArray(get.cards(2 - cards.length));
			}
			if (cards.length) {
				await event.targets[0].gain(cards, "draw");
			}
		},
		ai: {
			maixie: true,
			maixie_hp: true,
			effect: {
				target(card, player, target) {
					if (player.hasSkillTag("jueqing", false, target)) {
						return [1, -1];
					}
					if (get.tag(card, "damage")) {
						return [1, 0.55];
					}
				},
			},
		},
	},
};

export const translate = {
	xuxin: "徐馨",
	dcyuxian: "育贤",
	dcyuxian_info: "每轮开始时，你可以依次选择至多四张手牌展示并记录花色。其他角色于其回合内使用与你记录花色顺序相同的牌时，你可与其各摸一张牌。",
	dcminshan: "愍善",
	dcminshan_info: `当你受到1点伤害后，你可令一名角色从牌堆中获得两张牌（若${get.poptip("dcyuxian")}存在记录花色，则改为获得${get.poptip("dcyuxian")}记录花色的牌）。`,
	"#dcyuxian1": "建业风寒，登儿益常添衣。",
	"#dcyuxian2": "妾不为汝妻，尚不能为人母乎？",
	"#dcminshan1": "红颜易老，恻隐之心未褪。",
	"#dcminshan2": "心虽存微妒，见落叶而怆然。",
	"#xuxin:die": "无情总是帝王家。",
};

export const characterTitle = {
	xuxin: "望云思归",
};

export const characterIntro = {
	xuxin: "徐馨，吴郡富春人（浙江省杭州市人）。吴郡豪族徐琨之女，初为孙权妃，后为其第二任正妻。",
};

export const rank = "bp";

export const rarity = "epic";
