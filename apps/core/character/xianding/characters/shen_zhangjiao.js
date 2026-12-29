import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	shen_zhangjiao: {
		sex: "male",
		group: "shen",
		hp: 4,
		skills: ["dcyizhao", "sijun", "sanshou", "tianjie"],
		groupInGuozhan: "qun",
	},
};

export const skill = {
	//神张角
	dcyizhao: {
		audio: "yizhao",
		inherit: "yizhao",
		trigger: {
			player: ["useCard", "respond", "loseEnd"],
			global: "loseAsyncEnd",
		},
		filter(event, player) {
			if (["useCard", "respond"].includes(event.name)) {
				const number = get.number(event.card);
				return typeof number === "number" && number > 0;
			}
			if (event.type !== "discard") {
				return false;
			}
			return event.getl?.(player)?.cards2?.some(card => typeof get.number(card) === "number" && get.number(card) > 0);
		},
		async content(event, trigger, player) {
			event.num = player.countMark("yizhao");
			if (["useCard", "respond"].includes(trigger.name)) {
				player.addMark("yizhao", get.number(trigger.card));
			} else {
				const cards = trigger.getl(player).cards2;
				player.addMark(
					"yizhao",
					cards.reduce((sum, card) => sum + (typeof get.number(card) === "number" ? get.number(card) : 0), 0)
				);
			}
			const num = Math.floor(event.num / 10) % 10;
			const num2 = Math.floor(player.countMark("yizhao") / 10) % 10;
			if (num !== num2) {
				const card = get.cardPile2(card => {
					return get.number(card, false) === num2;
				});
				if (card) {
					await player.gain(card, "gain2");
				}
			}
		},
	},
	yizhao: {
		audio: 2,
		trigger: {
			player: ["useCard", "respond"],
		},
		forced: true,
		filter(event, player) {
			const number = get.number(event.card);
			return typeof number === "number" && number > 0;
		},
		marktext: "黄",
		intro: {
			name: "黄(异兆/肆军)",
			name2: "黄",
			content: "mark",
			markcount(storage, player) {
				return (storage || 0).toString().slice(-2);
			},
		},
		async content(event, trigger, player) {
			event.num = player.countMark("yizhao");
			player.addMark("yizhao", get.number(trigger.card));
			const num = Math.floor(event.num / 10) % 10;
			const num2 = Math.floor(player.countMark("yizhao") / 10) % 10;
			if (num !== num2) {
				const card = get.cardPile2(card => {
					return get.number(card, false) === num2;
				});
				if (card) {
					await player.gain(card, "gain2");
				}
			}
		},
		mod: {
			aiOrder(player, card, num) {
				if (Math.floor((get.number(card) + (player.countMark("yizhao") % 10)) / 10) === 1) {
					return num + 10;
				}
			},
		},
		ai: {
			threaten: 1.5,
			effect: {
				target_use(card, player, target, current) {
					if (get.type(card) === "equip" && !get.cardtag(card, "gifts")) {
						return [1, 0.1];
					}
				},
			},
		},
	},
	sijun: {
		audio: 2,
		trigger: { player: "phaseZhunbeiBegin" },
		filter(event, player) {
			return player.countMark("yizhao") > ui.cardPile.childNodes.length;
		},
		check(event, player) {
			return ui.cardPile.childNodes.length;
		},
		async content(event, trigger, player) {
			player.removeMark("yizhao", player.countMark("yizhao"));
			await game.washCard();
			const pile = Array.from(ui.cardPile.childNodes);
			if (pile.length < 3) {
				return;
			}
			const max = Math.pow(2, Math.min(100, pile.length));
			let bool = false;
			let index;
			for (let i = 0; i < max; i++) {
				let num = 0;
				index = i.toString(2);
				while (index.length < pile.length) {
					index = `0${index}`;
				}
				for (let k = 0; k < index.length; k++) {
					if (index[k] === "1") {
						num += get.number(pile[k]);
					}
					if (num > 36) {
						break;
					}
				}
				if (num === 36) {
					bool = true;
					break;
				}
			}
			if (bool) {
				const cards = [];
				for (let i = 0; i < index.length; i++) {
					if (index[i] === "1") {
						cards.push(pile[i]);
					}
				}
				await player.gain(cards, "gain2");
			}
		},
		ai: {
			combo: "yizhao",
		},
	},
	sanshou: {
		audio: 2,
		trigger: { player: "damageBegin4" },
		check(event, player) {
			return get.damageEffect(player, event.source, player, event.nature) <= 0;
		},
		async content(event, trigger, player) {
			const cards = game.cardsGotoOrdering(get.cards(3)).cards;
			event.cards = cards;
			await player.showCards(cards, `${get.translation(player)}发动了【三首】`);

			const types = [];
			types.addArray(game.getGlobalHistory("useCard").map(evt => get.type2(evt.card)));
			if (cards.filter(card => !types.includes(get.type2(card))).length) {
				trigger.cancel();
			}
			await game.delayx();
		},
		ai: {
			effect: {
				target(card, player, target) {
					if (card.name === "shandian" || card.name === "fulei") {
						return [0, 0.1];
					}
					if (!get.tag(card, "damage")) {
						return;
					}
					const types = [];
					let bool = 0;
					types.addArray(game.getGlobalHistory("useCard").map(evt => get.type2(evt.card)));
					if (!types.includes(get.type2(card))) {
						bool = 1;
					}
					if (types.length < 2) {
						return Math.min(1, 0.4 + (types.length + bool) * 0.2);
					}
				},
			},
		},
	},
	tianjie: {
		audio: 3,
		trigger: { global: "phaseEnd" },
		direct: true,
		filter(event, player) {
			return game.hasGlobalHistory("cardMove", evt => evt.washCard) && game.hasPlayer(current => current !== player);
		},
		skillAnimation: true,
		animationColor: "metal",
		async content(event, trigger, player) {
			const next = player.chooseTarget(get.prompt("tianjie"), "选择至多三名其他角色，依次对这些角色造成X点雷电伤害（X为其手牌中【闪】的数量，至少为1）", [1, 3], lib.filter.notMe);
			next.set("ai", target => {
				const player = get.player();
				return get.damageEffect(target, player, player, "thunder") * Math.sqrt(Math.max(1, target.countCards("h", "shan")));
			});

			const result = await next.forResult();
			if (result.bool && result.targets?.length) {
				const targets = result.targets;
				targets.sortBySeat();
				player.logSkill("tianjie", targets);

				const events = [];
				for (const target of targets) {
					const num = Math.max(1, target.countCards("h", "shan"));
					const next = target.damage(num, "thunder");
					events.push(next);
				}

				await Promise.all(events);
			}
		},
	},
};

export const translate = {
	shen_zhangjiao: "神张角",
	shen_zhangjiao_prefix: "神",
	dcyizhao: "异兆",
	dcyizhao_info: "锁定技，当你使用或打出牌或你的牌因弃置进入弃牌堆时，你获得等同于此牌点数枚“黄”标记。然后若“黄”的十位数发生变化，你获得牌堆中一张点数为你“黄”的十位数的牌。",
	yizhao: "异兆",
	yizhao_info: "锁定技，当你使用或打出牌时，你获得等同于此牌点数枚“黄”标记。然后若“黄”的十位数发生变化，你获得牌堆中一张点数为你“黄”的十位数的牌。",
	sijun: "肆军",
	sijun_info: "准备阶段，若“黄”数大于牌堆的牌数，你可以移去所有“黄”并洗牌，然后随机获得任意张点数之和为36的牌。",
	sanshou: "三首",
	sanshou_info: "当你受到伤害时，你可以亮出牌堆顶三张牌。若其中有本回合未被使用过的牌的类型，防止此伤害。",
	tianjie: "天劫",
	tianjie_info: "一名角色的回合结束时，若本回合牌堆洗过牌，你可以选择至多三名其他角色。你依次对每名目标角色造成X点雷电伤害（X为其手牌中【闪】的数量，至少为1）。",
	"#yizhao1": "苍天已死，此黄天当立之时。",
	"#yizhao2": "甲子尚水，显炎汉将亡之兆。",
	"#sijun1": "联九州黎庶，撼一家之王庭。",
	"#sijun2": "吾以此身为药，欲医天下之疾。",
	"#sanshou1": "三公既现，领大道而立黄天。",
	"#sanshou2": "天地三才，载厚德以驱魍魉。",
	"#tianjie1": "苍天既死，贫道当替天行道！",
	"#tianjie2": "朱紫庸，肉食鄙，吾当代天伐之！",
	"#tianjie3": "贫道张角，请大汉赴死！",
	"#shen_zhangjiao:die": "诸君唤我为贼，然我所窃何物？",
};

export const characterTitle = {
	shen_zhangjiao: "末世的起首",
};

export const rank = "a";

export const rarity = "legend";
