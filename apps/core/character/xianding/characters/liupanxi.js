import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	liupanxi: {
		sex: "female",
		group: "shu",
		hp: 4,
		skills: ["dcxunxiang", "dczhiyao"],
	},
};

export const skill = {
	//刘盼兮
	dcxunxiang: {
		audio: 2,
		trigger: { player: "useCardAfter" },
		filter(event, player) {
			return !player.getStorage("dcxunxiang_used").includes(get.suit(event.card));
		},
		async content(event, trigger, player) {
			const suit = get.suit(trigger.card);
			player.addTempSkill(`${event.name}_used`);
			player.markAuto(`${event.name}_used`, [suit]);
			const num = 4 + player.countMark(event.name);
			let cards = get.cards(num, true);
			await player.viewCards("寻香：牌堆顶的牌", cards);
			player.setStorage(
				`${event.name}_used2`,
				cards.filter(card => get.suit(card) !== suit),
				true
			);
			cards = cards.filter(card => get.suit(card) === suit);
			if (cards.length) {
				await player.gain({ cards, animate: "draw" });
			} else {
				player.popup("杯具");
			}
			const suits = player
				.getAllHistory("useCard")
				.slice()
				.flatMap(evt => get.suit(evt.card))
				.unique();
			let mark = 0;
			if (suits.length >= 2 && num < 5) {
				mark++;
			}
			if (suits.length >= 4 && num < 6) {
				mark++;
			}
			if (mark > 0) {
				player.addMark(event.name, mark, false);
			}
		},
		intro: { content: "此技能观看牌数+#" },
		subSkill: {
			used: {
				charlotte: true,
				onremove(player, skill) {
					delete player.storage[skill];
					delete player.storage[`${skill}2`];
				},
				intro: {
					name: "寻香",
					mark(dialog, storage, player) {
						dialog.addText(`本回合已使用${get.translation(storage)}牌`);
						const cards = player.storage.dcxunxiang_used2;
						if (cards?.length) {
							dialog.addText("上次发动此技能亮出的牌");
							dialog.addAuto(cards);
						}
					},
				},
				marktext: "香",
			},
		},
	},
	dczhiyao: {
		audio: 2,
		enable: "phaseUse",
		filter(event, player) {
			return player.hasCards("he", card => get.info("dczhiyao").filterCard(card, player)) && game.hasPlayer(current => get.info("dczhiyao").filterTarget(null, player, current));
		},
		filterCard(card, player) {
			if (!["tao", "jiu", "shunshou", "wugu"].includes(card.name) && !["equip4", "equip3", "equip3_4"].includes(get.subtype(card))) {
				return false;
			}
			return lib.filter.cardDiscardable(card, player, "dczhiyao");
		},
		selectCard: [1, Infinity],
		position: "he",
		complexCard: true,
		check(card) {
			if (!ui.selected.cards?.length) {
				return 114514 - get.value(card);
			}
			return 0;
		},
		filterTarget(card, player, target) {
			return !player.getStorage("dczhiyao_used").includes(target);
		},
		lose: false,
		discard: false,
		delay: 0,
		async content(event, trigger, player) {
			const { cards, target } = event;
			await player.modedDiscard({ cards });
			player.addTempSkill(`${event.name}_used`);
			player.markAuto(`${event.name}_used`, [target]);
			//用过一次就清除记录
			player.setStorage("dcxunxiang_used2", [], true);
			const num = cards.length * 2;
			for (let i = 0; i < num; i++) {
				if (!target?.isIn()) {
					return;
				}
				const result = await target
					.judge(card => {
						const player = get.player();
						switch (get.suit(card)) {
							case "heart":
								if (player.isDamaged()) {
									return 2;
								}
								return 0.5;
							case "club":
								return 1;
							case "spade":
								if (player.hasCards("he")) {
									return -1;
								}
								return 0;
							case "diamond":
								return -2;
							default:
								return 0;
						}
					})
					.set("judge2", result => (result.bool ? true : false))
					.forResult();
				switch (result?.suit) {
					case "diamond":
						await target.damage({ num: 1, source: player, nature: "fire" });
						break;
					case "spade":
						if (target.hasDiscardableCards(target, "he")) {
							await target.randomDiscard({ num: 2, discarder: player, random: false, position: "he" });
						}
						break;
					case "heart":
						await target.gain({ cards: [result.card], animate: "gain2" });
						await target.recover();
						break;
					case "club":
						await target.gain({ cards: [result.card], animate: "gain2", gaintag: ["dczhiyao_tag"] });
						target.addSkill("dczhiyao_tag");
						break;
					default:
						break;
				}
			}
		},
		ai: {
			order(item, player) {
				player ??= get.player();
				//演一下只有用了寻香后再开始
				let suits = (player.storage.dcxunxiang_used2 ?? []).map(card => get.suit(card)).slice(0, 2);
				if (!suits.length) {
					return 1;
				}
				//不演了直接透视牌堆顶前两张牌（防止被无中生有等牌干扰）
				const cards = Array.from(ui.cardPile.childNodes).slice(0, 2);
				if (cards.length) {
					suits = cards.map(card => get.suit(card));
				}
				if (suits.every(suit => ["diamond", "spade"].includes(suit)) && game.hasPlayer(current => get.attitude(player, current) < 0)) {
					return 114514;
				}
				if (suits.every(suit => ["heart", "club"].includes(suit))) {
					return 114514;
				}
				return 5;
			},
			result: {
				player(player, target) {
					const cards = player.storage.dcxunxiang_used2;
					if (!cards?.length) {
						return -1;
					}
					return 1;
				},
				target(player, target) {
					//演一下
					let suits = (player.storage.dcxunxiang_used2 ?? []).slice().map(card => get.suit(card));
					const list = [];
					if (suits?.length) {
						let num = 0;
						//不演了直接透视
						const cards = Array.from(ui.cardPile.childNodes).slice(0, 2);
						if (cards?.length) {
							suits = cards.map(card => get.suit(card));
						}
						game.countPlayer(current => {
							for (const suit of suits) {
								switch (suit) {
									case "diamond":
										num += get.damageEffect(current, player, player, "fire");
										break;
									case "heart":
										num += get.recoverEffect(current, player, player) + get.effect(current, { name: "draw" }, player, player);
										break;
									case "spade":
										num += get.effect(current, { name: "guohe_copy", position: "he" }, player, player) * 2;
										break;
									case "club":
										num += get.effect(current, { name: "draw" }, player, player) * 1.5;
										break;
								}
							}
							list.push([current, num]);
						});
					}
					if (list.length) {
						list.sort((a, b) => b[1] - a[1]);
						if (list[0][1] > 0) {
							return target === list[0][0];
						}
					}
				},
			},
		},
		subSkill: {
			used: { charlotte: true, onremove: true },
			tag: {
				charlotte: true,
				onremove(player, skill) {
					player.removeGaintag(skill);
				},
				silent: true,
				popup: false,
				firstDo: true,
				mod: {
					cardUsable(card) {
						if (get.number(card) === "unsure" || card.cards?.some(card => card.hasGaintag("dczhiyao_tag"))) {
							return Infinity;
						}
					},
				},
				trigger: { player: "useCard1" },
				filter(event, player) {
					return (
						event.addCount !== false &&
						player.hasHistory("lose", evt => {
							if (evt.getParent() !== event) {
								return false;
							}
							return Object.values(evt.gaintag_map).flat().includes("dczhiyao_tag");
						})
					);
				},
				async content(event, trigger, player) {
					trigger.addCount = false;
					const stat = player.getStat().card;
					const name = trigger.card.name;
					if (typeof stat[name] === "number") {
						stat[name]--;
					}
				},
			},
		},
	},
};

export const translate = {
	liupanxi: "刘盼兮",
	dcxunxiang: "寻香",
	dcxunxiang_info: "每回合每种花色限一次，你使用牌结算后，你可观看牌堆顶四张牌，并获得与使用牌花色相同的牌，本局游戏你使用过的牌花色首次达到2与4时，此技能观看牌数+1。",
	dczhiyao: "制肴",
	dczhiyao_info: "出牌阶段每名角色限一次，你可弃置任意张【桃】、【酒】、【顺手牵羊】、【五谷丰登】、坐骑牌并选择一名角色，每弃置一张牌令其进行两次判定，判定结果为：方块：受到1点火焰伤害；黑桃：随机弃置两张牌；梅花：获得此牌且使用无次数限制；红桃：获得此牌并回复1点体力。",
	"#dcxunxiang1": "提篮寻百味，晚来作汤羹。",
	"#dcxunxiang2": "小锄刨玉节，巧炙易牙惊。",
	"#dczhiyao1": "人间烟火气，半是菜饭香。",
	"#dczhiyao2": "洗盏烹鲜鲤，岁岁年年庆有余。",
	"#liupanxi:die": "父皇，不要吃太胖哦！",
};

export const characterTitle = {
	liupanxi: "慧心拾味",
};

export const characterIntro = {
	liupanxi: "刘盼兮，游卡桌游《三国杀》中虚构的人物，设定为蜀后主刘禅之女。<br>刘禅极为宠爱刘盼兮，一年冬天小刘盼兮生病，非要看到花园迎春花开才肯吃药，刘禅便让内府用价值千金的蜀锦编织成满园花朵来哄她吃药。<br>刘盼兮聪明伶俐，对庖厨很感兴趣，常出没山野间寻找食材。一年刘禅大病，水米入口即吐。看到父亲病重，刘盼兮很着急，她思忖良久，看到沸腾的釜有了主意，于是架起锅子，亲自挑选蜀中特产的花椒、茱萸、姜、蒜，又加入秘方调料，以九宫格分别烹煮麻辣、鲜香、酸汤、菌菇等九种汤底。刘禅闻之食欲大振，疾病也渐渐好转。<br>此后刘盼兮常制作小食供刘禅品尝，蜀汉亡国后隐居避世。",
};

export const rank = "b";

export const rarity = "rare";
