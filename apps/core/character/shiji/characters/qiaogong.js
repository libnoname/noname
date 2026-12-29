import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	qiaogong: {
		sex: "male",
		group: "wu",
		hp: 3,
		skills: ["yizhu", "luanchou"],
		names: "桥|null",
	},
};

export const skill = {
	//桥公
	yizhu: {
		audio: 2,
		trigger: { player: "phaseJieshuBegin" },
		forced: true,
		locked: false,
		async content(event, trigger, player) {
			await player.draw(2);
			const hs = player.getCards("he");
			if (!hs.length) {
				return;
			}
			let cards;
			if (hs.length <= 2) {
				cards = hs;
			} else {
				const result = await player
					.chooseCard({
						prompt: "选择两张牌洗入牌堆",
						selectCard: 2,
						position: "he",
						forced: true,
					})
					.forResult();
				if (!result.bool || !result.cards?.length) {
					return;
				}
				cards = result.cards;
			}
			player.$throw(cards.length, 1000);
			const loseEvent = player.lose({
				cards,
				position: ui.cardPile,
			});
			loseEvent.insert_index = () => ui.cardPile.childNodes[get.rand(0, game.players.length * 2 - 2)];
			player.markAuto("yizhu", cards);
			await loseEvent;
			game.updateRoundNumber();
			await game.delayx();
		},
		intro: {
			mark(dialog, content, player) {
				if (player === game.me || player.isUnderControl()) {
					dialog.addAuto(content);
				} else {
					const names = [];
					for (const card of content) {
						names.add(card.name);
					}
					return get.translation(names);
				}
			},
		},
		group: ["yizhu_use", "yizhu_clear"],
		subSkill: {
			use: {
				audio: "yizhu",
				trigger: { global: "useCardToPlayer" },
				filter(event, player) {
					return player.storage.yizhu?.length && event.player !== player && event.targets.length === 1 && event.cards?.some(card => player.storage.yizhu.includes(card));
				},
				logTarget: "player",
				check(event, player) {
					return get.effect(event.targets[0], event.card, event.player, player) < 0;
				},
				prompt2(event, player) {
					return `令${get.translation(event.card)}无效`;
				},
				async content(event, trigger, player) {
					trigger.cancel();
					trigger.targets.length = 0;
					trigger.getParent().triggeredTargets1.length = 0;
					const list = trigger.cards.filter(card => player.storage.yizhu.includes(card));
					player.unmarkAuto("yizhu", list);
					await game.delayx();
				},
			},
			clear: {
				forced: true,
				locked: false,
				audio: "yizhu",
				trigger: {
					global: ["loseAfter", "cardsDiscardAfter", "loseAsyncAfter", "equipAfter"],
				},
				filter(event, player) {
					if (event.name !== "cardsDiscard") {
						if (event.position !== ui.discardPile) {
							return false;
						}
						if (
							!game.hasPlayer(current => {
								const evt = event.getl?.(current);
								return evt?.cards?.filterInD("od")?.length;
							})
						) {
							return false;
						}
					} else {
						const evt = event.getParent();
						if (evt?.relatedEvent?.name === "useCard") {
							return false;
						}
					}
					return event.cards.filterInD("od").some(card => (player.storage.yizhu ?? []).includes(card));
				},
				async content(event, trigger, player) {
					const cards = trigger.cards.filterInD("od").slice();
					player.unmarkAuto("yizhu", cards);
				},
			},
		},
	},
	luanchou: {
		audio: 2,
		enable: "phaseUse",
		usable: 1,
		selectTarget: 2,
		filterTarget: true,
		multitarget: true,
		multiline: true,
		async content(event, trigger, player) {
			const targets = event.targets;
			game.countPlayer(current => {
				const num = current.countMark("luanchou");
				if (num) {
					current.removeMark("luanchou", num);
				}
			});
			targets.sortBySeat();
			for (const i of targets) {
				i.addMark("luanchou", 1);
			}
		},
		global: ["gonghuan", "gonghuan_clear"],
		derivation: "gonghuan",
		marktext: "姻",
		intro: {
			name: "共患",
			content: () => lib.translate.gonghuan_info,
			onunmark: true,
		},
		ai: {
			order: 10,
			expose: 0.2,
			result: {
				target(player, target) {
					if (!ui.selected.targets.length) {
						return -Math.pow(target.hp, 3);
					}
					if (target.hp >= ui.selected.targets[0].hp) {
						return 0;
					}
					return Math.pow(ui.selected.targets[0].hp - target.hp, 3);
				},
			},
		},
	},
	gonghuan: {
		audio: 2,
		forceaudio: true,
		trigger: { global: "damageBegin4" },
		usable: 1,
		forced: true,
		logTarget: "player",
		filter(event, player) {
			return event.player.hp < player.hp && player.hasMark("luanchou") && event.player.hasMark("luanchou") && game.hasPlayer(current => current.hasSkill("luanchou"));
		},
		async content(event, trigger, player) {
			trigger._gonghuan_player = trigger.player;
			trigger.player = player;
		},
		ai: {
			effect: {
				target(card, player, target) {
					if (_status.luanchou_judging) {
						return;
					}
					if (get.tag(card, "damage") && target.hasMark("luanchou")) {
						let other = game.findPlayer(current => current !== target && current.hasMark("luanchou") && current.hp > target.hp && (!current.storage.counttrigger || !current.storage.counttrigger.gonghuan));
						if (!other) {
							return;
						}
						_status.luanchou_judging = true;
						const damageEffect = get.damageEffect(other, player, player, get.nature(card)) / get.attitude(player, player);
						let eff = [0, 0, 0, damageEffect];
						const vcard = get.autoViewAs(card);
						const damageCards = player.getCards("hs", cardx => {
							if (vcard.cards.some(cardxx => cardxx === cardx)) {
								return false;
							}
							return get.is.damageCard(cardx) && player.canUse(cardx, target);
						});
						let recheck = false;
						if (damageCards.length) {
							if (card.name == "sha" && damageCards.some(cardx => cardx.name === "sha") && player.getCardUsable(card) > 1) {
								recheck = true;
							} else if (damageCards.some(cardx => cardx.name !== "sha")) {
								recheck = true;
							}
						}
						if (player.hasFriend()) {
							recheck = true;
						}
						if (recheck) {
							eff = [0.2, 0, 0.3, damageEffect / 10];
						}
						delete _status.luanchou_judging;
						return eff;
					}
				},
			},
		},
		subSkill: {
			clear: {
				trigger: { player: "damageEnd" },
				forced: true,
				popup: false,
				filter(event, player) {
					return event._gonghuan_player;
				},
				async content(event, trigger, player) {
					player.removeMark("luanchou", player.countMark("luanchou"));
					trigger._gonghuan_player.removeMark("luanchou", trigger._gonghuan_player.countMark("luanchou"));
				},
			},
		},
	},
};

export const translate = {
	qiaogong: "桥公",
	yizhu: "遗珠",
	yizhu_info: "①结束阶段，你摸两张牌，然后将两张牌随机插入牌堆前2X张牌的位置中（X为角色数，选择牌的牌名对其他角色可见）。②其他角色使用“遗珠”牌指定唯一目标时，你可以取消此目标，然后你清除对应的“遗珠”标记。③当“遗珠”牌不因使用而进入弃牌堆后，你清除对应的“遗珠”标记。",
	luanchou: "鸾俦",
	luanchou_info: `出牌阶段限一次，你可令两名角色获得“姻”标记并清除原有标记。拥有“姻”标记的角色视为拥有技能${get.poptip("gonghuan")}。`,
	gonghuan: "共患",
	gonghuan_info: "锁定技，每回合限一次，一名其他角色受到伤害时，若其拥有“姻”标记且其体力值小于你，则你将伤害转移给自己。此伤害结算结束后，你与其移去“姻”标记。",
	"#yizhu1": "老夫有二女，视之如明珠。",
	"#yizhu2": "将军若得遇小女，万望护送而归。",
	"#luanchou1": "愿汝永结鸾俦，以期共盟鸳蝶。",
	"#luanchou2": "夫妻相濡以沫，方可百年偕老。",
	"#qiaogong:die": "为父所念，为汝二人啊……",
	"#gonghuan1": "曹魏势大，吴蜀当共拒之。",
	"#gonghuan2": "两国得此联姻，邦交更当稳固。",
};

export const characterTitle = {
	qiaogong: "高风顾望",
};

export const characterIntro = {
	qiaogong: "桥公，亦作“乔公”，名字不详，是中国汉末三国时期的长者，江东二乔的父亲，三国时期庐江郡皖县（今安徽潜山）人，中国长篇古典名著《三国演义》中称之为“乔国老”。",
};

export const rank = "d";

export const rarity = "junk";
