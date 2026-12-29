import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	xin_guozhao: {
		sex: "female",
		group: "wei",
		hp: 3,
		skills: ["yichong", "wufei"],
	},
};

export const skill = {
	//郭照
	yichong: {
		initSkill(skill) {
			if (!lib.skill[skill]) {
				lib.skill[skill] = {
					charlotte: true,
					onremove: true,
					mark: true,
					marktext: "雀",
					intro: {
						markcount(storage) {
							return (storage || 0).toString();
						},
						content(storage) {
							return "已被掠夺" + (storage || 0) + "张牌";
						},
					},
				};
				lib.translate[skill] = "易宠";
				lib.translate[skill + "_bg"] = "雀";
			}
		},
		getLimit: 1,
		audio: 2,
		trigger: { player: "phaseZhunbeiBegin" },
		filter(event, player) {
			return game.hasPlayer(current => current != player);
		},
		async cost(event, trigger, player) {
			event.result = await player
				.chooseTarget(get.prompt("yichong"), "选择一名其他角色并选择一个花色，获得其此花色的所有牌并令其获得“雀”标记", lib.filter.notMe)
				.set("ai", target => {
					const player = get.player();
					const att = get.attitude(player, target);
					if (att > 0) {
						return 0;
					}
					const getNum = function (player) {
						const list = [];
						for (const i of lib.suit) {
							list.push(player.countCards("he", { suit: i }) + 3);
						}
						return list.sort((a, b) => b - a)[0];
					};
					return getNum(target) + target.countCards("h") / 10;
				})
				.forResult();
		},
		async content(event, trigger, player) {
			const target = event.targets[0];
			const result = await player
				.chooseControl(lib.suit.slice(0).reverse())
				.set("prompt", "请声明一个花色")
				.set("ai", () => {
					const target = _status.event.target,
						cards = target.getCards("he");
					const suits = lib.suit.slice(0);
					suits.sort(function (a, b) {
						var num = function (suit) {
							return cards.filter(function (card) {
								return get.suit(card) == suit;
							}).length;
						};
						return num(b) - num(a);
					});
					return suits[0];
				})
				.set("target", target)
				.forResult();
			if (!result?.control) {
				return;
			}
			const suit = result.control;
			event.suit = suit;
			player.chat(get.translation(suit + 2));
			game.log(player, "选择了", "#y" + get.translation(suit + 2));
			const cards = target.getCards("he", card => {
				return lib.filter.canBeGained(card, target, player) && get.suit(card) == suit;
			});
			if (cards.length) {
				await player.gain(cards, target, "giveAuto", "bySelf");
			}
			player.storage.yichong = suit;
			player.markSkill("yichong");
			const skill = `yichong_${player.playerid}`;
			game.broadcastAll(lib.skill.yichong.initSkill, skill);
			game.broadcastAll(
				function (player, suit) {
					if (player.marks.yichong) {
						player.marks.yichong.firstChild.innerHTML = get.translation(suit);
					}
				},
				player,
				suit
			);
			game.countPlayer(function (current) {
				current.removeSkill(`yichong_${player.playerid}`);
				if (current == target) {
					target.addSkill(`yichong_${player.playerid}`);
				}
			});
			player.addTempSkill("yichong_clear", { player: "phaseBegin" });
		},
		onremove: true,
		intro: { content: "拥有“雀”标记的角色得到$牌后，你获得之" },
		group: "yichong_gain",
		subSkill: {
			gain: {
				audio: "yichong",
				trigger: { global: ["gainAfter", "loseAsyncAfter"] },
				filter(event, player) {
					if (!player.storage.yichong) {
						return false;
					}
					return game.hasPlayer(function (current) {
						if (!event.getg(current).length || !current.hasSkill(`yichong_${player.playerid}`)) {
							return false;
						}
						if (current.countMark(`yichong_${player.playerid}`) >= lib.skill.yichong.getLimit) {
							return false;
						}
						return event.getg(current).some(card => get.suit(card, current) == player.storage.yichong && lib.filter.canBeGained(card, current, player));
					});
				},
				forced: true,
				async content(event, trigger, player) {
					const target = game.findPlayer(function (current) {
						if (!trigger.getg(current).length || !current.hasSkill(`yichong_${player.playerid}`)) {
							return false;
						}
						if (current.countMark(`yichong_${player.playerid}`) >= lib.skill.yichong.getLimit) {
							return false;
						}
						return trigger.getg(current).some(card => get.suit(card, current) == player.storage.yichong && lib.filter.canBeGained(card, current, player));
					});
					let cards = trigger.getg(target).filter(card => get.suit(card, target) == player.storage.yichong && lib.filter.canBeGained(card, target, player));
					const num = lib.skill.yichong.getLimit - target.countMark(`yichong_${player.playerid}`);
					cards = cards.randomGets(num);
					if (cards.length) {
						await player.gain(cards, target, "giveAuto");
						target.addMark(`yichong_${player.playerid}`, cards.length, false);
					}
				},
			},
			clear: {
				charlotte: true,
				onremove(player) {
					game.countPlayer(function (current) {
						current.removeSkill(`yichong_${player.playerid}`);
					});
				},
			},
		},
	},
	wufei: {
		audio: 2,
		trigger: { source: "damageBefore" },
		filter(event, player, name) {
			const target = game.findPlayer(current => current.hasSkill(`yichong_${player.playerid}`));
			if (!target) {
				return false;
			}
			return event.card && (event.card.name == "sha" || (get.type(event.card) == "trick" && get.is.damageCard(event.card)));
		},
		forced: true,
		locked: false,
		logTarget(event, player) {
			return game.findPlayer(current => current.hasSkill(`yichong_${player.playerid}`));
		},
		async content(event, trigger, player) {
			const target = event.targets[0];
			trigger.source = target;
			game.log(target, "成为了", trigger.card, "的伤害来源");
		},
		ai: { combo: "yichong" },
		group: "wufei_damage",
		subSkill: {
			damage: {
				audio: "wufei",
				trigger: { player: "damageEnd" },
				filter(event, player, name) {
					const target = game.findPlayer(current => current.hasSkill(`yichong_${player.playerid}`));
					if (!target) {
						return false;
					}
					const num = target.getHp();
					return num > 3 && num > player.getHp();
				},
				async cost(event, trigger, player) {
					const target = game.findPlayer(current => current.hasSkill(`yichong_${player.playerid}`));
					event.result = await player
						.chooseBool(get.prompt(event.skill, target), `令${get.translation(target)}受到1点无来源伤害`)
						.set("choice", get.damageEffect(target, player, player) > 0)
						.forResult();
				},
				logTarget(event, player) {
					return game.findPlayer(current => current.hasSkill(`yichong_${player.playerid}`));
				},
				async content(event, trigger, player) {
					const target = event.targets[0];
					await target.damage("nosource");
				},
			},
		},
	},
};

export const translate = {
	xin_guozhao: "手杀郭照",
	xin_guozhao_prefix: "手杀",
	yichong: "易宠",
	yichong_info: "①准备阶段，你可以选择一名其他角色并选择一个花色，然后你获得其所有此花色的牌，移除场上的所有“雀”标记，令其获得“雀”标记直到你的下个回合开始。②拥有“雀”标记的角色获得你最后一次发动〖易宠①〗选择的花色的牌后，你获得这些牌（你至多通过每个“雀”得到一张牌）。",
	wufei: "诬诽",
	wufei_info: "若场上存在拥有“雀”标记的角色A，则：①你即将由【杀】或伤害类普通锦囊牌造成的伤害的来源为A。②当你受到伤害后，若A的体力值大于3且大于你，则你可以令A受到1点无来源伤害。",
	"#yichong1": "处椒房之尊，得陛下隆宠！",
	"#yichong2": "三千宠爱？当聚于我一身！",
	"#wufei1": "巫蛊实乃凶邪之术，陛下不可不察！",
	"#wufei2": "妾不该多言，只怕陛下为其所害。",
	"#xin_guozhao:die": "不觉泪下……沾衣裳……",
};

export const characterTitle = {
	xin_guozhao: "文德皇后",
};

export const rank = "bm";

export const rarity = "junk";
