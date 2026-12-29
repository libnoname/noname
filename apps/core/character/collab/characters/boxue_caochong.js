import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	boxue_caochong: {
		sex: "male",
		group: "wei",
		hp: 3,
		skills: ["boxue", "zhizhong"],
	},
};

export const skill = {
	//博学曹冲
	boxue: {
		audio: 2,
		enable: "chooseToUse",
		canUseCards(event, player) {
			const discards = Array.from(ui.discardPile.childNodes);
			return get.inpileVCardList(info => {
				if (discards.some(card => card.name == info[2])) {
					return false;
				}
				if (!["basic", "trick"].includes(info[0])) {
					return false;
				}
				const infox = get.info({ name: info[2] });
				if (!infox || infox.notarget || !infox.filterTarget) {
					return false;
				}
				return event.filterCard(
					get.autoViewAs(
						{
							name: info[2],
							nature: info[3],
						},
						"unsure"
					),
					player,
					event
				);
			});
		},
		filter(event, player) {
			if (player.hasSkill("boxue_round")) {
				return false;
			}
			const discards = Array.from(ui.discardPile.childNodes);
			return player.hasDiscardableCards(player, "h", card => discards.some(cardx => cardx.name == card.name)) && get.info("boxue").canUseCards(event, player).length;
		},
		chooseButton: {
			dialog(event, player) {
				const list = get.info("boxue").canUseCards(event, player);
				return ui.create.dialog("博学", [list, "vcard"]);
			},
			filter(button, player) {
				return _status.event.getParent().filterCard(
					{
						name: button.link[2],
					},
					player,
					_status.event.getParent()
				);
			},
			check(button) {
				if (_status.event.getParent().type != "phase") {
					return 1;
				}
				const player = get.player();
				if (["wugu", "zhulu_card", "yiyi", "lulitongxin", "lianjunshengyan", "diaohulishan"].includes(button.link[2])) {
					return 0;
				}
				return player.getUseValue({
					name: button.link[2],
					nature: button.link[3],
				});
			},
			backup(links, player) {
				return {
					filterCard(card, player) {
						const discards = Array.from(ui.discardPile.childNodes);
						return discards.some(cardx => cardx.name == card.name) && lib.filter.cardDiscardable(card, player, "boxue_backup");
					},
					selectCard: -1,
					audio: "boxue",
					popname: true,
					ignoreMod: true,
					check(card) {
						return 8 - get.value(card);
					},
					selectCard() {
						if (!ui.selected.cards?.length) {
							return 1;
						}
						return -1;
					},
					position: "h",
					viewAs: {
						name: links[0][2],
						nature: links[0][3],
						suit: "none",
						color: "none",
						number: null,
						isCard: true,
					},
					async precontent(event, trigger, player) {
						const { cards } = event.result;
						player.addTempSkill("boxue_round", "roundStart");
						event.result.cards = [];
						await player.modedDiscard({ cards });
					},
				};
			},
			prompt(links, player) {
				return "弃置所有弃牌堆中有的牌名的手牌视为使用一张" + (get.translation(links[0][3]) || "") + get.translation(links[0][2]);
			},
		},
		hiddenCard(player, name) {
			if (!lib.inpile.includes(name)) {
				return false;
			}
			if (player.hasSkill("boxue_round")) {
				return false;
			}
			const infox = get.info({ name });
			if (!infox || infox.notarget || !infox.filterTarget) {
				return false;
			}
			const type = get.type(name);
			const discards = Array.from(ui.discardPile.childNodes);
			return ["basic", "trick"].includes(type) && player.hasCards("h", card => discards.some(cardx => cardx.name == card.name)) && !discards.some(cardx => cardx.name == name);
		},
		ai: {
			fireAttack: true,
			respondSha: true,
			respondShan: true,
			skillTagFilter(player, tag, arg) {
				if (arg == "respond" || player.hasSkill("boxue_round")) {
					return false;
				}
				const name = tag == "respondSha" ? "sha" : "shan";
				return lib.skill["boxue"].hiddenCard(player, name);
			},
			order: 7,
			result: {
				player(player) {
					if (_status.event.dying) {
						return get.attitude(player, _status.event.dying);
					}
					return 1;
				},
			},
		},
		subSkill: {
			backup: {},
			round: { charlotte: true },
		},
	},
	zhizhong: {
		audio: 3,
		logAudio: index => (typeof index == "number" ? `zhizhong${index}.mp3` : 2),
		enable: "phaseUse",
		usable: 1,
		manualConfirm: true,
		filter(event, player) {
			return game.hasPlayer(current => get.info("zhizhong").filterTarget(null, player, current));
		},
		filterTarget(card, player, target) {
			return player != target && target.hasCards("h");
		},
		selectTarget: -1,
		multiline: true,
		multitarget: true,
		async content(event, trigger, player) {
			const targets = event.targets.sortBySeat();
			const num = player.getCards("h").reduce((sum, card) => sum + (get.number(card) ?? 0), 0);
			const createDialog = [`置重：获得牌的点数之和须小于等于${num}`];
			const list = [];
			for (const target of targets) {
				if (target.hasCards("h")) {
					createDialog.push(`<div class="text center">${get.translation(target)}的手牌</div>`);
					createDialog.push([target.getCards("h"), "vcard"]);
				}
			}
			const result = await player
				.chooseButton({
					createDialog,
					forced: true,
					filterButton(button) {
						const cards = (ui.selected.buttons ?? []).map(button => button.link);
						const card = button.link;
						const numx = cards.reduce((sum, card) => sum + (get.number(card) ?? 0), 0);
						const { num } = get.event();
						return typeof get.number(card) == "number" && get.number(card) > 0 && numx + get.number(card) <= num;
					},
					selectButton: [0, Infinity],
					complexSelect: true,
					ai(button) {
						const card = button.link;
						const player = get.player();
						const target = get.owner(card);
						if (get.attitude(player, target) > 0) {
							return 0;
						}
						return get.value(card);
					},
				})
				.set("num", num)
				.forResult();
			if (result?.bool) {
				const cards = result.links;
				if (cards.length) {
					await player.gain({ cards, animate: "gain2" });
				}
				const numx = cards.reduce((sum, card) => sum + (get.number(card) ?? 0), 0);
				const disnum = Math.abs(num - numx);
				if (disnum > 0 && player.hasDiscardableCards(player, "he")) {
					player.logSkill(event.name, null, null, null, [3]);
					await player.chooseToDiscard({ forced: true, position: "he", selectCard: disnum });
				}
			}
		},
		ai: {
			order: 9,
			result: {
				player(player) {
					if (!player.hasCards("he")) {
						return 1;
					}
					const num = game.filterPlayer(current => current != player && current.hasCards("h") && get.attitude(player, current) < 0).reduce((sum, current) => sum + current.countCards("h"), 0);
					if (num >= player.countCards("h")) {
						return 2;
					}
					return -1;
				},
			},
		},
	},
};

export const translate = {
	boxue_caochong: "曹冲",
	boxue_caochong_ab: "博学曹冲",
	boxue: "博学",
	boxue_info: "每轮限一次，你可弃置所有弃牌堆中有的牌名的手牌，视为使用一张弃牌堆中没有且能指定目标的基本牌或普通锦囊牌。",
	zhizhong: "置重",
	zhizhong_info: "出牌阶段限一次，你可观看所有其他角色的手牌，选择并获得这些牌中点数和小于等于你手牌的牌，然后你弃置X张牌（X为本次获得牌与原手牌的点数和之差）。",
	"#boxue1": "何须经难历险，书中自有天地。",
	"#boxue2": "五年读书，三年勤习，年少亦为博士。",
	"#zhizhong1": "治学之要，贵在处事也。",
	"#zhizhong2": "尝闻古人亦有此事，吾可依之解矣。",
	"#zhizhong3": "虽涉世未深，吾亦有所思也。",
	"#boxue_caochong:die": "学习真是，劳心费神呐……",
};

export const characterTitle = {
	boxue_caochong: "学海无涯",
};

export const characterIntro = {
	boxue_caochong: "曹冲生而博学，凤怀慧性；临事持重，不类常童。少擅巧思，明于事理；观物知变，处事宜缓。以舟量象，妙解称重之难；从容论事，深合曹操之意。博闻强识而不骄，智计过人而不傲。处稚子之龄，有成人之量，见称于时，名动左右。",
};

export const rank = "a";

export const rarity = "legend";
