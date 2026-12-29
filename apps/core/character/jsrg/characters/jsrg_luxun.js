import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	jsrg_luxun: {
		sex: "male",
		group: "wu",
		hp: 3,
		skills: ["jsrgyoujin", "jsrgdailao", "jsrgzhubei"],
		clans: ["吴郡陆氏"],
	},
};

export const skill = {
	//陆逊
	jsrgyoujin: {
		trigger: { player: "phaseUseBegin" },
		filter(event, player) {
			return game.hasPlayer(current => {
				return player.canCompare(current);
			});
		},
		direct: true,
		async content(event, trigger, player) {
			const result = await player
				.chooseTarget(get.prompt2("jsrgyoujin"), (card, player, target) => {
					return player.canCompare(target);
				})
				.set("ai", target => {
					if (!get.event().goon) {
						return 0;
					}
					return -get.attitude(get.player(), target);
				})
				.set("goon", player.countCards("hs", ["shan", "caochuan"]) || player.getHp() >= 3)
				.forResult();
			if (!result.bool) {
				return;
			}
			const { targets } = result,
				target = targets[0];
			player.logSkill("jsrgyoujin", target);
			const result2 = await player.chooseToCompare(target).set("small", true).forResult();
			player.addTempSkill("jsrgyoujin_forbid");
			player.markAuto("jsrgyoujin_forbid", [result2.num1]);
			target.addTempSkill("jsrgyoujin_forbid");
			target.markAuto("jsrgyoujin_forbid", [result2.num2]);
			if (!result2.tie) {
				const targets = [target, player];
				if (result2.bool) {
					targets.reverse();
				}
				const sha = new lib.element.VCard({ name: "sha", isCard: true });
				if (targets[0].canUse(sha, targets[1], false)) {
					targets[0].useCard(sha, targets[1], false);
				}
			}
		},
		subSkill: {
			forbid: {
				charlotte: true,
				onremove: true,
				mod: {
					cardEnabled2(card, player) {
						if (get.itemtype(card) == "card" && player.getStorage("jsrgyoujin_forbid").some(num => num > get.number(card))) {
							return false;
						}
					},
				},
				mark: true,
				intro: {
					content: "本回合不能使用或打出点数小于$的手牌",
				},
			},
		},
	},
	jsrgdailao: {
		enable: "phaseUse",
		filter(event, player) {
			return !player.hasCard(card => {
				return player.hasUseTarget(card, true, true);
			});
		},
		async content(event, trigger, player) {
			await player.showHandcards();
			await player.draw(2);
			const evt = event.getParent("phase", true);
			if (evt) {
				game.log(player, "结束了回合");
				evt.num = evt.phaseList.length;
				evt.goto(11);
			}
			const evtx = event.getParent("phaseUse", true);
			if (evtx) {
				evtx.skipped = true;
			}
		},
		ai: {
			order: 0.0001,
			result: { player: 1 },
		},
	},
	jsrgzhubei: {
		trigger: { source: "damageBegin1" },
		forced: true,
		init(player) {
			player.addSkill("jsrgzhubei_record");
		},
		filter(event, player) {
			return event.player.hasHistory("damage", evt => {
				return evt.source == player;
			});
		},
		logTarget: "player",
		async content(event, trigger, player) {
			trigger.num++;
		},
		subSkill: {
			record: {
				trigger: {
					global: ["loseAfter", "equipAfter", "addJudgeAfter", "gainAfter", "loseAsyncAfter", "addToExpansionAfter"],
				},
				charlotte: true,
				silent: true,
				filter(event, player) {
					return game.hasPlayer(current => {
						if (current.countCards("h")) {
							return false;
						}
						const evt = event.getl(current);
						return evt && evt.hs && evt.hs.length;
					});
				},
				async content(event, trigger, player) {
					game.countPlayer(current => {
						if (current.countCards("h")) {
							return false;
						}
						const evt = trigger.getl(current);
						if (evt && evt.hs && evt.hs.length) {
							current.addTempSkill("jsrgzhubei_lost");
						}
					});
				},
			},
			lost: { charlotte: true },
		},
		mod: {
			cardUsableTarget(card, player, target) {
				if (target.hasSkill("jsrgzhubei_lost")) {
					return true;
				}
			},
		},
	},
};

export const translate = {
	jsrg_luxun: "合陆逊",
	jsrg_luxun_prefix: "合",
	jsrgyoujin: "诱进",
	jsrgyoujin_info: "出牌阶段开始时，你可以与一名角色拼点，你与其本回合不能使用或打出点数小于自己拼点牌的手牌，且赢的角色视为对没赢的角色使用一张【杀】。",
	jsrgdailao: "待劳",
	jsrgdailao_info: "出牌阶段，若你没有可以使用的手牌，你可以展示所有手牌并摸两张牌，然后结束此回合。",
	jsrgzhubei: "逐北",
	jsrgzhubei_info: "锁定技。①当你对本回合受到过伤害的角色造成伤害时，此伤害+1。②你对本回合失去过最后手牌的角色使用牌无次数限制。",
};

export const characterTitle = {
	jsrg_luxun: "却敌安疆",
};

export const rank = "c";

export const rarity = "rare";
