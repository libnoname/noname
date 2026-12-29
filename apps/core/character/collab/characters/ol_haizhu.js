import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	ol_haizhu: {
		sex: "male",
		group: "qun",
		hp: 5,
		skills: ["olhaizhu"],
	},
};

export const skill = {
	olhaizhu: {
		audio: true,
		trigger: {
			player: "phaseZhunbeiBegin",
			global: ["loseAfter", "loseAsyncAfter"],
		},
		filter(event, player) {
			if (event.name === "phaseZhunbei") {
				return player.isMaxHandcard();
			}
			if (event.type !== "discard" || event.getlx === false) {
				return false;
			}
			return game.hasPlayer(target => {
				if (target === player) {
					return false;
				}
				return event.getl?.(target)?.cards2?.some(card => get.color(card) === "black" && get.position(card, true) === "d");
			});
		},
		forced: true,
		async content(event, trigger, player) {
			if (trigger.name === "phaseZhunbei") {
				await player.loseHp();
				return event.finish();
			}
			if (trigger.delay === false) {
				await game.delay();
			}
			await player.gain(
				game
					.filterPlayer(target => {
						if (target === player) {
							return false;
						}
						return trigger.getl?.(target)?.cards2?.some(card => get.color(card) === "black" && get.position(card, true) === "d");
					})
					.reduce((list, target) => {
						return list.addArray(trigger.getl(target).cards2.filter(card => get.color(card) === "black" && get.position(card, true) === "d"));
					}, []),
				"gain2"
			);
		},
	},
};

export const translate = {
	ol_haizhu: "亥猪",
	olhaizhu: "亥猪",
	olhaizhu_info: "锁定技。①其他角色的黑色牌因弃置而置入弃牌堆后，你获得这些牌。②准备阶段，若你的手牌数为全场最多，你失去1点体力。",
	"#olhaizhu": "这些都归我吧！",
	"#ol_haizhu:die": "啊，果然，还是吃太多了……",
};

export const characterTitle = {
	ol_haizhu: "十二生肖",
};

export const rank = "bp";

export const rarity = "epic";
