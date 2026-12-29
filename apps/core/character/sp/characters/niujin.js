import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	niujin: {
		sex: "male",
		group: "wei",
		hp: 4,
		skills: ["olcuorui", "liewei"],
	},
};

export const skill = {
	//牛金
	olcuorui: {
		audio: "cuorui",
		trigger: {
			global: "phaseBefore",
			player: "enterGame",
			target: "useCardToTargeted",
		},
		filter(event, player) {
			if (event.name == "useCardToTargeted") {
				return get.type(event.card) == "delay" && !player.hasSkill("olcuorui_skip");
			}
			return (event.name != "phase" || game.phaseNumber == 0) && player.countCards("h") < Math.min(8, game.countPlayer());
		},
		forced: true,
		async content(event, trigger, player) {
			if (trigger.name === "useCardToTargeted") {
				player.skip("phaseJudge");
				player.addTempSkill("olcuorui_skip", { player: "phaseJudgeSkipped" });
			} else {
				player.drawTo(Math.min(8, game.countPlayer()));
			}
		},
		ai: {
			effect: {
				target_use(card, player, target) {
					if (get.type(card) == "delay") {
						return 0.1;
					}
				},
			},
		},
		subSkill: {
			skip: {
				mark: true,
				intro: { content: "跳过下个判定阶段" },
			},
		},
	},
	//何进
	olmouzhu: {
		audio: "mouzhu",
		inherit: "mouzhu",
		async content(event, trigger, player) {
			const target = event.target;
			if (!player.isIn() || !target.countGainableCards(player, "h")) {
				return;
			}
			await target.chooseToGive(player, "h", true);
			if (!player.isIn() || player.countCards("h") <= target.countCards("h")) {
				return;
			}
			let list = ["sha", "juedou"].filter(name => target.hasUseTarget(get.autoViewAs({ name }, []))),
				result;
			if (!list.length) {
				return;
			} else if (list.length == 1) {
				result = { control: list[0] };
			} else {
				result = await target
					.chooseControl(list)
					.set("prompt", "谋诛：视为使用一张【杀】或【决斗】。")
					.set("ai", function (event, player) {
						return player.getUseValue(get.autoViewAs({ name: "sha" }, [])) >= player.getUseValue(get.autoViewAs({ name: "juedou" }, [])) ? "sha" : "juedou";
					})
					.forResult();
			}
			if (result?.control) {
				await target.chooseUseTarget({ name: result.control, isCard: true }, true);
			}
		},
		ai: {
			order: 7,
			result: {
				target(player, target) {
					if (
						get.attitude(target, player) > 0 &&
						game.hasPlayer(function (current) {
							if (current == target) {
								return false;
							}
							for (var card of [{ name: "sha" }, { name: "juedou" }]) {
								if (target.canUse(card, current) && get.effect(current, card, target, player) > 0 && get.effect(current, card, target, target) > 0) {
									return true;
								}
							}
							return false;
						}) &&
						target.countCards("h") < player.countCards("h") + 2
					) {
						return 3;
					}
					if (!target.hasValueTarget({ name: "sha" }) && !target.hasValueTarget({ name: "juedou" })) {
						return -2;
					}
					if (target.countCards("h") + 1 > player.countCards("h")) {
						return -2;
					}
					var canSave = function (player, target) {
						return target.hp + player.countCards("hs", card => player.canSaveCard(card, target)) > 1 + ((get.mode() == "identity" && target.identity == "zhu") || (get.mode() == "guozhan" && get.is.jun(target)));
					};
					if (target.hasValueTarget({ name: "sha" })) {
						var aimx = game
							.filterPlayer(current => {
								return target.canUse({ name: "sha" }, current) && get.effect(current, { name: "sha" }, target, target) > 0;
							})
							.sort((a, b) => get.effect(b, { name: "sha" }, target, target) - get.effect(a, { name: "sha" }, target, target))[0];
						if (aimx && get.effect(aimx, { name: "sha" }, target, player) < 0 && get.effect(aimx, { name: "sha" }, target, aimx) < 0 && !canSave(player, aimx)) {
							return 0;
						}
					}
					if (target.hasValueTarget({ name: "juedou" })) {
						var aimy = game
							.filterPlayer(current => {
								return target.canUse({ name: "juedou" }, current) && get.effect(current, { name: "juedou" }, target, target) > 0;
							})
							.sort((a, b) => get.effect(b, { name: "juedou" }, target, target) - get.effect(a, { name: "juedou" }, target, target))[0];
						if (aimy && get.effect(aimy, { name: "juedou" }, target, player) < 0 && get.effect(aimy, { name: "sha" }, target, aimy) < 0 && !canSave(player, aimy)) {
							return 0;
						}
					}
					return -1;
				},
			},
		},
	},
	cuorui: {
		audio: 2,
		trigger: {
			global: "phaseBefore",
			player: "enterGame",
		},
		forced: true,
		filter(event, player) {
			return player.maxHp > 0 && !get.is.single() && (event.name != "phase" || game.phaseNumber == 0);
		},
		async content(event, trigger, player) {
			player.draw({ num: Math.min(5, player.maxHp) }).set("animate", false);
		},
		group: "cuorui_nojudge",
		subSkill: {
			nojudge: {
				trigger: {
					player: "phaseJudgeBefore",
				},
				forced: true,
				audio: "cuorui",
				filter(event, player) {
					return !player.storage.cuorui && (get.is.single() || player.countCards("j"));
				},
				async content(event, trigger, player) {
					player.storage.cuorui = true;
					trigger.cancel();
					game.log(player, "跳过了", "#g判定阶段");
				},
			},
		},
	},
	liewei: {
		audio: 2,
		trigger: { source: "dieAfter" },
		frequent: true,
		async content(event, trigger, player) {
			player.draw(3);
		},
	},
};

export const translate = {
	niujin: "牛金",
	cuorui: "挫锐",
	cuorui_info: "锁定技，游戏开始时，你摸X张牌（X为你的体力上限）。锁定技，限定技，判定阶段开始前，若你的判定区有牌，你跳过此阶段。",
	cuorui_info_single: "锁定技，你的起始手牌数改为X+2（X为你剩余的备选武将数）。你跳过登场后的第一个判定阶段。",
	liewei: "裂围",
	liewei_info: "当你杀死一名角色后，你可以摸三张牌。",
	olcuorui: "挫锐",
	olcuorui_info: "锁定技。①游戏开始时，你将手牌摸至场上存活人数张（至多摸至八张）。②当你成为延时锦囊牌的目标后，你跳过下个判定阶段。",
	olmouzhu: "谋诛",
	olmouzhu_info: "出牌阶段限一次，你可以令一名有手牌的其他角色交给你一张手牌。然后若其手牌数小于你，其视为使用一张【杀】或【决斗】。",
	"#cuorui1": "区区乌合之众，如何困得住我？！",
	"#cuorui2": "今日就让你见识见识老牛的厉害！",
	"#liewei1": "敌阵已乱，速速突围！",
	"#liewei2": "杀你，如同捻死一只蚂蚁！",
	"#niujin:die": "这包围圈太厚，老牛，尽力了……",
};

export const characterTitle = {
	niujin: "独进的兵胆",
};

export const characterIntro = {
	niujin: "牛金（生卒年不详），初为曹仁部曲将，周瑜军数万人来攻，前锋数千人始至，曹仁登城望，乃募得三百人，遣牛金迎战。但对方兵力较多，牛金遂被围困。曹仁亲自杀入阵中救出牛金。司马懿使牛金轻骑饵诱蜀军，刚交战诸葛亮就退兵，追至祁山。蜀将马岱入寇，司马懿遣将军牛金击退，斩千余级。公孙渊反，司马懿帅牛金、胡遵等步骑四万发自洛阳，后平定辽东。牛金官至后将军。",
};

export const rank = "bm";

export const rarity = "rare";
