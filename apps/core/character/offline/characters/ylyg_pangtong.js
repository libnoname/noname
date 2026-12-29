import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	ylyg_pangtong: {
		sex: "male",
		group: "shu",
		hp: 3,
		skills: ["ylygxiangxing", "ylyglianhuan", "ylygniepan"],
	},
};

export const skill = {
	//雁翎庞统
	ylygxiangxing: {
		locked: true,
		derivation: ["reyingzi", "rebiyue"],
		global: ["ylygxiangxing_yingzi", "ylygxiangxing_biyue"],
	},
	ylygxiangxing_yingzi: {
		inherit: "reyingzi",
		filter(event, player) {
			return game.hasPlayer(target => target !== player && target.hasSkill("ylygxiangxing")) && !event.numFixed;
		},
		mod: {
			maxHandcardBase(player, num) {
				if (game.hasPlayer(target => target !== player && target.hasSkill("ylygxiangxing"))) {
					return player.maxHp;
				}
			},
		},
	},
	ylygxiangxing_biyue: {
		inherit: "rebiyue",
		frequent: false,
		filter(event, player) {
			return game.hasPlayer(target => target !== player && target.hasSkill("ylygxiangxing"));
		},
	},
	ylyglianhuan: {
		enable: "phaseUse",
		filterCard: true,
		viewAsFilter(player) {
			return player.countCards("hes") > 0;
		},
		usable(skill, player) {
			return game.shuffleNumber + 1;
		},
		viewAs: {
			name: "tiesuo",
		},
		position: "hes",
		onuse(result, player) {
			player.addTempSkill(`${result.skill}_effect`);
		},
		subSkill: {
			effect: {
				charlotte: true,
				forced: true,
				trigger: {
					player: "useCardAfter",
				},
				filter(event, player) {
					return event.skill === "ylyglianhuan" && event.targets?.length === 2 && event.targets.some(target => target.countCards("h") > 0);
				},
				logTarget: "targets",
				async content(event, trigger, player) {
					const { targets } = event;
					const lose_list = [];
					let cards = [];
					targets.forEach(current => {
						const hs = current.getCards("h");
						if (hs.length) {
							cards.addArray(hs);
							current.$throw(hs.length, 500);
							game.log(current, "将", get.cnNumber(hs.length), "张牌置入了处理区");
							lose_list.push([current, hs]);
						}
					});
					if (lose_list.length) {
						await game
							.loseAsync({
								lose_list,
							})
							.setContent("chooseToCompareLose");
					}
					await game.delay();
					cards = cards.filterInD();
					const list = [];
					const num = Math.floor(cards.length / 2);
					targets.forEach(target => {
						const gain = cards.randomRemove(num);
						if (gain.length) {
							list.push([target, gain]);
							game.log(target, "获得了", get.cnNumber(gain.length), "张牌");
						}
					});
					await game
						.loseAsync({
							gain_list: list,
							player,
							animate: "draw",
						})
						.setContent("gaincardMultiple");
					cards = cards.filterInD();
					if (cards.length) {
						game.log(player, "获得了", get.cnNumber(cards.length), "张牌");
						await player.gain({ cards, animate: "draw" });
					}
				},
			},
		},
	},
	ylygniepan: {
		enable: "chooseToUse",
		limited: true,
		skillAnimation: true,
		animationColor: "fire",
		filter(event, player) {
			if (event.type === "dying") {
				if (player !== event.dying) {
					return false;
				}
				return true;
			}
			return false;
		},
		async content(event, trigger, player) {
			player.awakenSkill(event.name);
			player.addSkill(`${event.name}_restore`);
			await player.draw({ num: 3 });
			await player.recoverTo(3);
			const result = await player
				.chooseTarget({
					prompt: "涅槃：对一名角色造成2点火焰伤害",
					filterTarget: lib.filter.all,
					ai(target) {
						return get.damageEffect(target, get.player(), get.player(), "fire");
					},
					forced: true,
				})
				.forResult();
			const { targets } = result;
			if (!targets.length) {
				return;
			}
			const [target] = targets;
			player.line(target, "fire");
			await target.damage({ num: 2, nature: "fire" });
		},
		ai: {
			order: 0.5,
			skillTagFilter(player, tag, target) {
				if (player !== target || player.storage.ylygniepan) {
					return false;
				}
			},
			save: true,
			result: {
				player: 10,
			},
		},
		subSkill: {
			restore: {
				forced: true,
				charlotte: true,
				trigger: {
					global: "washCard",
				},
				async content(event, trigger, player) {
					player.removeSkill(event.name);
					player.refreshSkill("ylygniepan");
				},
			},
		},
	},
};

export const translate = {
	ylyg_pangtong: "雁翎庞统",
	ylyg_pangtong_prefix: "雁翎",
	ylygxiangxing: "相形",
	ylygxiangxing_info: `锁定技，其他角色视为拥有${get.poptip("reyingzi")}${get.poptip("rebiyue")}。`,
	ylygxiangxing_yingzi: "英姿",
	ylygxiangxing_yingzi_info: "锁定技，摸牌阶段摸牌时，你额外摸一张牌；你的手牌上限为你的体力上限。",
	ylygxiangxing_biyue: "闭月",
	ylygxiangxing_biyue_info: "结束阶段，你可以摸一张牌，若你没有手牌，则改为摸两张牌。",
	ylyglianhuan: "连环",
	ylyglianhuan_info: "出牌阶段限X次，你可以将一张牌当【铁索连环】使用，结算后两名目标随机均分手牌（无法均分的手牌交给你，X为洗牌的次数+1）。",
	ylygniepan: "涅槃",
	ylygniepan_info: "限定技，当你处于濒死状态时，你可以摸三张牌，回复至3点体力，然后造成2点火焰伤害；洗牌时，此技能重置。",
};

export const characterTitle = {
	ylyg_pangtong: "南州冠英",
};

export const rank = "b";

export const rarity = "rare";
