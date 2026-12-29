import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	yangzhi: {
		sex: "female",
		group: "jin",
		hp: 3,
		skills: ["xinwanyi", "maihuo"],
		clans: ["弘农杨氏"],
	},
};

export const skill = {
	xinwanyi: {
		audio: "wanyi",
		trigger: { player: "useCardToTargeted" },
		filter(event, player) {
			return player !== event.target && event.targets.length === 1 && (event.card.name === "sha" || get.type(event.card, null, false) === "trick") && event.target.countCards("he") > 0;
		},
		locked: false,
		logTarget: "target",
		check(event, player) {
			return get.effect(event.target, { name: "guohe_copy2" }, player, player) > 0;
		},
		prompt2: "将该角色的一张牌置于武将牌上作为“嫕”",
		async content(event, trigger, player) {
			const target = trigger.target;
			const result = await player
				.choosePlayerCard({
					target,
					position: "he",
					forced: true,
				})
				.forResult();
			if (!result.bool || !result.cards?.length) {
				return;
			}
			await player.addToExpansion({
				cards: result.cards,
				source: target,
				animate: "give",
				gaintag: ["xinwanyi"],
			});
		},
		mod: {
			cardEnabled(card, player) {
				const cards = player.getExpansions("xinwanyi");
				if (cards.length) {
					const suit = get.suit(card);
					if (suit === "none") {
						return;
					}
					for (const expansionCard of cards) {
						if (get.suit(expansionCard, player) === suit) {
							return false;
						}
					}
				}
			},
			cardRespondable(card, player) {
				const cards = player.getExpansions("xinwanyi");
				if (cards.length) {
					const suit = get.suit(card);
					if (suit === "none") {
						return;
					}
					for (const expansionCard of cards) {
						if (get.suit(expansionCard, player) === suit) {
							return false;
						}
					}
				}
			},
			cardSavable(card, player) {
				const cards = player.getExpansions("xinwanyi");
				if (cards.length) {
					const suit = get.suit(card);
					if (suit === "none") {
						return;
					}
					for (const expansionCard of cards) {
						if (get.suit(expansionCard, player) === suit) {
							return false;
						}
					}
				}
			},
			cardDiscardable(card, player) {
				const cards = player.getExpansions("xinwanyi");
				if (cards.length) {
					const suit = get.suit(card);
					if (suit === "none") {
						return;
					}
					for (const expansionCard of cards) {
						if (get.suit(expansionCard, player) === suit) {
							return false;
						}
					}
				}
			},
		},
		marktext: "嫕",
		intro: {
			markcount: "expansion",
			content: "expansion",
		},
		onremove(player, skill) {
			const cards = player.getExpansions(skill);
			if (cards.length) {
				player.loseToDiscardpile({ cards });
			}
		},
		group: "xinwanyi_give",
		subSkill: {
			give: {
				audio: "wanyi",
				trigger: { player: ["phaseJieshuBegin", "damageEnd"] },
				forced: true,
				locked: false,
				filter(event, player) {
					return player.hasExpansions("xinwanyi");
				},
				async content(event, trigger, player) {
					const cards = player.getExpansions("xinwanyi");
					const result = await player
						.chooseButtonTarget({
							createDialog: ["婉嫕：令一名角色获得一张“嫕”", cards],
							forced: true,
							ai1: button => get.buttonValue(button),
							ai2: target => get.attitude(get.player(), target),
						})
						.forResult();
					if (result?.bool && result.targets?.length && result.links?.length) {
						const target = result.targets[0];
						player.line(target);
						await player.give(result.links, target, true);
					}
				},
			},
		},
	},
	wanyi: {
		audio: 2,
		enable: "phaseUse",
		filter(event, player) {
			return player.getStorage("wanyi_used").length < 4 && player.hasCard(card => get.is.yingbian(card), "hs");
		},
		chooseButton: {
			dialog(event, player) {
				var list = ["zhujinqiyuan", "chuqibuyi", "shuiyanqijunx", "dongzhuxianji"];
				list.removeArray(player.getStorage("wanyi_used"));
				return ui.create.dialog("婉嫕", [list, "vcard"], "hidden");
			},
			filter(button, player) {
				return lib.filter.filterCard({ name: button.link[2] }, player, _status.event.getParent());
			},
			check(button) {
				return _status.event.player.getUseValue({ name: button.link[2] });
			},
			backup(links) {
				return {
					audio: "wanyi",
					popname: true,
					viewAs: {
						name: links[0][2],
					},
					filterCard(card) {
						return get.is.yingbian(card);
					},
					check(card) {
						return 1 / Math.max(1, get.value(card));
					},
					position: "hs",
					onuse(links, player) {
						player.addTempSkill("wanyi_used");
						player.markAuto("wanyi_used", [links.card.name]);
					},
				};
			},
			prompt(links) {
				return "将一张应变牌当做" + get.translation(links[0][2]) + "使用";
			},
		},
		ai: { order: 8, result: { player: 1 } },
		subSkill: {
			backup: {},
			used: {
				charlotte: true,
				onremove: true,
			},
		},
	},
	maihuo: {
		audio: 2,
		trigger: { target: "useCardToTargeted" },
		logTarget: "player",
		filter(event, player) {
			const evt2 = event.getParent(2);
			if (evt2 == null) {
				return false;
			}
			return event.card.name === "sha" && event.card.isCard && evt2.name !== "maihuo_effect" && event.cards.filterInD().length > 0 && event.targets.length === 1 && event.player.isIn() && !event.player.hasExpansions("maihuo_effect");
		},
		prompt2(event) {
			return `令${get.translation(event.card)}暂时对你无效`;
		},
		check(event, player) {
			return get.effect(player, event.card, event.player, player) < 0;
		},
		async content(event, trigger, player) {
			trigger.excluded.add(player);
			const target = trigger.player;
			const cards = trigger.cards.filterInD();
			target.storage.maihuo_target = player;
			target.addSkill("maihuo_effect");
			await target.addToExpansion({ cards, animate: "gain2", gaintag: ["maihuo_effect"] });
		},
		group: "maihuo_damage",
		subSkill: {
			effect: {
				trigger: { player: "phaseUseBegin" },
				forced: true,
				charlotte: true,
				filter(event, player) {
					return player.hasExpansions("maihuo_effect");
				},
				async content(event, trigger, player) {
					const cards = player.getExpansions("maihuo_effect");
					let card = cards[0];
					if (card.name !== "sha") {
						card = get.autoViewAs({ name: "sha", isCard: true }, cards);
					}
					const target = player.storage.maihuo_target;
					player.removeSkill("maihuo_effect");
					if (target.isIn() && player.canUse(card, target, void 0, true)) {
						await player.useCard({ card, cards, targets: [target] });
					}
				},
				marktext: "祸",
				intro: {
					content: "expansion",
					markcount: "expansion",
				},
				onremove(player, skill) {
					const cards = player.getExpansions(skill);
					if (cards.length) {
						player.loseToDiscardpile({ cards });
					}
				},
				ai: { threaten: 1.05 },
			},
			damage: {
				audio: "maihuo",
				trigger: { source: "damageSource" },
				forced: true,
				locked: false,
				filter(event, player) {
					return event.player.hasSkill("maihuo_effect") && event.player.hasExpansions("maihuo_effect");
				},
				async content(event, trigger, player) {
					trigger.player.removeSkill("maihuo_effect");
				},
			},
		},
	},
};

export const translate = {
	yangzhi: "杨芷",
	wanyi: "婉嫕",
	wanyi_info: "每回合每项限一次。出牌阶段，你可以将一张具有应变效果的牌当做【逐近弃远】/【出其不意】/【水淹七军】/【洞烛先机】使用。",
	maihuo: "埋祸",
	maihuo_info: "①当你成为其他角色使用【杀】的目标后，若此【杀】不为转化牌且有对应的实体牌且其武将牌上没有“祸”且你是此牌的唯一目标，则你可以令此牌对你无效，并将此【杀】置于其武将牌上，称为“祸”。②一名其他角色的出牌阶段开始时，若其武将牌上有“祸”，则其对你使用此“祸”（有距离限制且计入次数限制，若你不是此牌的合法目标，则改为将此“祸”置入弃牌堆）。③当你对有“祸”的其他角色造成伤害后，你移去其“祸”。",
	xinwanyi: "婉嫕",
	xinwanyi_info: "①当你使用【杀】或普通锦囊牌指定其他角色为唯一目标后，你可将其的一张牌置于你的武将牌上作为“嫕”。②你不能使用/打出/弃置与“嫕”花色相同的牌。③结束阶段或当你受到伤害后，你令一名角色获得你的一张“嫕”。",
	"#wanyi1": "天性婉嫕，易以道御。",
	"#wanyi2": "婉嫕利珍，为后攸行。",
	"#maihuo1": "祸根未决，转而滋蔓。",
	"#maihuo2": "无德之亲，终为祸根。",
	"#yangzhi:die": "贾氏……构陷……",
};

export const characterTitle = {
	yangzhi: "武悼皇后",
};

export const characterIntro = {
	yangzhi: "杨芷（259年－292年3月6日），字季兰，小字男胤，弘农郡华阴县（今陕西省华阴市）人，晋武帝司马炎第二任皇后，东汉太尉杨震幼子杨奉后裔，东汉末年东莱太守、蓩亭侯杨众曾孙女，西晋太傅杨骏与嫡妻庞氏之女，武元皇后杨艳堂妹。咸宁二年（276年），立为皇后，史称“婉嫕有妇德， 美映椒房”，得宠于晋武帝。生渤海殇王，早薨，之后再无生育。其父杨骏擅权引起皇后贾南风忌恨，贾南风联络汝南王司马亮、楚王司马玮发动政变，杀死杨骏，并唆使大臣上书状告杨芷谋反，让晋惠帝司马衷将其贬为庶人，押到金墉城居住。元康二年（292年），杨芷冻饿而死，谥号武悼皇后。",
};

export const rank = "bp";

export const rarity = "rare";
