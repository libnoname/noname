import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	jsrg_chunyuqiong: {
		sex: "male",
		group: "qun",
		hp: 4,
		skills: ["jsrgcangchu", "jsrgshishou"],
		dieAudios: ["re_chunyuqiong"],
		names: "淳于|琼",
	},
};

export const skill = {
	//淳于琼
	jsrgcangchu: {
		audio: "recangchu",
		trigger: {
			global: "phaseJieshuBegin",
		},
		filter(event, player) {
			return player.getHistory("gain").length;
		},
		direct: true,
		async content(event, trigger, player) {
			let result;
			let num = 0;
			player.checkHistory("gain", evt => {
				num += evt.cards.length;
			});
			event.num = num;
			result = await player
				.chooseTarget(get.prompt("jsrgcangchu"), "令至多" + get.cnNumber(num) + "名角色各摸" + get.cnNumber(num > game.countPlayer() ? 2 : 1) + "张牌", [1, num])
				.set("ai", target => {
					let player = _status.event.player;
					return get.attitude(player, target) / Math.sqrt(target.countCards("hs") + 1);
				})
				.forResult();
			if (result.bool) {
				let targets = result.targets.slice();
				targets.sortBySeat();
				player.logSkill("jsrgcangchu", targets);
				game.asyncDraw(targets, num > game.countPlayer() ? 2 : 1);
				game.delayex();
			}
		},
	},
	jsrgshishou: {
		audio: "reshishou",
		trigger: {
			player: "useCard",
		},
		forced: true,
		filter(event, player) {
			return event.card.name == "jiu";
		},
		group: "jsrgshishou_burn",
		async content(event, trigger, player) {
			await player.draw(3);
			player.addTempSkill("jsrgshishou_nouse");
		},
		mod: {
			aiOrder(player, card, num) {
				if (card.name == "jiu") {
					return 0.01;
				}
			},
		},
		ai: {
			halfneg: true,
			effect: {
				player_use(card, player, target) {
					if (card.name == "jiu") {
						return [1, 1];
					}
				},
			},
		},
		subSkill: {
			nouse: {
				charlotte: true,
				mod: {
					cardEnabled(card, player) {
						return false;
					},
					cardUsable(card, player) {
						return false;
					},
					cardSavable(card, player) {
						return false;
					},
				},
				mark: true,
				marktext: "失",
				intro: {
					content: "喝醉了，不能再使用牌",
				},
			},
			burn: {
				audio: "reshishou",
				trigger: {
					player: "damageEnd",
				},
				forced: true,
				filter(event, player) {
					return event.hasNature("fire");
				},
				async content(event, trigger, player) {
					player.tempBanSkill("jsrgcangchu", { player: "phaseEnd" });
					player.addTempSkill("jsrgshishou_blocker", { player: "phaseEnd" });
				},
			},
			blocker: {
				charlotte: true,
				mark: true,
				marktext: "守",
				intro: {
					content: "〖仓储〗失效直到下回合结束",
				},
			},
		},
	},
};

export const translate = {
	jsrg_chunyuqiong: "承淳于琼",
	jsrg_chunyuqiong_prefix: "承",
	jsrgcangchu: "仓储",
	jsrgcangchu_info: "一名角色的结束阶段，你可以令至多X名角色各摸一张牌，若X大于存活角色数，则改为各摸两张牌（X为你于此回合得到的牌数）。",
	jsrgshishou: "失守",
	jsrgshishou_info: `锁定技。①当你使用【酒】时，你摸三张牌，然后你本回合不能再使用牌。②当你受到火焰伤害后，你令${get.poptip("jsrgcangchu")}失效直到你的下回合结束后。`,
};

export const characterTitle = {
	jsrg_chunyuqiong: "乌巢酒仙",
};

export const rank = "d";

export const rarity = "rare";
