import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	zhujianping: {
		sex: "male",
		group: "qun",
		hp: 3,
		skills: ["dcxiangmian", "dctianji"],
	},
};

export const skill = {
	dcxiangmian: {
		audio: 2,
		enable: "phaseUse",
		usable: 1,
		filter(event, player) {
			return game.hasPlayer(current => lib.skill.dcxiangmian.filterTarget(null, player, current));
		},
		filterTarget(card, player, target) {
			return !player.getStorage("dcxiangmian").includes(target) && player !== target;
		},
		async content(event, trigger, player) {
			const target = event.target;
			const result = await target
				.judge({
					judge: card => -2 / Math.sqrt(get.number(card, false)),
					judge2: result => result.bool === false,
				})
				.forResult();
			player.markAuto("dcxiangmian", [target]);
			target.addSkill("dcxiangmian_countdown");
			if (!target.storage["dcxiangmian_countdown"]) {
				target.storage["dcxiangmian_countdown"] = [];
			}
			target.storage["dcxiangmian_countdown"].push(player.playerid, result.suit, result.number);
			target.markSkill("dcxiangmian_countdown");
		},
		intro: { content: "已对$发动过技能" },
		ai: {
			expose: 0.3,
			order: 10,
			result: { target: -5 },
		},
		subSkill: {
			countdown: {
				trigger: { player: "useCardAfter" },
				mark: true,
				marktext: "💀",
				silent: true,
				forced: true,
				charlotte: true,
				intro: {
					markcount(storage) {
						if (!storage) {
							return;
						}
						const list = storage.filter((_, index) => index % 3 === 2);
						return Math.min(...list);
					},
					content(storage, player) {
						if (!storage) {
							return;
						}
						const count = Math.min(...storage.filter((_, index) => index % 3 === 2));
						const suits = Array.from({ length: storage.length / 3 }, (_, index) => get.translation(storage[index * 3 + 1]));
						return `使用${get.cnNumber(count)}张牌后，或使用一张${suits.join("、")}后，失去等同于体力值的体力`;
					},
				},
				filter(event, player) {
					return player.getStorage("dcxiangmian_countdown").length > 0;
				},
				async content(event, trigger, player) {
					const storage = player.getStorage("dcxiangmian_countdown");
					const suit = get.suit(trigger.card, player);
					storage.forEach((value, index) => {
						if (index % 3 !== 2) {
							return;
						}
						if (storage[index - 1] === suit) {
							storage[index] = 0;
						} else {
							storage[index]--;
						}
					});
					player.markSkill("dcxiangmian_countdown");
					for (let expiredIndex = storage.findIndex((value, index) => index % 3 === 2 && value <= 0); expiredIndex !== -1; expiredIndex = storage.findIndex((value, index) => index % 3 === 2 && value <= 0)) {
						if (!event.isMine() && !event.isOnline()) {
							game.delayx();
						}
						player.logSkill("dcxiangmian_countdown");
						storage.splice(expiredIndex - 2, 3);
						if (!storage.length) {
							player.removeSkill("dcxiangmian_countdown");
						}
						if (player.hp > 0) {
							player.loseHp(player.hp);
						}
					}
				},
				ai: {
					effect: {
						player_use(card, player, target) {
							if (typeof card !== "object") {
								return;
							}
							const storage = player.getStorage("dcxiangmian_countdown");
							const imminent = Array.from({ length: storage.length / 3 }, (_, index) => index).some(index => storage[index * 3 + 2] === 1 || get.suit(card, player) === storage[index * 3 + 1]);
							if (!imminent) {
								return;
							}
							if (!player.canSave(player) && !get.tag(card, "save")) {
								return [0, -100, 0, 0];
							}
							return [1, -2 * player.hp, 1, 0];
						},
					},
				},
			},
		},
	},
	dctianji: {
		audio: 2,
		trigger: { global: "cardsDiscardAfter" },
		forced: true,
		filter(event, player) {
			const evt = event.getParent().relatedEvent;
			return evt && evt.name === "judge" && event.cards.filterInD("d").length;
		},
		async content(event, trigger, player) {
			const card = trigger.cards[0];
			const cards = [];
			const func = ["type2", "suit", "number"];
			for (const fn of func) {
				const cardx = get.cardPile2(cardxx => {
					if (get[fn](card, player) === get[fn](cardxx, player) && !cards.includes(cardxx)) {
						return true;
					}
				}, "random");
				if (cardx) {
					cards.push(cardx);
				}
			}
			/*if(cards.length&&!player.isMaxHandcard(true)) player.draw();
			else*/ if (cards.length) {
				player.gain(cards, "gain2");
			}
		},
	},
};

export const translate = {
	zhujianping: "朱建平",
	dcxiangmian: "相面",
	dcxiangmian_info: "出牌阶段限一次。你可以令一名其他角色判定，然后你不能再对其发动此技能，其获得以下效果：当其使用结果的花色的牌后，或当其使用X张牌后（X为结果的点数），其失去等同于其体力值的体力。",
	dctianji: "天机",
	dctianji_info: "锁定技，当判定牌进入弃牌堆后，你从牌堆随机获得分别与该牌类型、花色和点数相同的牌各一张。",
	"#dcxiangmian1": "以吾之见，阁下命不久矣。",
	"#dcxiangmian2": "印堂发黑，将军危在旦夕。",
	"#dctianji1": "顺天而行，坐收其利。",
	"#dctianji2": "只可意会，不可言传。",
	"#zhujianping:die": "天机，不可泄露啊……",
};

export const characterTitle = {
	zhujianping: "识面知秋",
};

export const characterIntro = {
	zhujianping: "朱建平（生卒年不详），汉末三国时期沛国（今安徽省）人。精通相术，于街巷之间为人相面，效果非常灵验。三国时，他在街头巷尾给人们看相。曹丕做五官将时，请他看相，朱建平说：将军寿命80，40会有小难，愿您多多保护。 又说曹彪：您居于自己的封国，到57当遭兵灾，要好好提防此事。 结果曹丕40去世，曹彪57岁时，犯了与王凌合谋罪，被赐死。他的妙算，都这么准确，即使是唐举，许负也比不上。时人将他与平原郡相士管公明并称为“朱”、“管”。",
};

export const rank = "bp";

export const rarity = "rare";
