import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	pot_huanjie: {
		sex: "male",
		group: "wei",
		hp: 4,
		skills: ["potgongmou", "potzhengshuo"],
	},
};

export const skill = {
	//势桓阶（传奇搅屎棍，新时代鲁大师）
	potgongmou: {
		audio: 2,
		trigger: { player: "phaseZhunbeiBegin" },
		filter(event, player) {
			return game.hasPlayer(target => {
				if (target == player || target.countCards("h") + player.countCards("h") == 0) {
					return false;
				}
				return true;
			});
		},
		async cost(event, trigger, player) {
			event.result = await player
				.chooseTarget("共谋，与一名其他角色交换手牌并获得技能", (card, player, target) => {
					if (target == player || target.countCards("h") + player.countCards("h") == 0) {
						if (target != player) {
							target.prompt("没牌交换", "fire");
						}
						return false;
					}
					return true;
				})
				.set("ai", target => {
					const player = get.player();
					return -get.attitude(player, target) * (target.countCards("h") - player.countCards("h"));
				})
				.forResult();
		},
		async content(event, trigger, player) {
			const target = event.targets[0];
			await player.swapHandcards(target);
			await player.addTempSkills(get.info(event.name).derivation[0]);
			await target.addTempSkills(get.info(event.name).derivation[1]);
		},
		derivation: ["qice", "kanpo"],
		ai: {
			threaten: 3,
		},
	},
	potzhengshuo: {
		audio: 2,
		enable: "phaseUse",
		limited: true,
		skillAnimation: true,
		animationColor: "fire",
		filter(event, player) {
			return true;
			//return !game.hasPlayer(target => target.countCards("h") == 4);
		},
		filterTarget: true,
		selectTarget: -1,
		multiline: true,
		multitarget: true,
		line: "thunder",
		prompt: "你可令全场角色依次弃置所有手牌，然后洗牌并重新分发手牌",
		async content(event, trigger, player) {
			player.awakenSkill(event.name);
			const { targets } = event;
			player.chat("新年好啊！");
			await game.doAsyncInOrder(targets, async target => target.modedDiscard(target.getCards("h")));
			await game.washCard();
			player.chat("发牌！");
			await game.asyncDraw(targets.sortBySeat(), 4);
		},
		ai: {
			//贯彻搅屎棍精神，有大直接开
			//孩子们，有人对这个AI哈气了
			order: 114514,
			threaten: 1919810,
			result: {
				player(player, target) {
					if (player.hasUnknown()) {
						return 0;
					}
					return game.countPlayer(current => {
						const att = Math.sign(Math.sign(get.attitude(player, current)) - 0.5);
						return (4 - current.countCards("h")) * att;
					});
				},
			},
		},
	},
};

export const translate = {
	pot_huanjie: "势桓阶",
	pot_huanjie_prefix: "势",
	potgongmou: "共谋",
	potgongmou_info: `准备阶段，你可以与一名其他角色交换手牌，若如此做，你获得技能${get.poptip("qice")}且其获得技能${get.poptip("kanpo")}至本回合结束。`,
	potzhengshuo: "正朔",
	potzhengshuo_info: "限定技，出牌阶段，你可以令所有角色弃置所有手牌，然后洗牌。若如此做，所有角色各摸四张牌。",
	"#potgongmou1": "夫居万死之地，必有死争之心。",
	"#potgongmou2": "大王案六军以示余力，何忧于败而欲自往？",
	"#potzhengshuo1": "安帝以来，唯有名号，尺土一民，皆非汉有。",
	"#potzhengshuo2": "孙权在远称臣，此即天人之应也。",
	"#pot_huanjie:die": "陛下厚遇，臣唯结草相报。",
	"#pot_huanjie:victory": "殿下身承天命，无所与让也。",
	"#qice_pot_huanjie1": "无有奇策，何以解之？",
	"#qice_pot_huanjie2": "为今之际，唯效图纬故事。",
};

export const characterTitle = {
	pot_huanjie: "才周托命",
};

export const rank = "bp";

export const rarity = "rare";
