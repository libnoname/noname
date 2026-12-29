import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	sp_lvmeng: {
		sex: "male",
		group: "wu",
		hp: 3,
		skills: ["tanhu", "mouduan"],
	},
};

export const skill = {
	mouduan: {
		audio: 1,
		init2(player) {
			game.broadcastAll(player => {
				player._mouduan_mark = player.mark("武", {
					content: "拥有技能【激昂】、【谦逊】",
				});
			}, player);
			player.addAdditionalSkill("mouduan", ["jiang", "qianxun"]);
		},
		derivation: ["jiang", "qianxun", "yingzi", "keji"],
		onremove(player) {
			game.broadcastAll(player => {
				if (!player._mouduan_mark) {
					return;
				}
				player._mouduan_mark.delete();
				delete player._mouduan_mark;
			}, player);
			player.removeAdditionalSkills("mouduan");
		},
		trigger: { player: "loseEnd" },
		forced: true,
		locked: false,
		filter(event, player) {
			return player._mouduan_mark && player._mouduan_mark.name === "武" && player.countCards("h") <= 2;
		},
		async content(event, trigger, player) {
			game.broadcastAll(player => {
				if (!player._mouduan_mark) {
					return;
				}
				player._mouduan_mark.name = "文";
				player._mouduan_mark.skill = "文";
				player._mouduan_mark.firstChild.innerHTML = "文";
				player._mouduan_mark.info.content = "拥有技能【英姿】、【克己】";
			}, player);
			player.addAdditionalSkills("mouduan", ["yingzi", "keji"]);
		},
		group: "mouduan2",
	},
	mouduan2: {
		audio: 1,
		trigger: { global: "phaseZhunbeiBegin" },
		sourceSkill: "mouduan",
		//priority:5,
		filter(event, player) {
			return player._mouduan_mark && player._mouduan_mark.name === "文" && player.countCards("h") > 2;
		},
		direct: true,
		async content(event, trigger, player) {
			const result = await player
				.chooseToDiscard({
					position: "he",
					prompt: "谋断：是否弃置一张牌将标记变为“武”？",
					ai: () => -1,
				})
				.forResult();
			if (!result.bool || player.countCards("h") <= 2) {
				return;
			}
			game.broadcastAll(player => {
				if (!player._mouduan_mark) {
					return;
				}
				player._mouduan_mark.name = "武";
				player._mouduan_mark.skill = "武";
				player._mouduan_mark.firstChild.innerHTML = "武";
				player._mouduan_mark.info.content = "拥有技能【激昂】、【谦逊】";
			}, player);
			player.addAdditionalSkills("mouduan", ["jiang", "qianxun"]);
		},
	},
	tanhu: {
		audio: 1,
		enable: "phaseUse",
		usable: 1,
		filterTarget(card, player, target) {
			return player.canCompare(target);
		},
		filter(event, player) {
			return player.countCards("h") > 0;
		},
		async content(event, trigger, player) {
			const { target } = event;
			const result = await player.chooseToCompare(target).forResult();
			if (!result.bool) {
				return;
			}
			target.addTempSkill("tanhu2");
		},
		ai: {
			result: {
				target(player, target) {
					const hs = player.getCards("h");
					if (hs.length < 3) {
						return 0;
					}
					const hasGoodCompareCard = hs.some(card => card.number >= 9 && get.value(card) < 7);
					return hasGoodCompareCard ? -1 : 0;
				},
			},
			order: 9,
		},
		group: "tanhu3",
	},
	tanhu2: {
		mark: true,
		intro: {
			content: "已成为探虎目标",
		},
	},
	tanhu3: {
		mod: {
			globalFrom(from, to) {
				if (to.hasSkill("tanhu2")) {
					return -Infinity;
				}
			},
			wuxieRespondable(card, player, target) {
				if (target && target.hasSkill("tanhu2")) {
					return false;
				}
			},
		},
	},
};

export const translate = {
	sp_lvmeng: "☆SP吕蒙",
	sp_lvmeng_prefix: "☆SP",
	tanhu: "探虎",
	tanhu2: "探虎",
	tanhu3: "探虎",
	tanhu_info: "出牌阶段限一次，你可以与一名其他角色拼点。若你赢，你获得以下效果直到回合结束：你与该角色的距离为1，你对该角色使用的普通锦囊牌不能被【无懈可击】响应。",
	mouduan: "谋断",
	mouduan_info: `游戏开始时，你获得标记“武”并获得技能${get.poptip("jiang")}和${get.poptip("qianxun")}。当你失去手牌后，若手牌数不大于2，你须将你的标记变为“文”，将这两项技能改为${get.poptip("yingzi")}和${get.poptip("keji")}。一名角色的回合开始前，你可弃一张牌将标记翻回。`,
};

export const characterTitle = {
	sp_lvmeng: "国士之风",
};

export const rank = "bm";

export const rarity = "rare";
