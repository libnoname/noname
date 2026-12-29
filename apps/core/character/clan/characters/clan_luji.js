import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	clan_luji: {
		sex: "male",
		group: "wu",
		hp: 3,
		skills: ["clangailan", "clanfennu", "clanzelie"],
		clans: ["吴郡陆氏"],
	},
};

export const skill = {
	//族陆绩
	clangailan: {
		audio: 2,
		trigger: {
			global: "phaseBefore",
			player: "enterGame",
		},
		forced: true,
		filter(event, player) {
			return (event.name != "phase" || game.phaseNumber == 0) && !lib.inpile.includes("huntianyi");
		},
		async content(event, trigger, player) {
			const cards = [];
			for (const i of [1, 3, 10, 12]) {
				cards.push(game.createCard2("huntianyi", "diamond", i));
			}
			game.broadcastAll(function () {
				lib.inpile.add("huntianyi");
			});
			await game.cardsGotoPile(cards, () => {
				return ui.cardPile.childNodes[get.rand(0, ui.cardPile.childNodes.length - 1)];
			});
		},
		group: "clangailan_equip",
		subSkill: {
			equip: {
				audio: "clangailan",
				trigger: {
					player: "phaseBegin",
				},
				filter(event, player) {
					return lib.inpile.includes("huntianyi");
				},
				forced: true,
				async content(event, trigger, player) {
					const card = get.cardPile(card => card.name == "huntianyi");
					if (card && player.canEquip(card)) {
						player.$gain2(card);
						await game.delayx();
						await player.equip(card);
					}
				},
			},
		},
	},
	huntianyi_skill: {
		equipSkill: true,
		trigger: { player: "damageBegin2" },
		filter(event, player) {
			if (player.hasSkillTag("unequip2")) {
				return false;
			}
			if (
				event.source?.hasSkillTag("unequip", false, {
					name: event.card ? event.card.name : null,
					target: player,
					card: event.card,
				})
			) {
				return false;
			}
			return player.getEquip("huntianyi");
		},
		forced: true,
		async content(event, trigger, player) {
			const card = player.getEquip("huntianyi");
			await player.lose(card, "visible", ui.ordering);
			trigger.cancel();
		},
		subSkill: {
			lose: {
				audio: "huntianyi_skill",
				forced: true,
				charlotte: true,
				equipSkill: true,
				trigger: {
					player: "loseAfter",
					global: ["equipAfter", "addJudgeAfter", "gainAfter", "loseAsyncAfter", "addToExpansionAfter"],
				},
				filter: (event, player, name, card) => {
					if (!card || card.name != "huntianyi") {
						return false;
					}
					return !player.hasSkillTag("unequip2");
				},
				getIndex(event, player) {
					const evt = event.getl(player);
					const lostCards = [];
					evt.es.forEach(card => {
						const VEquip = evt.vcard_map.get(card);
						if (VEquip?.name === "huntianyi") {
							lostCards.add(VEquip);
						}
					});
					return lostCards;
				},
				async content(event, trigger, player) {
					const num = get.number(event.indexedData, false),
						cards = [];
					while (cards.length < 2) {
						const cardx = get.cardPile2(card => {
							return get.number(card, false) == num && !cards.includes(card) && get.type2(card, false) == "trick";
						});
						if (cardx) {
							cards.push(cardx);
						} else {
							break;
						}
					}
					if (cards.length) {
						await player.gain(cards, "gain2");
					}
				},
			},
		},
	},
	clanfennu: {
		audio: 2,
		trigger: {
			player: "phaseUseBegin",
		},
		filter(event, player) {
			return game.hasPlayer(current => current.countCards("he"));
		},
		async cost(event, trigger, player) {
			event.result = await player
				.chooseTarget(get.prompt2(event.skill), [1, player.hp])
				.set("filterTarget", (card, player, target) => {
					return target.countCards("he");
				})
				.set("ai", target => {
					const player = get.player();
					if (target.hasSkill("clanzelie") && target.countCards("e") == 1 && !target.countCards("j")) {
						return get.attitude(player, target);
					}
					return get.effect(target, { name: "guohe_copy2" }, player, player);
				})
				.forResult();
		},
		async content(event, trigger, player) {
			const targets = event.targets.filter(target => target.countDiscardableCards(target, "he")).sortBySeat(player);
			if (!targets?.length) {
				return;
			}
			if (!event.isMine() && !event.isOnline()) {
				await game.delayx();
			}
			const cards = [],
				names = ["discard", "chooseToDiscard", event.name];
			for (const target of targets) {
				if (target.hasDiscardableCards(target, "he")) {
					const next = target.chooseToDiscard({
						prompt: "奋驽：弃置一张牌",
						position: "he",
						forced: true,
					});
					await next;
					target.checkHistory("lose", evt => {
						if (!evt.cards2?.length) {
							return false;
						}
						for (let i in names) {
							const evtx = evt.getParent(Number(i) + 1);
							if (evtx.name !== names[i]) {
								return false;
							} else if (names[i] === "chooseToDiscard" && evtx !== next) {
								return false;
							}
						}
						cards.addArray(evt.cards2);
					});
				}
			}
			if (cards.someInD("d")) {
				const next = player.addToExpansion(cards.filterInD("d"), "gain2");
				next.gaintag.add("clanfennu");
				await next;
			}
		},
		marktext: "逸",
		intro: {
			name: "逸",
			mark(dialog, storage, player) {
				const list = player.getExpansions("clanfennu");
				if (!list.length) {
					return "没有记录";
				}
				const num1 = list.reduce((sum, card) => sum + get.number(card, false), 0);
				dialog.addText(`“逸”牌总点数：${num1}`);
				dialog.addSmall(list);
				const num2 = player.countMark("clanfennu_record");
				dialog.addText(`已记录点数：${num2}`);
			},
			markcount(storage, player) {
				const num = player.countMark("clanfennu_record");
				return num || null;
			},
		},
		onremove(player, skill) {
			const cards = player.getExpansions(skill);
			if (cards.length) {
				player.loseToDiscardpile(cards);
			}
			player.clearMark(`${skill}_record`, false);
		},
		group: ["clanfennu_record", "clanfennu_gain"],
		subSkill: {
			record: {
				trigger: {
					player: "useCardToPlayer",
				},
				filter(event, player) {
					if (!player.getExpansions("clanfennu").length || !event.isFirstTarget) {
						return false;
					}
					const num = get.number(event.card, false);
					return num && typeof num == "number";
				},
				direct: true,
				async content(event, trigger, player) {
					player.addMark(event.name, get.number(trigger.card), false);
					player.markSkill("clanfennu");
				},
			},
			gain: {
				audio: "clanfennu",
				trigger: {
					player: "phaseZhunbeiBegin",
				},
				filter(event, player) {
					if (!player.getExpansions("clanfennu").length || !player.countMark("clanfennu_record")) {
						return false;
					}
					const num1 = player.getExpansions("clanfennu").reduce((sum, card) => sum + get.number(card, false), 0),
						num2 = player.countMark("clanfennu_record");
					return num1 < num2;
				},
				forced: true,
				locked: false,
				async content(event, trigger, player) {
					player.clearMark("clanfennu_record", false);
					await player.gain(player.getExpansions("clanfennu"), "gain2");
				},
			},
		},
	},
};

export const translate = {
	clan_luji: "族陆绩",
	clan_luji_prefix: "族",
	clangailan: "该览",
	clangailan_info: `锁定技，游戏开始时，你将四张${get.poptip("huntianyi")}洗入牌堆。回合开始时，你将牌堆或弃牌堆中的一张${get.poptip("huntianyi")}置入装备区。`,
	huntianyi_skill: "浑天仪",
	huntianyi_skill_info: "锁定技，你从装备区失去此牌时，从牌堆中随机获得两张与此牌点数相同的锦囊牌。你受到伤害时，销毁此牌并防止之。",
	clanfennu: "奋驽",
	clanfennu_info: "①出牌阶段开始时，你可以令至多体力值名角色各弃置一张牌，将这些牌置于你的武将牌上，称为“逸”。②若你的武将牌上有“逸”，你使用牌指定目标时记录此牌点数。③准备阶段，若记录点数大于“逸”的点数和，你清除记录并获得所有“逸”。",
	"#clangailan1": "春秋几梦聃周事，遘难而今注子云。",
	"#clangailan2": "顽石哪比经籍重，满船学问压川河。",
	"#clanfennu1": "殚意儒学，功在不舍。",
	"#clanfennu2": "驽牛致远，驽马逸足，赖凤雏之前翱。",
	"#clan_luji:die": "郁林远花开正茂，何日魂归吴郡家……",
};

export const characterTitle = {
	clan_luji: "探赜执道",
};
