import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	yudu: {
		sex: "male",
		group: "qun",
		hp: 5,
		skills: ["jianlei", "juzhi"],
	},
};

export const skill = {
	//于毒
	jianlei: {
		audio: 2,
		enable: ["chooseToUse", "chooseToRespond"],
		filter(event, player) {
			for (const name of ["sha", "shan"]) {
				const color = name == "sha" ? "black" : "red";
				if (
					player.hasCards("e", card => {
						const cardx = get.autoViewAs({ name, cards: [card] }, [card]);
						return get.color(card, player) == color && event.filterCard(cardx, player, event);
					})
				)
					return true;
			}
			return false;
		},
		filterCard(card, player, event) {
			event ??= get.event();
			const filter = event._backup.filterCard;
			for (const name of ["sha", "shan"]) {
				const color = name == "sha" ? "black" : "red";
				const cardx = get.autoViewAs({ name, cards: [card] }, [card]);
				if (get.color(card, player) == color && filter(cardx, player, event)) return true;
			}
			return false;
		},
		position: "e",
		viewAs(cards, player) {
			if (cards.length) {
				const color = get.color(cards[0], player);
				return { name: color == "black" ? "sha" : "shan" };
			}
			return null;
		},
		prompt: "将一张黑色/红色牌当做【杀】/【闪】使用或打出",
		hiddenCard(player, name) {
			if (!["sha", "shan"].includes(name)) return false;
			const color = name == "sha" ? "black" : "red";
			return player.hasCards("e", { color });
		},
		locked: false,
		mod: {
			attackRange(player, num) {
				return (
					num +
					player
						.getCards("e")
						.map(card => get.suit(card, player))
						.unique().length
				);
			},
			globalTo(from, to, distance) {
				const num = to
					.getCards("e")
					.map(card => get.suit(card, to))
					.unique().length;
				if (num >= 4) {
					return distance + 1;
				}
			},
		},
		ai: {
			order: 5,
			result: {
				player: 1,
			},
			respondSha: true,
			respondShan: true,
			skillTagFilter(player, tag) {
				const name = tag == "respondSha" ? "sha" : "shan";
				return get.info("jianlei").hiddenCard(player, name);
			},
		},
	},
	juzhi: {
		audio: 2,
		createCard(type) {
			if (!_status.postReconnect.juzhi) {
				_status.postReconnect.juzhi = [
					function (list) {
						for (const type2 of list) {
							lib.skill.juzhi.createCard(type2);
						}
					},
					[],
				];
			}
			_status.postReconnect.juzhi[1].add(type);
			if (!lib.card[`juzhi_${type}`]) {
				lib.translate[`juzhi_${type}`] = "踞峙";
				const card = {
					derivation: "yudu",
					fullskin: true,
					image: "image/card/yudu_juzhi.png",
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
				lib.translate[`juzhi_${type}_info`] = `原本是一张${get.translation(type)}牌。`;
				lib.card[`juzhi_${type}`] = card;
				game.finishCard(`juzhi_${type}`);
			}
		},
		video(player, info) {
			for (const type of info[0]) {
				lib.skill.juzhi.createCard(type);
			}
		},
		enable: "phaseUse",
		filter(event, player) {
			if (!player.hasCards("h", card => !player.getStorage("juzhi_used").includes(get.suit(card, player)))) return false;
			for (let i = 0; i <= 5; i++) {
				if (player.hasEquipableSlot(i)) {
					return true;
				}
			}
			return false;
		},
		chooseButton: {
			dialog(event, player) {
				return ui.create.dialog("###踞峙###你可将一张手牌置于你的任意装备栏内（可替换原装备牌），然后视为对攻击范围内的一名角色视为使用一张【杀】");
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
					audio: "juzhi",
					slot: result.control,
					filterCard(card, player) {
						return !player.getStorage("juzhi_used").includes(get.suit(card, player));
					},
					position: "h",
					discard: false,
					lose: false,
					delay: false,
					prepare: "throw",
					async content(event, trigger, player) {
						player.addTempSkill("juzhi_used", "phaseAnyAfter");
						player.markAuto("juzhi_used", [get.suit(event.cards[0], player)]);
						const type = get.type2(event.cards[0]);
						const list = [type];
						game.addVideo("skill", player, ["juzhi", [list]]);
						game.broadcastAll(
							(player, list) => {
								for (const type of list) {
									lib.skill.juzhi.createCard(type);
								}
							},
							player,
							list
						);
						let card = get.autoViewAs({ name: `juzhi_${type}` }, event.cards);
						card.subtypes = [lib.skill.juzhi_backup.slot];
						await player.equip(card);
						card = get.autoViewAs({ name: "sha", isCard: true }, "unsure");
						const targets = game.filterPlayer(current => player.inRange(current) && player.canUse(card, current, false, false));
						if (!targets.length) return;
						const result = await player
							.chooseTarget({
								prompt: "距峙：视为对攻击范围内的一名角色视为使用一张【杀】",
								filterTarget(card, player, target) {
									return get.event().targets.includes(target);
								},
								ai(target) {
									const { card, player } = get.event();
									return get.effect(target, card, player, player);
								},
								forced: true,
							})
							.set("targets", targets)
							.set("card", card)
							.forResult();
						if (result?.bool && result.targets?.length) {
							const target = result.targets[0];
							await player.useCard({ card, targets: [target], addCount: false });
							player.addTempSkill("juzhi_effect");
							player.markAuto("juzhi_effect", [target]);
						}
					},
					ai1(card) {
						const player = get.player();
						if (player.hasCards("e", cardx => get.type2(cardx, false) === get.type2(card, false))) {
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
		ai: {
			order: 10,
			result: {
				player: 1,
			},
		},
		subSkill: {
			used: { charlotte: true, onremove: true },
			backup: {},
			effect: {
				charlotte: true,
				onremove: true,
				intro: { content: "回合结束时，若你在$的攻击范围内，其可以弃置一张牌视为对你使用一张【杀】" },
				silent: true,
				popup: false,
				trigger: { global: "phaseEnd" },
				async content(event, trigger, player) {
					const targets = player.getStorage(event.name);
					player.removeSkill(event.name);
					const card = get.autoViewAs({ name: "sha", isCard: true }, "unsure");
					await game.doAsyncInOrder(targets, async target => {
						if (target?.isIn() && target.hasDiscardableCards(target, "he") && target.inRange(player) && target.canUse(card, player, false, false)) {
							const result = await target
								.chooseToDiscard({
									position: "he",
									prompt: `弃置一张牌视为对${get.translation(player)}视为一张【杀】`,
									ai(card) {
										const { player, target } = get.event();
										if (get.attitude(player, target) > 0) return 0;
										return 7 - get.value(card);
									},
								})
								.set("target", player)
								.forResult();
							if (result?.cards?.length) {
								await target.useCard({ card, targets: [player] });
							}
						}
					});
				},
			},
		},
	},
};

export const translate = {
	yudu: "于毒",
	jianlei: "坚垒",
	jianlei_info: "你可将装备区内的黑色/红色牌当【杀】/【闪】使用或打出，你的装备栏每有一种花色，你的攻击范围+1，若包含四种花色，其他角色与你计算距离+1。",
	juzhi: "踞峙",
	juzhi_info: "出牌阶段每种花色限一次，你可以将一张手牌置入你的空置装备栏，视为对攻击范围内的一名使用一张【杀】；回合结束时，若你在以此法指定的目标攻击范围内，其可以弃置一张牌视为对你使用一张【杀】。",
	"#jianlei1": "老虎岭上老虎寨，老虎帐下老虎崽！",
	"#jianlei2": "众军听令！巨木滚石，尽数堆上岭来！",
	"#juzhi1": "要打这城下过，哼！管杀不管埋！",
	"#juzhi2": "嗨嘿！此山是我开！此城是我栽！",
	"#yudu:die": "什么？曹操打过来啦？",
};

export const characterTitle = {
	yudu: "朝歌渠帅",
};

export const characterIntro = {
	yudu: "于毒（？-约193年），朝歌人氏，东汉末年黄巾农民起义军黑山分军首领。于毒先与白绕、眭固等攻略魏郡、东郡，被曹操击败，后与各地的其他叛乱军联手，对袁绍的本据地邺城展开袭击，虽然造成一时威胁，但仍不敌袁绍军队的猛烈反击，最终败北。袁绍乘胜追击，攻入其位于朝歌鹿场山苍岩谷的大本营，斩杀于毒。",
};

export const rank = "c";

export const rarity = "junk";
