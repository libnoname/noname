import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	hm_gaosheng: {
		sex: "male",
		group: "qun",
		hp: 5,
		skills: ["hm_xiongshi", "hm_difeng"],
	},
};

export const skill = {
	//高升
	hm_xiongshi: {
		global: "hm_xiongshi_global",
		mark: true,
		intro: {
			markcount: "expansion",
			mark(dialog, content, player) {
				const cards = player.getExpansions("hm_xiongshi");
				if (cards && cards.length) {
					if (player === game.me || player.isUnderControl()) {
						dialog.addAuto(cards);
					} else {
						return `共有${get.cnNumber(cards.length)}张“凶势”`;
					}
				}
			},
			content(content, player) {
				const cards = player.getExpansions("hm_xiongshi");
				if (cards && cards.length) {
					if (player === game.me || player.isUnderControl()) {
						return get.translation(cards);
					}
					return `共有${get.cnNumber(cards.length)}张“凶势”`;
				}
			},
		},
		subSkill: {
			global: {
				audio: "hm_xiongshi",
				enable: "phaseUse",
				filter(event, player) {
					if (player.hasSkill("hm_xiongshi_used")) {
						return false;
					}
					return player.countCards("he") && game.hasPlayer(current => current.hasSkill("hm_xiongshi"));
				},
				log: false,
				delay: false,
				filterCard: true,
				discard: false,
				lose: false,
				position: "he",
				prompt() {
					const player = _status.event.player;
					const list = game.filterPlayer(current => current.hasSkill("hm_xiongshi"));
					if (list.length === 1 && list[0] === player) {
						return "将一张牌置于你的武将牌上";
					}
					let str = `将一张牌置于${get.translation(list)}`;
					if (list.length > 1) {
						return (str += "其中一人的武将牌上");
					}
					return (str += "的武将牌上");
				},
				filterTarget(card, player, target) {
					return target.hasSkill("hm_xiongshi");
				},
				check(card) {
					return 8 - get.value(card);
				},
				async content(event, trigger, player) {
					const { targets, cards } = event;
					targets[0].addToExpansion(cards, player, "giveAuto").gaintag.add("hm_xiongshi");
					player.addTempSkill("hm_xiongshi_used", { player: "phaseUseAfter" });
				},
				ai: {
					order: 2,
					threaten: 1.5,
					result: {
						player(player, target) {
							const owner = game.findPlayer(current => current.hasSkill("hm_xiongshi"));
							if (owner) {
								return get.attitude(player, owner);
							}
						},
					},
				},
			},
			used: {
				charlotte: true,
			},
		},
	},
	hm_difeng: {
		trigger: {
			global: ["loseAfter", "loseAsyncAfter", "addToExpansionAfter"],
		},
		getIndex(event, player) {
			return game.filterPlayer(target => event.getl?.(target)?.cards2?.length > 0);
		},
		filter(event, player, name, target) {
			if (!target?.isIn()) {
				return false;
			}
			if (event.name === "addToExpansion") {
				return true;
			}
			return event.getlx !== false && (event.toStorage === true || event.type === "addToExpansion");
		},
		forced: true,
		logTarget(event, player, name, target) {
			return target;
		},
		async content(event, trigger, player) {
			await game.asyncDraw([player, ...event.targets].sortBySeat());
		},
		group: "hm_difeng_damage",
		subSkill: {
			damage: {
				trigger: {
					player: "damageBegin3",
					source: "damageBegin1",
				},
				filter(event, player) {
					return event.source?.isIn() && player.countCards("xs") > 0;
				},
				async cost(event, trigger, player) {
					const { source } = trigger;
					const cards = player.getCards("xs", card => !card._cardid);
					const next = source.chooseCardButton("弃置一张牌令此伤害+1", cards);
					const result = await next.forResult();
					event.result = {
						bool: result.bool,
						cost_data: result.links,
					};
				},
				async content(event, trigger, player) {
					const { cost_data } = event;
					await player.loseToDiscardpile(cost_data);
					trigger.num++;
				},
			},
		},
	},
};

export const translate = {
	hm_gaosheng: "高升",
	hm_xiongshi: "凶势",
	hm_xiongshi_info: "每名角色的出牌阶段限一次，其可以将一张手牌置于你的武将牌上。",
	hm_difeng: "地锋",
	hm_difeng_info: "锁定技，当一名角色将牌置于武将牌上后，你与其各摸一张牌；你造成或受到伤害时，伤害来源可以弃置你武将牌上一张牌，令此伤害+1。",
};

export const characterTitle = {
	hm_gaosheng: "地公之锋",
};

export const characterIntro = {
	hm_gaosheng: "高升，黄巾军将领，张宝部将，于《三国演义》第2回登场。在朱儁等官军的攻势下，被张飞于阵前斩杀。",
};

export const rank = "c";

export const rarity = "junk";
