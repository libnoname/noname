import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	ol_liufeng: {
		sex: "male",
		group: "shu",
		hp: 4,
		skills: ["olxiansi", "olqinling"],
	},
};

export const skill = {
	//界刘封
	olxiansi: {
		audio: 2,
		trigger: { player: "phaseZhunbeiBegin" },
		filter(event, player) {
			return game.hasPlayer(current => current.hasCards("he"));
		},
		async cost(event, trigger, player) {
			event.result = await player
				.chooseTarget({
					prompt: get.prompt(event.skill),
					prompt2: "选择至多两名角色将其共计至多两张牌置于你的武将牌上",
					selectTarget: [1, 2],
					filterTarget(card, player, target) {
						return target.hasCards("he");
					},
					ai(target) {
						return get.effect(target, { name: "guohe_copy", position: "he" }, target, get.player());
					},
				})
				.forResult();
		},
		async content(event, trigger, player) {
			const targets = event.targets.sortBySeat();
			const prompt = `将${get.translation(targets)}至多两张牌置于你的武将牌上`;
			let dialog = ["陷嗣：" + prompt];
			for (const target of targets) {
				if (target.hasCards("h")) {
					const cards = target.getCards("h");
					dialog.push(`<div class="text center">${get.translation(target)}的手牌</div>`);
					if (player.hasSkillTag("viewHandcard", null, target, true)) {
						dialog.push(cards);
					} else {
						dialog.push([cards.slice(0).randomSort(), "blank"]);
					}
				}
				if (target.hasCards("e")) {
					const cards = target.getCards("e");
					dialog.push(`<div class="text center">${get.translation(target)}的装备</div>`);
					dialog.push(cards);
				}
			}
			const result = await player
				.chooseButton({
					createDialog: dialog,
					selectButton: [1, 2],
					ai(button) {
						const card = button.link;
						return get.value(card);
					},
				})
				.forResult();
			if (result?.bool && result.links?.length) {
				const cards = result.links;
				let cardx = cards.slice(0),
					owner = get.owner(cards[0]);
				if (owner == get.owner(cards[1])) {
					await player.addToExpansion({
						cards: cardx,
						source: owner,
						animate: "give",
						gaintag: ["olxiansi"],
					});
				} else {
					for (const card of cards) {
						owner = get.owner(card);
						await player.addToExpansion({
							cards: [card],
							source: owner,
							animate: "give",
							gaintag: ["olxiansi"],
						});
					}
				}
			}
		},
		global: "olxiansi_sha",
		group: "olxiansi_x",
		intro: {
			content: "expansion",
			markcount: "expansion",
		},
		ai: { threaten: 2 },
		subSkill: {
			x: {},
			sha: {
				enable: "chooseToUse",
				viewAs: {
					name: "sha",
					isCard: true,
				},
				filter(event, player) {
					return game.hasPlayer(current => current.hasSkill("olxiansi_x") && current.getExpansions("olxiansi").length > 1 && event.filterTarget({ name: "sha" }, player, current));
				},
				filterTarget(card, player, target) {
					let bool = false;
					const players = ui.selected.targets.slice(0);
					for (const current of players) {
						if (current.hasSkill("olxiansi_x") && current.getExpansions("olxiansi").length > 1) {
							bool = true;
						}
					}
					if (!bool && (!target.hasSkill("olxiansi_x") || target.getExpansions("olxiansi").length <= 1)) {
						return false;
					}
					return _status.event._backup.filterTarget.apply(this, arguments);
				},
				filterCard() {
					return false;
				},
				selectCard: -1,
				complexSelect: true,
				forceaudio: true,
				prompt: "弃置一名有【逆】的角色的两张【逆】，然后视为对包含其在内的角色使用【杀】。",
				delay: false,
				log: false,
				async precontent(event, trigger, player) {
					const targets = event.result.targets.filter(current => current.getExpansions("olxiansi").length > 1 && current.hasSkill("olxiansi_x"));
					if (!targets.length) {
						return;
					}
					let target;
					if (targets.length == 1) {
						target = targets[0];
					} else {
						const result = await player
							.chooseTarget({
								prompt: "选择弃置【陷嗣】牌的目标",
								filterTarget(card, player2, target2) {
									return get.event().list.includes(target2);
								},
								forced: true,
								ai(target2) {
									const player2 = get.player();
									return get.attitude(player2, target2);
								},
							})
							.set("list", targets)
							.forResult();
						if (!result.bool || !result.targets.length) {
							return;
						}
						target = result.targets[0];
					}
					let links;
					if (target.getExpansions("olxiansi").length == 2) {
						links = target.getExpansions("olxiansi").slice(0);
					} else {
						const result = await player.chooseCardButton("移去两张“逆”", 2, target.getExpansions("olxiansi"), true).forResult();
						if (!result.bool) {
							return;
						}
						links = result.links;
					}
					player.logSkill("olxiansi_sha", target);
					await target.loseToDiscardpile(links);
				},
				ai: {
					order() {
						return get.order({ name: "sha" }) + 0.05;
					},
				},
			},
		},
	},
	olqinling: {
		audio: 2,
		enable: "chooseToUse",
		usable: 1,
		locked: false,
		mod: {
			cardUsable(card) {
				if (card.storage?.olqinling) {
					return Infinity;
				}
			},
		},
		filter(event, player) {
			if (!player.hasDiscardableCards(player, "he")) {
				return false;
			}
			return get.inpileVCardList(info => {
				if (info[2] != "sha") {
					return false;
				}
				return event.filterCard(
					get.autoViewAs(
						{
							name: info[2],
							nature: info[3],
							isCard: true,
							storage: { olqinling: true },
						},
						"unsure"
					),
					player,
					event
				);
			}).length;
		},
		chooseButton: {
			dialog(event, player) {
				const list = get.inpileVCardList(info => {
					if (info[2] != "sha") {
						return false;
					}
					return event.filterCard(
						get.autoViewAs(
							{
								name: info[2],
								nature: info[3],
								storage: { olqinling: true },
							},
							"unsure"
						),
						player,
						event
					);
				});
				return ui.create.dialog("侵凌", [list, "vcard"]);
			},
			filter(button, player) {
				return _status.event.getParent().filterCard(
					{
						name: button.link[2],
						nature: button.link[3],
						storage: { olqinling: true },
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
				return player.getUseValue({
					name: button.link[2],
					nature: button.link[3],
				});
			},
			backup(links, player) {
				return {
					filterCard: lib.filter.cardDiscardable,
					audio: "olqinling",
					popname: true,
					check(card) {
						return 8 - get.value(card);
					},
					position: "he",
					viewAs: {
						name: links[0][2],
						nature: links[0][3],
						isCard: true,
						suit: "none",
						color: "none",
						number: null,
					},
					log: false,
					ignoreMod: true,
					async precontent(event, trigger, player) {
						player.logSkill("olqinling");
						event.getParent().addCount = false;
						const { cards } = event.result;
						await player.modedDiscard(cards);
						event.result.cards = [];
						player
							.when({ player: "useCardAfter" })
							.filter(evt => evt.getParent() == event.getParent())
							.step(async (event, trigger, player) => {
								if (player.hasHistory("sourceDamage", evt => evt.card == trigger.card)) {
									await player.draw({ num: 1 });
								} else {
									await player.addToExpansion({
										cards,
										source: player,
										animate: "give",
										gaintag: ["olxiansi"],
									});
								}
							});
					},
				};
			},
			prompt(links, player) {
				return "弃置一张牌并视为使用" + (get.translation(links[0][3]) || "") + get.translation(links[0][2]);
			},
		},
		hiddenCard(player, name) {
			return name == "sha" && player.hasDiscardableCards(player, "he");
		},
		ai: {
			fireAttack: true,
			respondSha: true,
			skillTagFilter(player) {
				if (!player.hasDiscardableCards(player, "he")) {
					return false;
				}
			},
			order: 3,
			result: {
				player: 1,
			},
		},
	},
};

export const translate = {
	ol_liufeng: "OL界刘封",
	ol_liufeng_prefix: "OL界",
	olxiansi: "陷嗣",
	olxiansi_info: "准备阶段，你可以将至多两名角色共计至多两张牌置于你的武将牌上，称为“逆”。其他角色可以移去两张“逆”视为对你使用一张【杀】。",
	olqinling: "侵凌",
	olqinling_info: "每回合限一次，你可以弃置一张牌，视为使用一张【杀】。若此【杀】造成了伤害，你摸一张牌，否则你将你弃置的牌置为“逆”。",
	"#olxiansi1": "势成骑虎，唯有勉力！",
	"#olxiansi2": "既临嫌疑之地，大丈夫当有所作为！",
	"#olqinling1": "摆尾摇风之人，也配加此礼仪？",
	"#olqinling2": "大军侵凌之处，贼众望风披靡。",
	"#ol_liufeng:die": "唉……寄身舅氏，终罹此难。",
};

export const characterTitle = {
	ol_liufeng: "申生之忿",
};

export const rank = "b";

export const rarity = "rare";
