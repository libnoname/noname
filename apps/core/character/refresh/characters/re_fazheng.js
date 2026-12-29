import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	re_fazheng: {
		sex: "male",
		group: "shu",
		hp: 3,
		skills: ["reenyuan", "rexuanhuo"],
	},
};

export const skill = {
	reenyuan: {
		audio: 2,
		group: ["reenyuan1", "reenyuan2"],
	},
	reenyuan1: {
		audio: "reenyuan",
		inherit: "xinenyuan1",
		sourceSkill: "reenyuan",
	},
	reenyuan2: {
		audio: "reenyuan",
		inherit: "xinenyuan2",
		sourceSkill: "reenyuan",
		prompt2: event => `令${get.translation(event.source)}选择一项：1.失去1点体力；2.交给你一张手牌，若此牌的花色不为♥，你摸一张牌。`,
		async content(event, trigger, player) {
			const result = await trigger.source
				.chooseToGive(`恩怨：交给${get.translation(player)}一张手牌，或失去1点体力`, "h", player)
				.set("ai", card => {
					const { player, target } = get.event();
					if (get.attitude(player, target) > 0) {
						if (get.suit(card) != "heart") {
							return 15 - get.value(card);
						}
						return 11 - get.value(card);
					} else {
						let num = 12 - player.hp * 2;
						if (get.suit(card) != "heart") {
							num -= 2;
						}
						return num - get.value(card);
					}
				})
				.forResult();
			if (!result?.bool || !result?.cards?.length) {
				await trigger.source.loseHp();
			} else if (result?.cards?.length && get.suit(result.cards[0]) !== "heart") {
				await player.draw();
			}
		},
	},
	rexuanhuo: {
		audio: 2,
		trigger: { player: "phaseDrawEnd" },
		filter(event, player) {
			return player.countCards("h") > 1 && game.countPlayer() > 2;
		},
		async cost(event, trigger, player) {
			const ai2 = function (target) {
				const player = get.player();
				if (get.attitude(player, target) <= 0) {
					return 0;
				}
				const list = [null, "juedou"].concat(lib.inpile_nature);
				if (target.hasSkill("ayato_zenshen")) {
					list.push("kami");
				}
				let num = Math.max.apply(
					Math,
					list.map(function (i) {
						if (i == "juedou") {
							return target.getUseValue({ name: "juedou", isCard: true }, false);
						}
						const card = { name: "sha", nature: i, isCard: true };
						return target.getUseValue(card, false);
					})
				);
				if (target.hasSkillTag("nogain")) {
					num /= 4;
				}
				return num;
			};
			event.result = await player
				.chooseCardTarget({
					prompt: get.prompt2(event.skill),
					filterCard: true,
					selectCard: 2,
					position: "h",
					filterTarget: lib.filter.notMe,
					goon: game.hasPlayer(current => {
						return current != player && ai2(current) > 0;
					}),
					ai1(card) {
						if (!_status.event.goon) {
							return 0;
						}
						return 7 - get.value(card);
					},
					ai2,
				})
				.forResult();
		},
		async content(event, trigger, player) {
			const target = event.targets[0];
			await player.give(event.cards, target);
			let result;
			const targets = game.filterPlayer(current => {
				return current != player && current != target;
			});
			if (!targets.length) {
				return;
			}
			result =
				targets.length == 1
					? { bool: true, targets }
					: await player
							.chooseTarget(
								(card, player, target) => {
									return _status.event.targets?.includes(target);
								},
								`选择${get.translation(target)}使用【杀】或【决斗】的目标`,
								true
							)
							.set("target", target)
							.set("ai", target => {
								const evt = _status.event;
								const list = [null, "juedou"].concat(lib.inpile_nature);
								if (evt.target.hasSkill("ayato_zenshen")) {
									list.push("kami");
								}
								return Math.max.apply(
									Math,
									list.map(item => {
										const card = { name: "sha", isCard: true };
										if (item == "juedou") {
											card.name = "juedou";
										} else if (item) {
											card.nature = item;
										}
										if (!evt.target.canUse(card, target, false)) {
											return 0;
										}
										return get.effect(target, card, evt.target, evt.player);
									})
								);
							})
							.set("targets", targets)
							.forResult();
			if (!result?.bool) {
				return;
			}
			const target2 = result.targets[0];
			event.target2 = target2;
			player.line(target2);
			game.log(player, "选择了", target2);
			const list = lib.inpile_nature.slice(0);
			list.unshift(null);
			let vcards = [];
			if (target.hasSkill("ayato_zenshen")) {
				list.add("kami");
			}
			vcards = list
				.filter(nature => target.canUse({ name: "sha", isCard: true, nature }, target2, false))
				.map(nature => {
					return ["基本", "", "sha", nature];
				});
			if (target.canUse({ name: "juedou", isCard: true }, target2, false)) {
				vcards.push(["基本", "", "juedou"]);
			}
			if (!vcards.length) {
				if (!target.countCards("h")) {
					return;
				} else {
					result = { index: 1 };
				}
			} else if (!target.countCards("h")) {
				result = { index: 0 };
			} else {
				result = await target
					.chooseControl()
					.set("choiceList", [`视为对${get.translation(target2)}使用任意一种【杀】或【决斗】`, `将所有手牌交给${get.translation(player)}`])
					.forResult();
			}
			if (result?.index == 0) {
				result = await target
					.chooseButton([`眩惑：请选择要对${get.translation(target2)}使用的牌`, [vcards, "vcard"]], true)
					.set("target", target2)
					.set("direct", true)
					.set("ai", button => {
						const { player, target } = get.event();
						return get.effect(target, { name: button.link[2], isCard: true, nature: button.link[3] }, player, player);
					})
					.forResult();
				if (result?.bool) {
					await target.useCard({ name: result.links[0][2], isCard: true, nature: result.links[0][3] }, false, target2);
				}
			} else if (result?.index == 1) {
				await target.give(target.getCards("h"), player, "giveAuto");
			}
		},
		ai: {
			expose: 0.17,
			fireAttack: true,
			skillTagFilter(player) {
				return player.hasFriend();
			},
		},
	},
};

export const translate = {
	re_fazheng: "界法正",
	re_fazheng_prefix: "界",
	reenyuan: "恩怨",
	reenyuan1: "恩怨",
	reenyuan2: "恩怨",
	reenyuan_info: "当你获得一名其他角色的至少两张牌后，你可以令其摸一张牌。当你受到1点伤害后，你可令伤害来源选择一项：①失去1点体力。②交给你一张手牌。若此牌不为♥，则你摸一张牌。",
	rexuanhuo: "眩惑",
	rexuanhuo_info: "摸牌阶段结束时，你可以交给一名其他角色两张手牌，然后该角色选择一项：1. 视为对你选择的另一名角色使用任意一种【杀】或【决斗】，2. 交给你所有手牌。",
	"#reenyuan1": "善因得善果，恶因得恶报！",
	"#reenyuan2": "私我者赠之琼瑶，厌我者报之斧钺！",
	"#rexuanhuo1": "光以眩目，言以惑人。",
	"#rexuanhuo2": "我法孝直如何会害你？",
	"#re_fazheng:die": "恨未得见吾主，君临天下……",
};

export const characterTitle = {
	re_fazheng: "蜀汉的辅翼",
};

export const rank = "bp";

export const rarity = "rare";
