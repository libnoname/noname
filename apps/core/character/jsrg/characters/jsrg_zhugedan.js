import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	jsrg_zhugedan: {
		sex: "male",
		group: "wei",
		hp: 4,
		skills: ["jsrgzuozhan", "jsrgcuibing", "jsrglangan"],
		names: "诸葛|诞",
		clans: ["琅琊诸葛氏"],
	},
};

export const skill = {
	jsrgzuozhan: {
		audio: 4,
		logAudio: () => 2,
		trigger: {
			global: "phaseBefore",
			player: "enterGame",
		},
		filter(event, player) {
			return event.name != "phase" || game.phaseNumber == 0;
		},
		async cost(event, trigger, player) {
			const result = await player
				.chooseTarget([1, 2], lib.filter.notMe, get.prompt2(event.skill))
				.set("ai", target => {
					const player = get.player();
					let val = target.hp;
					if (get.attitude(player, target) > 0) {
						val *= 2;
					}
					return val;
				})
				.forResult();
			if (!result?.targets) {
				result.targets = [];
			}
			event.result = {
				bool: true,
				targets: [player, ...result.targets],
			};
		},
		async content(event, trigger, player) {
			player.markAuto("jsrgzuozhan", event.targets);
			event.targets.sort((a, b) => b.hp - a.hp);
			player.addMark("jsrgzuozhan_range", Math.min(event.targets[0].hp, 5));
			player.markSkill("jsrgzuozhan");
		},
		mod: {
			attackFrom(from, to, distance) {
				return distance - from.countMark("jsrgzuozhan_range");
			},
		},
		intro: {
			markcount(storage, player) {
				let num = 0;
				num += player.countMark("jsrgzuozhan_range");
				num -= player.countMark("jsrglangan_range");
				if (num == 0) {
					return null;
				}
				return num;
			},
			mark(dialog, storage, player) {
				if (storage) {
					dialog.addSmall([storage.map(key => key.name), "character"]);
				}
				let num = 0;
				num += player.countMark("jsrgzuozhan_range");
				num -= player.countMark("jsrglangan_range");
				if (num != 0) {
					dialog.addText(`攻击范围${num > 0 ? "+" : ""}${num}`);
				}
			},
		},
		group: "jsrgzuozhan_gain",
		subSkill: {
			gain: {
				audio: ["jsrgzuozhan3.mp3", "jsrgzuozhan4.mp3"],
				trigger: {
					global: "dieAfter",
				},
				filter(event, player) {
					if (!player.isIn() && event.player != player) {
						return false;
					}
					if (!player.getStorage("jsrgzuozhan").includes(event.player)) {
						return false;
					}
					return game.hasPlayer(current => current.isIn() && player.getStorage("jsrgzuozhan").includes(current));
				},
				forceDie: true,
				async cost(event, trigger, player) {
					event.result = await player
						.chooseTarget("坐瞻：令一名“坐瞻”角色获得" + player.countMark("jsrgzuozhan_range") + "张不同牌名的基本牌", true)
						.set("filterTarget", (card, player, target) => {
							return target.isIn() && player.getStorage("jsrgzuozhan").includes(target);
						})
						.set("ai", target => {
							return get.attitude(get.player(), target);
						})
						.forResult();
				},
				async content(event, trigger, player) {
					let cards = [],
						num = player.countMark("jsrgzuozhan_range");
					while (cards.length < num) {
						const card = get.discardPile(card => {
							if (get.type(card) != "basic") {
								return false;
							}
							if (!cards.length) {
								return true;
							}
							return cards.every(cardx => cardx.name != card.name);
						});
						if (card) {
							cards.add(card);
						} else {
							break;
						}
					}
					if (cards.length) {
						await event.targets[0].gain(cards, "gain2");
					}
				},
			},
		},
	},
	jsrgcuibing: {
		audio: 5,
		trigger: { player: "phaseUseEnd" },
		forced: true,
		logAudio(event, player) {
			const num = Math.min(
					5,
					game.countPlayer(current => player.inRange(current))
				),
				numx = player.countCards("h");
			if (num > numx) {
				return 2;
			}
			if (num == numx) {
				return ["jsrgcuibing5.mp3"];
			}
			return ["jsrgcuibing3.mp3", "jsrgcuibing4.mp3"];
		},
		async content(event, trigger, player) {
			const num = Math.min(
					5,
					game.countPlayer(current => player.inRange(current))
				),
				numx = player.countCards("h");
			if (numx > num) {
				await player.chooseToDiscard("h", numx - num, true, "allowChooseAll");
				let discard = numx - num,
					i = 0;
				while (game.hasPlayer(current => current.countCards("ej")) && i < discard) {
					const result = await player
						.chooseTarget("是否弃置场上的牌？", (card, player, target) => {
							return target.countCards("ej");
						})
						.set("ai", target => {
							let att = get.attitude(get.player(), target);
							if (att > 0 && target.countCards("j")) {
								return 1;
							}
							if (att < 0 && target.countCards("e")) {
								return 2;
							}
							return 0;
						})
						.forResult();
					if (result?.bool) {
						const result2 = await player.discardPlayerCard(result.targets[0], "ej", [1, discard - i]).forResult();
						if (result2?.bool && result2?.links?.length) {
							i += result2.links.length;
						} else {
							break;
						}
					} else {
						break;
					}
				}
			} else {
				await player.drawTo(num);
				player.addTempSkill("jsrgcuibing_keji");
			}
		},
		subSkill: {
			keji: {
				trigger: { player: "phaseDiscardBefore" },
				direct: true,
				charlotte: true,
				async content(event, trigger, player) {
					trigger.cancel();
				},
			},
		},
	},
	jsrglangan: {
		audio: 2,
		trigger: { global: "dieAfter" },
		forced: true,
		async content(event, trigger, player) {
			await player.recover();
			await player.draw(2);
			if (player.countMark("jsrglangan_range") < 3) {
				player.addMark("jsrglangan_range", 1, false);
			}
			player.markSkill("jsrgzuozhan");
		},
		ai: {
			threaten: 1.5,
		},
	},
};

export const translate = {
	jsrg_zhugedan: "兴诸葛诞",
	jsrg_zhugedan_prefix: "兴",
	jsrgzuozhan: "坐瞻",
	jsrgzuozhan_info: "游戏开始时，你选择你与至多两名其他角色，你的攻击范围+X（X为选择角色中最高的体力值且至多为5）。一名“坐瞻”角色死亡后，你令一名存活的“坐瞻”角色从弃牌堆获得至多X张牌名各不相同的基本牌。",
	jsrgcuibing: "摧冰",
	jsrgcuibing_info: "锁定技，出牌阶段结束时，你将手牌摸或弃至X张（X为你攻击范围内的角色且至多为5）。若你因此弃置了牌，你弃置场上至多等量张牌，否则跳过本回合弃牌阶段。",
	jsrglangan: "阑干",
	jsrglangan_info: "锁定技，其他角色死亡后，你回复1点体力并摸两张牌，然后你的攻击范围-1（至多-3）。",
	"#jsrgzuozhan1": "首义难成大事，且待吾之良机！",
	"#jsrgzuozhan2": "天下风云变幻，何须急于一时！",
	"#jsrgzuozhan3": "将军忠心可鉴，日月昭彰！",
	"#jsrgzuozhan4": "昭伯旧党皆为其诛，吾又岂能安坐！",
	"#jsrgcuibing1": "	内据淮南，外联孙吴，必可功成！",
	"#jsrgcuibing2": "淮南可与吴寇，亦不予汝司马一族！",
	"#jsrgcuibing3": "残阳孤城，当鉴吾之丹心！",
	"#jsrgcuibing4": "困兽之争，只求玉碎冰摧！",
	"#jsrgcuibing5": "再守数日，必得东吴援军！",
	"#jsrglangan1": "粮草不至，淮南岌岌可危……",
	"#jsrglangan2": "我大义之军，何以至此……",
	"#jsrg_zhugedan:die": "大义载天，守忠覆地！",
};

export const characterTitle = {
	jsrg_zhugedan: "护国孤獒",
};

export const rank = "bp";

export const rarity = "epic";
