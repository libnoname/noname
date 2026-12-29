import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	v_caopi: {
		sex: "male",
		group: "wei",
		hp: 4,
		skills: ["dcdianlun", "dcjiwei", "dcsugang"],
	},
};

export const skill = {
	//威曹丕
	dcdianlun: {
		audio: 2,
		enable: "phaseUse",
		usable: 1,
		filter(event, player) {
			return player.countDiscardableCards(player, "h");
		},
		filterCard(card, player) {
			const cards = ui.selected?.cards.slice();
			cards.push(card);
			if (cards.length > 2) {
				const nums = cards.map(card => get.number(card, player)).sort((a, b) => a - b);
				const diffs = [];
				for (let i = 1; i < nums.length; i++) {
					diffs.add(nums[i] - nums[i - 1]);
				}
				if (diffs.length !== 1) {
					return false;
				}
			}
			return lib.filter.cardDiscardable(card, player, "dcdianlun");
		},
		complexCard: true,
		selectCard: [1, Infinity],
		check(card) {
			return 7 - get.value(card);
		},
		async content(event, trigger, player) {
			let num = event.cards?.length;
			if (player.hasSkill(`${event.name}_double`)) {
				num *= 2;
			}
			player.addTempSkill(`${event.name}_effect`);
			const next = player.draw(num);
			next.gaintag.add(event.name);
			await next;
		},
		ai: {
			order: 10,
			result: {
				player: 1,
			},
		},
		subSkill: {
			effect: {
				onremove(player) {
					player.removeGaintag("dcdianlun");
				},
				charlotte: true,
				forced: true,
				popup: false,
				mod: {
					cardUsable(card) {
						if (get.number(card) === "unsure" || card.cards?.some(card => card.hasGaintag("dcdianlun"))) {
							return Infinity;
						}
					},
					targetInRange(card) {
						if (get.number(card) === "unsure" || card.cards?.some(card => card.hasGaintag("dcdianlun"))) {
							return true;
						}
					},
				},
				trigger: {
					player: "useCard1",
				},
				filter(event, player) {
					return (
						event.addCount !== false &&
						player.hasHistory("lose", evt => {
							if ((evt.relatedEvent || evt.getParent()) !== event) {
								return false;
							}
							return Object.values(evt.gaintag_map).flat().includes("dcdianlun");
						})
					);
				},
				firstDo: true,
				async content(event, trigger, player) {
					trigger.addCount = false;
					const stat = player.getStat().card;
					const name = trigger.card.name;
					if (typeof stat[name] === "number") {
						stat[name]--;
					}
				},
			},
			double: { charlotte: true },
		},
	},
	dcjiwei: {
		audio: 2,
		global: ["dcjiwei_global"],
		derivation: "dcdianlun",
		subSkill: {
			global: {
				enable: "phaseUse",
				filter(event, player) {
					return player.group === "wei" && game.hasPlayer(target => target !== player && target.hasSkill("dcjiwei"));
				},
				filterCard: true,
				filterTarget(card, player, target) {
					return target !== player && target.hasSkill("dcjiwei");
				},
				lose: false,
				discard: false,
				delay: false,
				log: false,
				line: false,
				usable: 1,
				check(card) {
					return 6 - get.value(card);
				},
				async precontent(event, trigger, player) {
					event.result.targets[0].logSkill("dcjiwei", player);
				},
				prompt: `交给拥有〖极威〗的角色一张手牌，然后其可令你发动一次至多弃置三张牌的〖典论〗`,
				async content(event, trigger, player) {
					const cards = event.cards;
					const target = event.targets[0];
					await player.give(cards, target);
					const result1 = await target
						.chooseBool(`极威：是否令${get.translation(player)}发动一次至多弃置三张牌的〖典论〗`)
						.set("ai", () => get.attitude(get.player(), get.event().getParent().player) > 0)
						.forResult();
					if (!result1?.bool) {
						target.popup("拒绝");
						return;
					}
					target.popup("同意");
					const result2 = await player
						.chooseToDiscard(`###典论###${lib.translate["dcdianlun_infox"]}`, [1, 3], true, "chooseonly")
						.set("filterCard", get.info("dcdianlun").filterCard)
						.set("complexCard", true)
						.set("ai", card => 7 - get.value(card))
						.forResult();
					if (result2?.bool && result2.cards?.length) {
						await player.useSkill("dcdianlun", result2.cards).set("addCount", false);
					}
				},
				ai: {
					order: 7,
					result: {
						target(player, target) {
							if (!player.countCards(card => 7 - get.value(card), "h") || player.countCards("h") < 3) {
								return 0;
							}
							return 1;
						},
					},
				},
			},
		},
	},
	dcsugang: {
		audio: 2,
		frequent: true,
		trigger: { player: "phaseUseBegin" },
		async content(event, trigger, player) {
			const result = await player
				.judge()
				.set("callback", () => {
					const player = get.event().getParent(2).player;
					const card = get.event().judgeResult.card;
					if (get.position(card, true) === "o") {
						player.gain(card, "gain2").gaintag.add("dcsugang_viewAs");
					}
					player.when({ global: "phaseAfter" }).step(async () => {
						player.removeGaintag("dcsugang_viewAs");
					});
				})
				.forResult();
			if (!result?.card) {
				return;
			}
			const card = result.card;
			const num = get.number(card);
			const resultx = await player
				.chooseButton(
					[
						`肃纲：请选择至多两项`,
						[
							[
								["viewAs", `${get.translation(card)}本回合可以当任意伤害牌使用`],
								["debuff", `展示一张手牌，然后本回合所有角色均只能使用${get.translation(card)}与展示牌点数之间的手牌`],
								["buff", `本回合获得〖行殇〗且〖典论〗中的“等量”改为“两倍”`],
							],
							"textbutton",
						],
					],
					true,
					[1, 2]
				)
				.set("ai", button => {
					switch (button.link) {
						case "viewAs":
						case "buff":
							return 5 + Math.random();
						case "debuff":
							return 10;
					}
				})
				.forResult();
			if (resultx?.links?.length) {
				const links = resultx.links;
				const skill = event.name;
				if (links.includes("viewAs")) {
					game.log(player, "选择了", "#y选项一");
					player.addTempSkill(`${skill}_viewAs`);
				}
				if (links.includes("debuff")) {
					game.log(player, "选择了", "#y选项二");
					if (player.countCards("h")) {
						const resulty = await player
							.chooseCard(`肃纲：请展示一张手牌`, true)
							.set("num", num)
							.set("ai", card => {
								return -Math.abs(get.number(card, get.player()) - get.event().num);
							})
							.forResult();
						if (resulty?.cards) {
							const cardx = resulty.cards[0];
							const name = `${skill}_debuff`;
							await player.showCards(cardx, `${get.translation(player)}发动【肃纲】展示的牌`);
							const range = [num, get.number(cardx, player)].sort((a, b) => a - b);
							player.line(game.filterPlayer(), "yellow");
							for (const target of game.filterPlayer()) {
								let storage = target.getStorage(name);
								if (!storage.length) {
									storage = range;
								} else {
									storage = storage
										.concat(range)
										.sort((a, b) => a - b)
										.slice(1, 3);
								}
								target.setStorage(name, storage);
								target.addTempSkill(name);
							}
						}
					}
				}
				if (links.includes("buff")) {
					game.log(player, "选择了", "#y选项三");
					await player.addTempSkills(["rexingshang"]);
					player.addTempSkill("dcdianlun_double");
				}
			}
		},
		derivation: "rexingshang",
		subSkill: {
			viewAs_backup: {},
			viewAs: {
				enable: "phaseUse",
				filter(event, player) {
					return player.countCards("h", card => card.hasGaintag("dcsugang_viewAs")) > 0;
				},
				chooseButton: {
					dialog(event, player) {
						const list = get.inpileVCardList(info => {
							if (info[0] === "delay") {
								return false;
							}
							return get.tag({ name: info[2] }, "damage");
						});
						return ui.create.dialog("肃纲", [list, "vcard"]);
					},
					filter(button, player) {
						return get
							.event()
							.getParent()
							.filterCard(get.autoViewAs({ name: button.link[2], nature: button.link[3] }, "unsure"), player, get.event().getParent());
					},
					check(button) {
						const player = get.player();
						if (player.countCards("hs", button.link[2]) > 0) {
							return 0;
						}
						const effect = player.getUseValue(button.link[2]);
						if (effect > 0) {
							return effect;
						}
						return 0;
					},
					backup(links, player) {
						return {
							// filterCard: true,
							audio: "dcsugang",
							filterCard: card => card.hasGaintag("dcsugang_viewAs"),
							popname: true,
							check(card) {
								return 7 - get.value(card);
							},
							viewAs: { name: links[0][2], nature: links[0][3] },
						};
					},
					prompt(links, player) {
						return `将「肃纲」牌当做${get.translation(links[0][3]) || ""}${get.translation(links[0][2])}使用`;
					},
				},
				ai: {
					order: 7,
					result: {
						player: 1,
					},
				},
			},
			debuff: {
				charlotte: true,
				mark: true,
				intro: {
					markcount(storage, player) {
						if (!storage) {
							return;
						}
						return `${get.strNumber(storage[0])}${get.strNumber(storage[1])}`;
					},
					content(storage, player) {
						if (!storage) {
							return `无事发生`;
						}
						return `只能使用点数在[${storage[0]},${storage[1]}]区间的手牌`;
					},
				},
				onremove: true,
				ai: {
					save: true,
				},
				mod: {
					cardEnabled(card, player) {
						const num = get.number(card, player);
						const range = player.storage["dcsugang_debuff"];
						const hs = player.getCards("h");
						const cards = card.cards;
						if (num === "unsure" || !range?.length) {
							return;
						}
						if (!cards?.length || cards?.some(cardx => !hs.includes(cardx))) {
							return false;
						}
						if (!cards.some(cardx => !cardx.hasGaintag("dcdianlun"))) {
							return;
						}
						if (typeof num !== "number" || num < range[0] || num > range[1]) {
							return false;
						}
					},
					cardSavable(card, player) {
						const num = get.number(card, player);
						const range = player.storage["dcsugang_debuff"];
						const hs = player.getCards("h");
						const cards = card.cards;
						if (num === "unsure" || !range?.length) {
							return;
						}
						if (!cards?.length || cards?.some(cardx => !hs.includes(cardx))) {
							return false;
						}
						if (!cards.some(cardx => !cardx.hasGaintag("dcdianlun"))) {
							return;
						}
						if (typeof num !== "number" || num < range[0] || num > range[1]) {
							return false;
						}
					},
				},
			},
		},
	},
};

export const translate = {
	v_caopi: "威曹丕",
	v_caopi_prefix: "威",
	dcdianlun: "典论",
	dcdianlun_info: `出牌阶段限一次，你可以弃置任意张点数差相同（即等差数列）的手牌，然后摸等量的牌，这些牌本回合不受${get.poptip("dcsugang")}的使用限制且无距离和次数限制。`,
	dcdianlun_infox: "你弃置至多三张点数差相同（即等差数列）的手牌，然后摸等量的牌，这些牌本回合不受〖肃纲〗的使用限制且无距离和次数限制。",
	dcjiwei: "极威",
	dcjiwei_info: `其他魏势力角色出牌阶段限一次，其可以交给你一张手牌，然后你可令其发动一次至多弃置三张牌的${get.poptip("dcdianlun")}。`,
	dcsugang: "肃纲",
	dcsugang_info: `出牌阶段开始时，你可以进行判定并获得生效的判定牌，然后你选择至多两项：1.此牌本回合可以当任意伤害牌使用；2.展示一张手牌，然后本回合所有角色均只能使用判定结果与展示牌点数之间的手牌；3.本回合获得${get.poptip("rexingshang")}且${get.poptip("dcdianlun")}中的“等量”改为“两倍”。`,
	"#dcdianlun1": "寄身翰墨，见意篇籍，规此身以华章！",
	"#dcdianlun2": "行文论七子，建安有贤，千秋之幸。",
	"#dcjiwei1": "法儒圣，效兵威，朕当为大魏始皇！",
	"#dcjiwei2": "朕承天命，御极四方，当系天下之颈。",
	"#dcsugang1": "秦汉败絮在前，朕岂假寐之主！",
	"#dcsugang2": "众卿非犬，何故狺狺于朝堂！",
	"#v_caopi:die": "建平所言八十，谓昼夜也，吾其绝矣。",
	"#rexingshang_v_caopi1": "秋夜漫长，起坐彷徨，帝王一诺，践于秋月春风。",
	"#rexingshang_v_caopi2": "西风萧瑟，草木摇落，余屈子行吟，宋玉悲秋。",
};

export const dynamicTranslate = {
	dcdianlun(player) {
		let str = lib.translate["dcdianlun_info"];
		if (player.hasSkill("dcdianlun_double")) {
			str = str.replace("等量", "两倍");
		}
		return str;
	},
};

export const characterTitle = {
	v_caopi: "威泽四海都",
};

export const rank = "am";

export const rarity = "epic";
