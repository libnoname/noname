import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	hanshiwuhu: {
		sex: "male",
		group: "wei",
		hp: 5,
		skills: ["oljuejue", "olpimi"],
		initFilters: ["noZhuHp"],
		names: "韩|德‌-韩|瑛-韩|瑶-韩|琼-韩|琪",
	},
};

export const skill = {
	//韩氏芜湖
	oljuejue: {
		audio: 2,
		trigger: {
			player: "useCard",
		},
		forced: true,
		filter(event, player) {
			if (!["sha", "shan", "tao", "jiu"].includes(get.name(event.card))) {
				return false;
			}
			return player.getAllHistory("useCard", evt => get.name(evt.card) === get.name(event.card)).indexOf(event) == 0;
		},
		async content(event, trigger, player) {
			if (trigger.card.name != "jiu") {
				trigger.baseDamage++;
			}
			trigger.addCount = false;
			const stat = player.getStat().card;
			const name = trigger.card.name;
			if (typeof stat[name] === "number") {
				stat[name]--;
			}
			trigger.set(event.name, true);
			player
				.when({ player: "useCardAfter" })
				.filter(evt => evt.card === trigger.card && evt.oljuejue)
				.step(async (event, trigger, player) => {
					if (trigger.cards.filterInD().length) {
						await player.gain(trigger.cards.filterInD(), "gain2");
					}
				});
		},
	},
	olpimi: {
		audio: 2,
		trigger: {
			player: "useCardToPlayered",
			target: "useCardToTargeted",
		},
		filter(event, player) {
			if (!event.card || event.targets.length != 1 || !event.player.isIn()) {
				return false;
			}
			return (event.player !== player && player === event.targets[0] && event.player.hasCard(card => lib.filter.canBeDiscarded(card, player, event.player), "he")) || (event.player === player && player !== event.targets[0] && player.hasCard(card => lib.filter.cardDiscardable(card, player, "olpimi"), "he"));
		},
		async cost(event, trigger, player) {
			let result,
				str = "的一张牌使此牌伤害或回复值+1，若使用者的手牌最多或最少，你摸一张牌且此技能本回合失效。";
			if (player === trigger.player) {
				result = player.chooseToDiscard("he", get.prompt(event.skill), "弃置" + get.translation(trigger.player) + str, "chooseonly").set("ai", card => {
					const player = get.player();
					let val = player.getUseValue(card);
					const evt = get.event().getTrigger();
					const att = get.attitude(player, evt.targets[0]);
					if (att > 0 && !["tao", "jiu"].includes(get.name(evt.card))) {
						return false;
					}
					if (get.name(card) === "sha" && player.getUseValue(card) > 0) {
						val += 5;
					}
					return 20 - val;
				});
			} else {
				result = player
					.discardPlayerCard("he", trigger.player)
					.set("chooseonly", true)
					.set("prompt", get.prompt(event.skill))
					.set("prompt2", "弃置" + get.translation(trigger.player) + str)
					.set("ai", button => {
						const player = get.player(),
							card = button.link;
						const event = get.event().getTrigger(),
							target = event.player;
						if (get.attitude(player, target) > 0) {
							return 0;
						}
						let eff = get.effect(target, { name: "guohe_copy2" }, player, player);
						if (eff <= 0) {
							return 0;
						}
						if (get.tag(event.card, "damage")) {
							eff += get.effect(player, event.card, target, player);
						}
						return eff > 0 ? get.value(card) * (1 + Math.random()) : 0;
					});
			}
			event.result = await result.forResult();
		},
		logTarget: "player",
		async content(event, trigger, player) {
			await trigger.player.modedDiscard(event.cards, player);
			trigger.getParent().baseDamage++;
			if (trigger.player.isMinHandcard() || trigger.player.isMaxHandcard()) {
				await player.draw();
				player.tempBanSkill(event.name);
			}
		},
	},
};

export const translate = {
	hanshiwuhu: "五虎",
	hanshiwuhu_ab: "韩氏五虎",
	hanshiwuhu_prefix: "韩氏",
	oljuejue: "玨玨",
	oljuejue_info: "锁定技，你本局游戏首次使用【杀】/【闪】/【桃】/【酒】时，此牌伤害或回复值+1且不计入次数限制，结算后，你获得此牌。",
	olpimi: "披靡",
	olpimi_info: "你使用牌指定其他角色为唯一目标后，或成为其他角色使用牌的唯一目标后，你可以弃置使用者一张牌，令此牌伤害或回复值+1。然后若使用者的手牌最多或最少，你摸一张牌且此技能本回合失效。",
	"#oljuejue1": "打虎亲兄弟，上阵父子兵！",
	"#oljuejue2": "你伪汉五虎，可敌不过我韩家五虎！",
	"#olpimi1": "什么？赵云大怒，已经打过来啦？！",
	"#olpimi2": "我韩家五虎出手，必定所向披靡！",
	"#hanshiwuhu:die": "我的儿呀！好你个老匹夫！",
};

export const characterTitle = {
	hanshiwuhu: "上阵父子兵",
};

export const characterIntro = {
	hanshiwuhu: "韩德‌，韩家五虎之首，西凉大将，善使开山大斧，有万夫不当之勇。他膝下有四子：韩瑛、韩瑶、韩琼和韩琪‌，一门并称“韩家五虎”。",
};

export const rank = "a";

export const rarity = "legend";
