import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	ol_sb_zhangrang: {
		sex: "male",
		group: "qun",
		hp: 3,
		skills: ["olsblucun", "olsbtuisheng"],
		trashBin: ["sex:male_castrated"],
		dieAudios: ["3"],
	},
};

export const skill = {
	//OL谋张让
	olsblucun: {
		audio: 6,
		enable: "chooseToUse",
		filter(event, player) {
			const types = ["basic", "trick"].removeArray(player.getStorage("olsblucun_round"));
			return get
				.inpileVCardList(info => {
					const name = info[2];
					if (!types.includes(get.type(name))) {
						return false;
					}
					const infox = get.info({ name });
					if (!infox || infox.notarget || !infox.filterTarget) {
						return false;
					}
					return !player.getStorage("olsblucun_used").some(item => item.name === info[2] && item.nature === info[3]);
				})
				.some(info => event.filterCard(get.autoViewAs({ name: info[2], nature: info[3], isCard: true }, "unsure"), player, event));
		},
		chooseButton: {
			dialog(event, player) {
				const types = ["basic", "trick"].removeArray(player.getStorage("olsblucun_round"));
				const vcards = get.inpileVCardList(info => {
					const name = info[2];
					if (!types.includes(get.type(name))) {
						return false;
					}
					const infox = get.info({ name });
					if (!infox || infox.notarget || !infox.filterTarget) {
						return false;
					}
					if (player.getStorage("olsblucun_used").some(item => item.name === info[2] && item.nature === info[3])) {
						return false;
					}
					return event.filterCard(get.autoViewAs({ name: info[2], nature: info[3], isCard: true }, "unsure"), player, event);
				});
				return ui.create.dialog("赂存", [vcards, "vcard"]);
			},
			check(button) {
				const event = get.event().getParent();
				if (event.type !== "phase") {
					return 1;
				}
				return get.player().getUseValue(new lib.element.VCard({ name: button.link[2], nature: button.link[3], isCard: true }));
			},
			prompt(links) {
				return '###赂存###<div class="text center">视为使用' + (get.translation(links[0][3]) || "") + "【" + get.translation(links[0][2]) + "】</div>";
			},
			backup(links) {
				return {
					audio: "olsblucun",
					filterCard: () => false,
					selectCard: -1,
					popname: true,
					log: false,
					viewAs: { name: links[0][2], nature: links[0][3], isCard: true },
					async precontent(event, trigger, player) {
						player.logSkill("olsblucun");
						const name = "ol_sb_zhangrang";
						const key = ["name", "name2"].find(i => player[i] == name);
						if (key) {
							player.changeSkin({ characterName: name }, `${name}${player.skin[key] == name ? "_shadow" : ""}`);
						}
						player.addTempSkill("olsblucun_round", "roundStart");
						player.markAuto("olsblucun_round", [get.type(event.result.card.name)]);
						player.addSkill("olsblucun_used");
						player.markAuto("olsblucun_used", [event.result.card]);
						player.addTempSkill("olsblucun_effect");
					},
				};
			},
		},
		hiddenCard(player, name) {
			const type = get.type(name);
			if (player.getStorage("olsblucun_round").includes(type) || !["basic", "trick"].includes(type)) {
				return false;
			}
			const info = get.info({ name });
			if (!info || info.notarget || !info.filterTarget) {
				return false;
			}
			if (get.inpileVCardList().some(info => info[2] === name && player.getStorage("olsblucun_used").some(item => item.name === info[2] && item.nature === info[3]))) {
				return false;
			}
			return true;
		},
		marktext: "赂",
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
		ai: {
			fireAttack: true,
			respondSha: true,
			respondShan: true,
			skillTagFilter(player, tag, arg) {
				if (arg === "respond") {
					return false;
				}
				return (() => {
					switch (tag) {
						case "fireAttack":
							return ["sha", "huogong"];
						default:
							return [tag.slice("respond".length).toLowerCase()];
					}
				})().some(name => get.info("olsblucun").hiddenCard(player, name));
			},
			order(item, player) {
				if (player && _status.event.type === "phase") {
					let max = 0,
						names = get.inpileVCardList(info => {
							const name = info[2];
							if (!["basic", "trick"].includes(get.type(name))) {
								return false;
							}
							const infox = get.info({ name });
							if (!infox || infox.notarget || !infox.filterTarget) {
								return false;
							}
							return !player.getStorage("olsblucun_used").some(item => item.name === info[2] && item.nature === info[3]);
						});
					names = names.map(namex => new lib.element.VCard({ name: namex[2], nature: namex[3] }));
					names.forEach(card => {
						if (player.getUseValue(card) > 0) {
							let temp = get.order(card);
							if (temp > max) {
								max = temp;
							}
						}
					});
					return max + (max > 0 ? 0.2 : 0);
				}
				return 10;
			},
			result: {
				player(player) {
					if (_status.event.dying) {
						return get.attitude(player, _status.event.dying);
					}
					return 1;
				},
			},
		},
		group: ["olsblucun_draw"],
		subSkill: {
			round: {
				charlotte: true,
				onremove: true,
			},
			backup: {},
			used: {
				charlotte: true,
				onremove: true,
				intro: {
					mark(dialog, storage = []) {
						if (!storage.length) {
							return "当前未因【赂存】视为使用牌";
						}
						dialog.addText("已因【赂存】视为使用牌");
						dialog.addSmall([storage, "vcard"]);
					},
				},
			},
			draw: {
				audio: "olsblucun",
				forced: true,
				popup: false,
				trigger: { global: "phaseEnd" },
				async content(event, trigger, player) {
					const name = "ol_sb_zhangrang";
					if (player.countExpansions("olsblucun") > 0) {
						player.logSkill(event.name);
						player.changeSkin({ characterName: name }, `${name}_shadow`);
						const cards = player.getExpansions("olsblucun").randomGets(1);
						await player.loseToDiscardpile({ cards });
						await player.draw();
					}
					player.changeSkin({ characterName: name }, name);
				},
			},
			effect: {
				charlotte: true,
				trigger: { player: "useCardAfter" },
				filter(event, player) {
					return event.skill === "olsblucun_backup" && event.targets?.some(target => target.isIn() && !event.targets.some(targetx => targetx.countCards("h") > target.countCards("h")));
				},
				forced: true,
				popup: false,
				async content(event, trigger, player) {
					const target = trigger.targets.filter(target => target.isIn() && !trigger.targets.some(targetx => targetx.countCards("h") > target.countCards("h"))).randomGet();
					if (!target) {
						return;
					}
					player.line(target);
					const result = await target
						.chooseCard({
							prompt: "赂存：将一张手牌置于" + get.translation(player) + "的武将牌",
							position: "h",
							forced: true,
						})
						.forResult();
					if (result?.cards?.length) {
						const name = "ol_sb_zhangrang";
						player.changeSkin({ characterName: name }, `${name}_shadow`);
						await player.addToExpansion({
							cards: result.cards,
							source: target,
							animate: "give",
							gaintag: ["olsblucun"],
						});
					}
				},
			},
		},
	},
	olsbtuisheng: {
		limited: true,
		audio: 6,
		trigger: { player: ["phaseZhunbeiBegin", "dying"] },
		filter(event, player) {
			return player.getStorage("olsblucun_used").length > 0;
		},
		check(event, player) {
			if (event.name === "dying") {
				return true;
			}
			return player.isDamaged() && player.getExpansions("olsblucun").length >= 5;
		},
		skillAnimation: true,
		animationColor: "water", //笑点解析——以水蜕生
		async content(event, trigger, player) {
			player.awakenSkill(event.name);
			const names = player
				.getStorage("olsblucun_used")
				.map(item => item.name)
				.toUniqued()
				.slice();
			player.removeSkill("olsblucun_used");
			const goon = player.countCards("h") > 0;
			let result;
			const discard = Array.from(ui.discardPile.childNodes).filter(i => names.includes(get.name(i)));
			if (!goon) {
				result = { index: 1 };
			} else {
				const num = get.cnNumber(game.roundNumber);
				result = await player
					.chooseControl({
						choiceList: ["将所有手牌置于武将牌上，称为“赂”", `随机从弃牌堆中获得${num}张牌（${get.translation(names)}）`],
						prompt: "蜕生：请选择一项执行并回复1点体力",
						ai: () => {
							const { player, discard } = get.event();
							return Math.min(discard.length, game.roundNumber) >= player.countCards("h") ? 1 : 0;
						},
					})
					.set("discard", discard)
					.forResult();
			}
			if (result?.index === 0) {
				await player.addToExpansion({
					cards: player.getCards("h"),
					source: player,
					animate: "give",
					gaintag: ["olsblucun"],
				});
			} else {
				const cards = discard.randomGets(game.roundNumber);
				if (cards.length) {
					await player.gain({ cards, animate: "gain2" });
				} else {
					player.popup("杯具");
				}
			}
			await player.recover();
		},
		ai: { combo: "olsblucun" },
	},
};

export const translate = {
	ol_sb_zhangrang: "OL谋张让",
	ol_sb_zhangrang_prefix: "OL谋",
	olsblucun: "赂存",
	olsblucun_info: "①每轮每项各限一次，你可以视为使用一张未以此法使用过的有目标的基本牌或普通锦囊牌，然后目标中手牌最多的随机一名角色将一张手牌置于你的武将牌上，称为“赂”。②每个回合结束时，你随机移去一张“赂”，然后摸一张牌。",
	olsbtuisheng: "蜕生",
	olsbtuisheng_info: `限定技，准备阶段或当你进入濒死状态时，你可以重置本局${get.poptip("olsblucun")}使用过的牌名，然后你选择一项并回复1点体力：①将所有手牌置于你的武将牌上，称为“赂”；②你随机从弃牌堆中获得游戏轮数张重置前“赂存”使用牌名的牌。`,
	"#olsblucun1": "汉家长城？老糊涂，这殿上哪来的什么长城！",
	"#olsblucun2": "入物者补官，出货者罪除，咱家向来公正。",
	"#olsblucun3": "饰貂带玉，配绶怀金，今日之贵皆赖帝恩。",
	"#olsblucun4": "手握王爵，口含天宪，今非复廷巷小宦。",
	"#olsblucun5": "头戴进贤，腰佩绶带，哈哈，好一个狗官！",
	"#olsblucun6": "啧啧啧，百里奚才值五张羊皮，汝这庸奴要什么钱？",
	"#olsbtuisheng1": "陛下明鉴，此王侯所为，吾等实不知。",
	"#olsbtuisheng2": "宫内污秽？敢问公卿以下忠清者为谁？",
	"#olsbtuisheng3": "奸臣胁国，当伏其罪，我等共图之。",
	"#olsbtuisheng4": "前儿个奉侍我等的奴才，今儿就想要反主吗？",
	"#olsbtuisheng5": "我等愿尽献家财，唯乞太后怜悯。",
	"#olsbtuisheng6": "众常侍如缚豕待宰，惟待大将军……前来。",
	"#ol_sb_zhangrang1:die": "尔以此始，必以此终。",
	"#ol_sb_zhangrang2:die": "天下愦愦，非独我罪。",
	"#ol_sb_zhangrang3:die": "我等虽死，却也享尽这富贵荣华！",
};

export const characterTitle = {
	ol_sb_zhangrang: "侵威乱天常",
};

export const rank = "am";

export const rarity = "epic";
