import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	pot_xinxianying: {
		sex: "female",
		group: "wei",
		hp: 3,
		skills: ["potjiejie", "potqingshi"],
	},
};

export const skill = {
	//势辛宪英
	potjiejie: {
		global: "potjiejie_global",
		audio: 2,
		subSkill: {
			global: {
				audio: "potjiejie",
				enable: "phaseUse",
				filter(event, player) {
					if (player != _status.currentPhase) {
						return false;
					}
					if (!player.countCards("h") || player.hasSkill("potjiejie_used")) {
						return false;
					}
					return game.hasPlayer(current => current.hasSkill("potjiejie"));
				},
				filterTarget(card, player, target) {
					return target.hasSkill("potjiejie");
				},
				selectTarget() {
					if (
						game.countPlayer(current => {
							return current.hasSkill("potjiejie");
						}) > 1
					) {
						return 1;
					}
					return -1;
				},
				prompt() {
					const player = get.player(),
						targets = game.filterPlayer(current => {
							return current.hasSkill("potjiejie");
						});
					let list = get.translation(targets);
					if (targets.length > 1) {
						list += "中的一人";
					}
					if (targets.length == 1 && targets[0] == player) {
						return "观看自己手牌并选择花色执行对应效果";
					}
					return `令${list}观看你的手牌并选择花色执行效果`;
				},
				prepare(cards, player, targets) {
					targets[0].logSkill("potjiejie", [player]);
				},
				log: false,
				manualConfirm: true,
				async content(event, trigger, player) {
					const target = event.target;
					player.addTempSkill("potjiejie_used", "phaseUseAfter");
					//await target.viewHandcards(player);
					game.addCardKnower(player.getCards("h"), target);
					player.getHistory("custom").push({
						potjiejie: true,
						suits: player
							.getCards("h")
							.map(card => get.suit(card, player))
							.toUniqued(),
						target: target,
					});
					const list = get.addNewRowList(player.getCards("h"), "suit", player);
					const result = await target
						.chooseButton([
							[
								[[`诫节：请选择一个花色<div class="text center">若${get.translation(player)}手牌包含此花色，其本回合使用此花色的牌无次数限制，然后弃置其余花色的手牌，否则其获得此花色的一张牌</div>`], "addNewRow"],
								[
									dialog => {
										dialog.classList.add("fullheight");
										dialog.forcebutton = false;
										dialog._scrollset = false;
									},
									"handle",
								],
								list.map(item => [Array.isArray(item) ? item : [item], "addNewRow"]),
							],
						])
						.set("ai", button => {
							const { player, target } = get.event();
							const att = get.attitude(player, target);
							const { links } = button;
							const hs = target.getCards("h");
							if (att > 0) {
								if (!links.length) {
									return 2;
								}
								if (links.filter(card => card.name == "sha" && target.getUseValue(card, true, false)).length > 1 && hs.length - links.length < 3) {
									return 1;
								}
								return get.event().getRand();
							} else if (att <= 0) {
								if (!links.length) {
									return 0;
								}
								if (links.length < 2) {
									return 2;
								}
								if (links.filter(card => card.name == "sha" && target.getUseValue(card, true, false)).length < 2) {
									return 1;
								}
								return 0;
							}
						})
						.set("target", player)
						.forResult();
					if (result?.links?.length) {
						const [choice] = result.links;
						game.log(target, "选择了" + get.translation(choice));
						target.popup(choice);
						if (player.hasCard(card => get.suit(card, player) == choice, "h")) {
							const skill = "potjiejie_effect";
							player.markAuto(skill, [choice]);
							player.addTip(
								skill,
								`诫节${player
									.getStorage(skill)
									.sort((a, b) => lib.suit.indexOf(b) - lib.suit.indexOf(a))
									.map(suit => get.translation(suit))
									.join("")}`
							);
							player.addTempSkill(skill);
							await player.modedDiscard(player.getCards("h", card => get.suit(card, player) != choice));
						} else {
							const card = get.cardPile(card => {
								return get.suit(card) == choice;
							});
							if (card) {
								await player.gain(card, "gain2");
							}
						}
					}
					if (target.countMark("potjiejie_blocker") >= 2) {
						return;
					}
					let getSuits = current =>
						current
							.getRoundHistory("custom", evt => {
								return evt?.potjiejie && evt.target == target;
							})
							.reduce((arr, evt) => arr.addArray(evt?.suits || []), []);
					const num = getSuits(player).length;
					if (!game.hasPlayer(current => current != player && getSuits(current).length >= num)) {
						target.addTempSkill("potjiejie_blocker", { global: "roundStart" });
						target.addMark("potjiejie_blocker", 1, false);
						await target.useSkill("potqingshi", [player]);
					}
				},
				ai: {
					order: 5,
					result: {
						player(player, target) {
							return get.attitude(player, target);
						},
					},
				},
			},
			blocker: {
				charlotte: true,
				onremove: true,
			},
			used: {
				charlotte: true,
			},
			effect: {
				charlotte: true,
				onremove(player, skill) {
					delete player.storage[skill];
					player.removeTip(skill);
				},
				mark: true,
				intro: {
					content: storage => `本回合使用${get.translation(storage)}牌无次数限制`,
				},
				mod: {
					cardUsable(card, player) {
						const list = player.getStorage("potjiejie_effect");
						const suit = get.suit(card);
						if (suit === "unsure" || list.includes(suit)) {
							return Infinity;
						}
					},
				},
			},
		},
	},
	potqingshi: {
		audio: 4,
		logAudio(event, player, triggername, _, costResult) {
			let target;
			if (event.name == "useSkill") {
				target = event.targets[0];
			} else {
				target = costResult.targets[0];
			}
			if (player.getFriends(true).includes(target)) {
				return ["potqingshi1.mp3", "potqingshi2.mp3"];
			}
			return ["potqingshi3.mp3", "potqingshi4.mp3"];
		},
		trigger: {
			player: "damageEnd",
		},
		async cost(event, trigger, player) {
			event.result = await player
				.chooseTarget(get.prompt2(event.skill))
				.set("ai", target => {
					const player = get.player();
					if (player.getFriends(true).includes(target)) {
						return get.effect(player, { name: "draw" }, player, player) + get.effect(target, { name: "draw" }, player, player) > 0;
					}
					return get.effect(target, { name: "guohe_copy2" }, target, player) + get.effect(player, { name: "guohe_copy2" }, player, player) > 0;
				})
				.forResult();
		},
		async content(event, trigger, player) {
			const target = event.targets[0];
			if (player.getFriends(true).includes(target)) {
				await game.asyncDraw([player, target]);
			} else {
				await player.chooseToDiscard(true, "he");
				await player.discardPlayerCard(target, "he", true);
			}
		},
	},
};

export const translate = {
	pot_xinxianying: "势辛宪英",
	pot_xinxianying_prefix: "势",
	potjiejie: "诫节",
	potjiejie_info: `每名角色的出牌阶段限一次，当前回合角色可以令你观看其手牌，然后你可以选择一种花色，若其手牌：1.包含此花色，其本回合使用此花色的牌无次数限制，然后弃置其余花色的手牌；2.不包含此花色，其获得此花色的一张牌。每轮限两次，若其本轮以此法向你展示牌所包含的花色为唯一最多，你对其发动一次${get.poptip("potqingshi")}。`,
	potqingshi: "清识",
	potqingshi_info: "当你受到伤害后，你可选择一名角色，然后若你与其阵营：相同：你与其各摸一张牌；不同：你弃置你与其各一张牌。",
	"#potjiejie1": "职守，人之大义也，安可不出？",
	"#potjiejie2": "为人执鞭而弃其事，不祥，不可也！",
	"#potqingshi1": "军旅之间可以济者，唯仁与恕。",
	"#potqingshi2": "在职思其所司，在义思其所立。",
	"#potqingshi3": "会在事纵恣，非持久处下之道。",
	"#potqingshi4": "智多而肆，吾畏其有他志。",
	"#pot_xinxianying:die": "汝若依言行之，必可全身而退。",
};

export const characterTitle = {
	pot_xinxianying: "明鉴致节",
};

export const rank = "b";

export const rarity = "rare";
