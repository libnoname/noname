import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	guotu: {
		sex: "male",
		group: "qun",
		hp: 3,
		skills: ["olqushi", "olweijie"],
	},
};

export const skill = {
	//郭图
	olqushi: {
		audio: 2,
		enable: "phaseUse",
		usable: 1,
		delay: false,
		async content(event, trigger, player) {
			await player.draw();
			if (player.countCards("h") && game.hasPlayer(target => target != player)) {
				const { bool, targets, cards } = await player
					.chooseCardTarget({
						forced: true,
						prompt: "将一张手牌作为“趋”扣置于其他角色的武将牌上",
						filterTarget: lib.filter.notMe,
						filterCard: true,
						position: "h",
						ai1(card) {
							if (get.type2(card, false) == "equip") {
								return 1 - get.value(card);
							}
							return 7 - get.value(card);
						},
						ai2(target) {
							const att = get.sgn(get.sgn(get.attitude(get.event().player, target)) + 0.5);
							return (target.countCards("h") + 1) * att;
						},
					})
					.forResult();
				if (bool) {
					const target = targets[0];
					target.addSkill("olqushi_effect");
					target.markAuto("olqushi_effect", [player]);
					game.log(player, "将一张牌扣置于", target, "的武将牌上");
					target.addToExpansion(cards, player, "giveAuto").gaintag.add("olqushi_effect");
				}
			}
		},
		ai: {
			order: 1,
			result: { player: 1 },
		},
		subSkill: {
			effect: {
				charlotte: true,
				onremove(player, skill) {
					delete player.storage[skill];
					const cards = player.getExpansions(skill);
					if (cards.length) {
						player.loseToDiscardpile(cards);
					}
				},
				marktext: "趋",
				intro: {
					content: "expansion",
					markcount: "expansion",
					mark(dialog, storage, player) {
						if (storage.some(source => source.isUnderControl(true))) {
							dialog.add(player.getExpansions("olqushi_effect"));
						} else {
							return "共扣置" + get.cnNumber(player.getExpansions("olqushi_effect").length) + "张“趋”";
						}
					},
				},
				trigger: { player: "phaseJieshuBegin" },
				forced: true,
				popup: false,
				async content(event, trigger, player) {
					const cards = player.getExpansions("olqushi_effect");
					if (cards.length) {
						await player.loseToDiscardpile(cards);
						const targets = player
							.getStorage("olqushi_effect")
							.filter(i => {
								return i.isIn();
							})
							.sortBySeat();
						const num = Math.min(
							player
								.getHistory("useCard", evt => {
									return evt.targets && evt.targets.length;
								})
								.reduce((targets, evt) => {
									targets.addArray(evt.targets);
									return targets;
								}, []).length,
							5
						);
						if (
							targets.length &&
							num > 0 &&
							player.getHistory("useCard", evt => {
								return cards.some(card => get.type2(card) == get.type2(evt.card));
							}).length
						) {
							for (const target of targets) {
								await target.draw(num);
							}
						}
					}
					player.removeSkill("olqushi_effect");
				},
			},
		},
	},
	olweijie: {
		audio: 2,
		enable: ["chooseToUse", "chooseToRespond"],
		filter(event, player) {
			if (
				!game.hasPlayer(target => {
					return get.distance(player, target) == 1 && target.countDiscardableCards(player, "h");
				}) ||
				_status.currentPhase === player ||
				event.olweijie
			) {
				return false;
			}
			return get
				.inpileVCardList(info => {
					const name = info[2];
					return get.type(name) == "basic";
				})
				.some(card => event.filterCard({ name: card[2], nature: card[3], isCard: true }, player, event));
		},
		chooseButton: {
			dialog(event, player) {
				const list = get
					.inpileVCardList(info => {
						const name = info[2];
						return get.type(name) == "basic";
					})
					.filter(card => event.filterCard({ name: card[2], nature: card[3], isCard: true }, player, event));
				return ui.create.dialog("诿解", [list, "vcard"]);
			},
			filter(button, player) {
				return get.event().getParent().filterCard({ name: button.link[2], nature: button.link[3], isCard: true }, player, _status.event.getParent());
			},
			check(button) {
				if (get.event().getParent().type != "phase") {
					return 1;
				}
				return get.event().player.getUseValue({ name: button.link[2], nature: button.link[3], isCard: true });
			},
			backup(links, player) {
				return {
					viewAs: {
						name: links[0][2],
						nature: links[0][3],
						isCard: true,
					},
					filterCard: () => false,
					selectCard: -1,
					log: false,
					async precontent(event, trigger, player) {
						let stop = false;
						const result = await player
							.chooseTarget("请选择一名距离为1的角色", "弃置其一张手牌，若此牌牌名为【" + get.translation(event.result.card.name) + "】，则视为你使用/打出之", (card, player, target) => {
								return get.distance(player, target) == 1 && target.countDiscardableCards(player, "h");
							})
							.set("ai", target => 1 - get.sgn(get.attitude(get.event().player, target)))
							.forResult();
						if (result?.bool) {
							const target = result.targets[0];
							player.logSkill("olweijie", target);
							player.tempBanSkill("olweijie", null, false);
							const result2 = await player
								.discardPlayerCard(target, "h", true)
								.set("prompt2", "若弃置的牌名为【" + get.translation(event.result.card.name) + "】，则视为你使用/打出之")
								.set("ai", button => {
									if (button.link.isKnownBy(get.event().player) && button.link.name == get.event().namex) {
										return 114514;
									}
									return 1 + Math.random();
								})
								.set("namex", event.result.card.name)
								.forResult();
							if (result2?.bool) {
								const card = result2.cards[0];
								if (get.name(card, target) == event.result.card.name) {
									player.popup("洗具");
									stop = true;
								} else {
									player.popup("杯具");
								}
							}
						}
						if (!stop) {
							const evt = event.getParent();
							evt.set("olweijie", true);
							evt.goto(0);
							delete evt.openskilldialog;
							return;
						}
					},
				};
			},
			prompt(links, player) {
				const nature = get.translation(links[0][3]) || "";
				const name = "【" + get.translation(links[0][2]) + "】";
				return "弃置距离为1的一名角色的一张手牌，若此牌牌名为" + name + "，则你视为使用" + nature + name;
			},
		},
		ai: {
			order: 10,
			respondSha: true,
			respondShan: true,
			skillTagFilter(player, tag) {
				const name = tag == "respondSha" ? "sha" : "shan";
				return lib.skill.olweijie.hiddenCard(player, name);
			},
			result: {
				player(player) {
					if (_status.event.dying && get.attitude(player, _status.event.dying) <= 0) {
						return 0;
					}
					return game.hasPlayer(target => {
						if (get.attitude(player, target) > 0) {
							return false;
						}
						return get.distance(player, target) == 1 && target.countCards("h");
					})
						? 1
						: 0;
				},
			},
		},
		hiddenCard(player, name) {
			if (!lib.inpile.includes(name) || _status.currentPhase === player || player.isTempBanned("olweijie")) {
				return false;
			}
			return (
				get.type(name) == "basic" &&
				game.hasPlayer(target => {
					return get.distance(player, target) == 1 && target.countCards("h");
				})
			);
		},
	},
};

export const translate = {
	guotu: "郭图",
	olqushi: "趋势",
	olqushi_info: "出牌阶段限一次，你可以摸一张牌，然后将一张手牌扣置于一名其他角色的武将牌上，称为“趋”。目标角色于其结束阶段移去武将牌上的所有“趋”，若其于本回合使用过与“趋”相同类别的牌，则你摸X张牌（X为其本回合被其使用牌指定过的角色数总和且至多为5）。",
	olweijie: "诿解",
	olweijie_info: "回合外每名角色的回合限一次，当你需要使用或打出一张基本牌时，你可以弃置距离为1的一名角色的一张手牌，若此牌牌名与你需要使用或打出的牌的牌名相同，则视为你使用或打出之。",
	"#olqushi1": "将军天人之姿，可令四海归心。",
	"#olqushi2": "小小锦上之花，难表一腔敬意。",
	"#olweijie1": "败战之罪在你，休要多言！",
	"#olweijie2": "纵汝舌灿莲花，亦难逃死罪。",
	"#guotu:die": "工于心计而不成事，匹夫怀其罪……",
};

export const characterTitle = {
	guotu: "凶臣",
};

export const characterIntro = {
	guotu: "郭图（？-205年），字公则，颍川（治今河南省禹州市）人。东汉末年袁绍帐下谋士。韩馥统冀州时，郭图与荀谌等人奉袁绍之命，说服韩馥让位。袁绍统一河北后，郭图与审配等人力劝袁绍统率大军攻打曹操。袁绍死后，袁尚继位。郭图与辛评为袁谭效力，挑唆袁谭攻击袁尚。建安十年（205年），郭图和袁谭一同被曹操所杀。",
};

export const rank = "b";

export const rarity = "epic";
