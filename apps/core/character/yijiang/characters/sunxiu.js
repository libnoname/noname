import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	sunxiu: {
		sex: "male",
		group: "wu",
		hp: 3,
		skills: ["yanzhu", "xingxue", "xinzhaofu"],
		isZhugong: true,
	},
};

export const skill = {
	//孙体
	xinzhaofu: {
		audio: "zhaofu",
		audioname: ["ol_sunxiu"],
		enable: "phaseUse",
		usable: 1,
		limited: true,
		skillAnimation: true,
		animationColor: "wood",
		selectTarget: [1, 2],
		filterTarget: lib.filter.notMe,
		zhuSkill: true,
		async contentBefore(event, trigger, player) {
			player.awakenSkill(event.skill);
		},
		async content(event, trigger, player) {
			const { target } = event;
			target.addSkill("xinzhaofu_effect");
			target.markAuto("xinzhaofu_effect", [player]);
		},
		ai: {
			order: 9,
			result: {
				target(player, target) {
					var targets = game.filterPlayer(function (current) {
						return current.group == "wu" && get.attitude(player, current) > 0;
					});
					if (targets.length) {
						for (var targetx of targets) {
							if (!targetx.inRange(target)) {
								return -1;
							}
						}
						return -0.5;
					}
					return 0;
				},
			},
		},
		subSkill: {
			effect: {
				charlotte: true,
				mark: true,
				intro: { content: "已视为在其他吴势力角色的攻击范围内" },
				mod: {
					inRangeOf(from, to) {
						if (from.group != "wu") {
							return;
						}
						var list = to.getStorage("xinzhaofu_effect");
						for (var i of list) {
							if (i != from) {
								return true;
							}
						}
					},
				},
			},
		},
	},
	xinkuangbi: {
		audio: "kuangbi",
		enable: "phaseUse",
		usable: 1,
		filterTarget(card, player, target) {
			return target != player && target.countCards("he") > 0;
		},
		async content(event, trigger, player) {
			const { target } = event;
			const result = await target
				.chooseCard({
					prompt: `匡弼：交给${get.translation(player)}一至三张牌`,
					selectCard: [1, 3],
					position: "he",
					forced: true,
					ai(card) {
						const event = get.event();
						const player = get.player();
						if (get.attitude(player, event.getParent()?.player) > 0) {
							return 7 - get.value(card);
						}
						return -get.value(card);
					},
				})
				.forResult();

			if (result.bool && result.cards?.length) {
				const next = target.give(result.cards, player, false);
				next.gaintag.add("xinkuangbi_keep");
				player.addTempSkill("xinkuangbi_keep");
				target.addSkill("xinkuangbi_draw");
				target.addMark("xinkuangbi_draw", result.cards.length, false);
				await next;
			}
		},
		ai: {
			order: 1,
			result: {
				target(player, target) {
					if (get.attitude(player, target) > 0) {
						return Math.sqrt(target.countCards("he"));
					}
					return 0;
				},
				player: 1,
			},
		},
		subSkill: {
			keep: {
				mod: {
					ignoredHandcard(card, player) {
						if (card.hasGaintag("xinkuangbi_keep")) {
							return true;
						}
					},
					cardDiscardable(card, player, name) {
						if (name == "phaseDiscard" && card.hasGaintag("xinkuangbi_keep")) {
							return false;
						}
					},
				},
				charlotte: true,
				onremove(player) {
					player.removeGaintag("xinkuangbi_keep");
				},
			},
			draw: {
				trigger: { player: "phaseBegin" },
				forced: true,
				charlotte: true,
				onremove: true,
				intro: {
					content: "下回合开始时摸#张牌",
				},
				async content(event, trigger, player) {
					await player.draw(player.countMark("xinkuangbi_draw"));
					player.removeSkill("xinkuangbi_draw");
				},
			},
		},
	},
	zhaofu: {
		audio: 2,
		audioname: ["ol_sunxiu"],
		global: "zhaofu2",
		zhuSkill: true,
		locked: true,
	},
	zhaofu2: {
		mod: {
			inRangeOf(from, to) {
				if (from.group != "wu") {
					return;
				}
				var players = game.filterPlayer();
				for (var i = 0; i < players.length; i++) {
					if (from != players[i] && to != players[i] && players[i].hasZhuSkill("zhaofu", from)) {
						if (get.distance(players[i], to) <= 1) {
							return true;
						}
					}
				}
			},
		},
	},
	xingxue: {
		audio: 2,
		trigger: { player: "phaseJieshuBegin" },
		direct: true,
		async content(event, trigger, player) {
			let num = player.hp;
			if (!player.hasSkill("yanzhu")) {
				num = player.maxHp;
			}
			const { targets, bool } = await player
				.chooseTarget([1, num], get.prompt2("xingxue"))
				.set("ai", function (target) {
					const att = get.attitude(_status.event.player, target);
					if (target.countCards("he")) {
						return att;
					}
					return att / 10;
				})
				.forResult();
			if (bool) {
				player.logSkill("xingxue", targets);
				const chooseToPutCard = async function (target) {
					await target.draw();
					if (target.countCards("he")) {
						const { cards, bool } = await target.chooseCard("选择一张牌置于牌堆顶", "he", true).forResult();
						if (bool) {
							await target.lose(cards, ui.cardPile, "insert");
						}
						game.broadcastAll(function (player) {
							const cardx = ui.create.card();
							cardx.classList.add("infohidden");
							cardx.classList.add("infoflip");
							player.$throw(cardx, 1000, "nobroadcast");
						}, target);
						if (player == game.me) {
							await game.delay(0.5);
						}
					}
				};
				await game.doAsyncInOrder(targets, chooseToPutCard);
			}
		},
	},
	yanzhu: {
		audio: 2,
		enable: "phaseUse",
		usable: 1,
		filterTarget(card, player, target) {
			return target.countCards("he") > 0 && target != player;
		},
		async content(event, trigger, player) {
			const { target } = event;
			let result;
			if (target.countCards("e")) {
				result = await target
					.chooseBool({
						prompt: "是否将装备区内的所有牌交给" + get.translation(player) + "？",
						ai() {
							if (_status.event.player.countCards("e") >= 3) {
								return false;
							}
							return true;
						},
					})
					.forResult();
			} else {
				await target.chooseToDiscard({
					position: "he",
					forced: true,
				});
				return;
			}
			if (result.bool) {
				const es = target.getCards("e");
				await target.give(es, player, true);
				player.removeSkills("yanzhu");
			} else {
				await target.chooseToDiscard({
					position: "he",
					forced: true,
				});
			}
		},
		ai: {
			order: 6,
			result: {
				target(player, target) {
					var ne = target.countCards("e");
					if (!ne) {
						return -2;
					}
					if (ne >= 2) {
						return -ne;
					}
					return 0;
				},
			},
		},
	},
};

export const translate = {
	sunxiu: "孙休",
	yanzhu: "宴诛",
	yanzhu_info: `出牌阶段限一次，你可以令一名有牌的其他角色选择一项：令你获得其装备区里所有的牌，然后你失去此技能；或弃置一张牌。`,
	xingxue: "兴学",
	xingxue_info: `结束阶段开始时，你可以令至多X名角色依次摸一张牌并将一张牌置于牌堆顶（X为你的体力值，若你已失去${get.poptip("yanzhu")}，则将X改为你的体力上限）。`,
	zhaofu: "诏缚",
	zhaofu_info: "主公技，锁定技，你距离为1的角色视为在其他吴势力角色的攻击范围内。",
	xinkuangbi: "匡弼",
	xinkuangbi_info: "出牌阶段限一次。你可以令一名其他角色交给你至多三张牌（不计入你本回合的手牌上限）。然后其于其的下回合开始时摸等量的牌。",
	xinzhaofu: "诏缚",
	xinzhaofu_info: "主公技，限定技。出牌阶段，你可选择至多两名其他角色。这两名角色视为在所有其他吴势力角色的攻击范围内。",
	"#yanzhu1": "大局已定，你还是放弃吧。",
	"#yanzhu2": "不诛此权臣，朕，何以治天下？",
	"#xingxue1": "文修武备，才是兴国之道。",
	"#xingxue2": "汝等都是国之栋梁。",
	"#zhaofu1": "奉朕之诏，擒此国贼！",
	"#zhaofu2": "天子震怒，贼臣授首。",
	"#sunxiu:die": "崇文抑武，朕错了吗？",
};

export const characterTitle = {
	sunxiu: "弥殇的景君",
};

export const characterIntro = {
	sunxiu: "孙权第六子，孙綝发动政变罢黜孙亮后，迎立孙休为帝。后孙綝专权，孙休遣使丁奉等人将其诛杀。孙休在位期间，颁布良制，嘉惠百姓，促进了东吴的繁荣。",
};

export const rank = "c";

export const rarity = "junk";
