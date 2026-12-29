import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	yj_majun: {
		sex: "male",
		group: "wei",
		hp: 3,
		skills: ["gongqiao", "jingyi"],
		names: "马|钧",
	},
};

export const skill = {
	//马钧
	gongqiao: {
		createCard(type) {
			if (!_status.postReconnect.gongqiao) {
				_status.postReconnect.gongqiao = [
					function (list) {
						for (const type of list) {
							lib.skill.gongqiao.createCard(type);
						}
					},
					[],
				];
			}
			_status.postReconnect.gongqiao[1].add(type);
			if (!lib.card[`gongqiao_${type}`]) {
				lib.translate[`gongqiao_${type}`] = "工巧";
				const card = {
					derivation: "yj_majun",
					fullskin: true,
					image: "image/card/majun_gongqiao.png",
					type,
					ai: { basic: { equipValue: 2 } },
					originalType: type,
					cardPrompt(card) {
						let str = `原本是一张${get.translation(this.originalType)}牌。`,
							subtypes = get.subtypes(card);
						if (subtypes?.length) {
							str = `${str.slice(0, -1)}，被置入了${subtypes.map(i => `${get.translation(i)}栏`).join("、")}。`;
						}
						return str;
					},
					async onLose(event, trigger, player) {
						// 神秘结算
						event.cards.forEach(card => {
							card.fix();
							ui.discardPile.appendChild(card);
							game.log(card, "被置入了弃牌堆");
						});
						if (event.getParent(2).name == "gain") {
							const remove = event.getParent(2).cards.filter(card => card[card.cardSymbol] == event.card);
							event.getParent(2).cards.removeArray(remove);
						}
					},
				};
				lib.translate[`gongqiao_${type}_info`] = `原本是一张${get.translation(type)}牌。`;
				lib.card[`gongqiao_${type}`] = card;
				game.finishCard(`gongqiao_${type}`);
			}
		},
		video(player, info) {
			for (const type of info[0]) {
				lib.skill.gongqiao.createCard(type);
			}
		},
		audio: 2,
		enable: "phaseUse",
		usable: 1,
		locked: false,
		filter(event, player) {
			if (!player.countCards("h")) {
				return false;
			}
			for (let i = 0; i <= 5; i++) {
				if (player.hasEquipableSlot(i)) {
					return true;
				}
			}
			return false;
		},
		chooseButton: {
			dialog(event, player) {
				return ui.create.dialog("###工巧###你可将一张手牌置于你的任意装备栏内（可替换原装备牌）");
			},
			chooseControl(event, player) {
				const choices = [];
				for (let i = 0; i <= 5; i++) {
					if (player.hasEquipableSlot(i)) {
						choices.push(`equip${i}`);
					}
				}
				choices.push("cancel2");
				return choices;
			},
			check() {
				const player = get.player(),
					num = [5, 3, 4, 1, 2].find(index => player.hasEmptySlot(index));
				if (num) {
					return `equip${num}`;
				}
				return "cancel2";
			},
			backup(result, player) {
				return {
					audio: "gongqiao",
					slot: result.control,
					filterCard: true,
					position: "h",
					discard: false,
					lose: false,
					delay: false,
					prepare: "throw",
					async content(event, trigger, player) {
						const type = get.type2(event.cards[0]);
						const list = [type];
						game.addVideo("skill", player, ["gongqiao", [list]]);
						game.broadcastAll(
							(player, list) => {
								for (const type of list) {
									lib.skill.gongqiao.createCard(type);
								}
							},
							player,
							list
						);
						const card = get.autoViewAs({ name: `gongqiao_${type}` }, event.cards);
						card.subtypes = [lib.skill.gongqiao_backup.slot];
						await player.equip(card);
					},
					ai1(card) {
						const player = get.player();
						if (
							player.hasCard(cardx => {
								return get.type2(cardx, false) === get.type2(card, false);
							}, "e")
						) {
							return 7 - get.value(card);
						}
						return 15 - get.value(card);
					},
					ai2: () => 1,
				};
			},
			prompt(result, player) {
				return `选择一张手牌置入${get.translation(result.control)}栏`;
			},
		},
		mod: {
			maxHandcard(player, num) {
				if (
					player.hasCard(card => {
						return get.type2(card, false) === "equip";
					}, "e")
				) {
					return num + 3;
				}
			},
		},
		ai: {
			order: 10,
			result: {
				player: 1,
			},
		},
		group: ["gongqiao_basic", "gongqiao_trick"],
		subSkill: {
			backup: {},
			basic: {
				trigger: { player: "useCard1" },
				forced: true,
				popup: false,
				filter(event, player) {
					return (
						get.type2(event.card, false) === "basic" &&
						player.hasCard(card => {
							return get.type2(card, false) === "basic";
						}, "e")
					);
				},
				async content(event, trigger, player) {
					trigger.baseDamage++;
					game.log(player, "使用的", trigger.card, "牌面数值+1");
				},
			},
			trick: {
				audio: "gongqiao",
				trigger: { player: "useCardAfter" },
				forced: true,
				filter(event, player) {
					const type = get.type2(event.card, false);
					if (
						player.hasHistory(
							"useCard",
							evt => {
								return evt !== event && get.type2(evt.card, false) === type;
							},
							event
						)
					) {
						return false;
					}
					return player.hasCard(card => {
						return get.type2(card, false) === "trick";
					}, "e");
				},
				async content(event, trigger, player) {
					await player.draw();
				},
			},
		},
	},
	jingyi: {
		audio: 2,
		trigger: { player: "equipAfter" },
		forced: true,
		filter(event, player, name, card) {
			const subtypes = get.subtypes(card);
			return !player.getStorage("jingyi_used").some(i => subtypes.includes(i));
		},
		getIndex(event, player) {
			return event.cards ?? [];
		},
		async content(event, trigger, player) {
			const card = event.indexedData,
				subtypes = get.subtypes(card);
			player.addTempSkill(event.name + "_used");
			if (subtypes?.length) {
				player.markAuto(event.name + "_used", subtypes);
			}
			const num = player.getCards("e").reduce((sum, card) => {
				const num = card.viewAs ? card.cards.length : 1;
				return sum + num;
			}, 0);
			if (num > 0) {
				await player.draw(num);
			}
			if (player.countCards("he") > 0) {
				await player.chooseToDiscard(2, "he", true);
			}
		},
		subSkill: {
			used: {
				charlotte: true,
				onremove: true,
			},
		},
	},
};

export const translate = {
	yj_majun: "马钧",
	gongqiao: "工巧",
	gongqiao_info: "①出牌阶段限一次。你可以将一张手牌置于你的任意装备栏内（可替换原装备牌）。②若你装备区内的实体牌有：⒈基本牌，当你使用基本牌时，你令此牌的牌面数值+1；⒉锦囊牌，当你于一回合内首次使用一种类型的牌后，你摸一张牌；⒊装备牌，你的手牌上限+3。",
	gongqiao_equip: "工巧",
	gongqiao_equip_info: "原本是一张装备牌。",
	gongqiao_trick: "工巧",
	gongqiao_trick_info: "原本是一张锦囊牌。",
	gongqiao_basic: "工巧",
	gongqiao_basic_info: "原本是一张基本牌。",
	jingyi: "精益",
	jingyi_info: "锁定技，每回合每个副类别限一次，当有实体牌进入你的装备区后，你摸X张牌，然后弃置两张牌（X为你装备区内实体牌的数量）。",
	"#gongqiao1": "怀兼爱之心，琢世间百器。",
	"#gongqiao2": "机巧用尽，方化腐朽为神奇！",
	"#jingyi1": "精益求精，工如道，途无穷。",
	"#jingyi2": "木可伐，石可破，技不可失。",
	"#yj_majun:die": "龙骨坍夜陌，水尽百戏枯。",
};

export const characterTitle = {
	//暂且未拥有正式称号,本称号取自武将制图作品
	yj_majun: "名巧天下",
};

export const rank = "a";

export const rarity = "legend";
