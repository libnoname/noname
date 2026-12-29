import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	zj_huangchong: {
		sex: "male",
		group: "shu",
		hp: 3,
		skills: ["zj_juxian", "zj_lijun"],
		img: "image/character/std_huangchong.jpg",
	},
};

export const skill = {
	zj_juxian: {
		trigger: {
			player: ["damageBegin3", "loseBefore"],
		},
		usable: 20, //红桃七惨案
		filter(event, player) {
			if (event.name === "damage") {
				return player.countCards("h") === 1;
			}
			return event.cards.length && event.cards.someInD("he");
		},
		prompt2(event, player) {
			if (event.name === "damage") {
				return "防止此伤害";
			}
			return `即将失去${get.translation(event.cards.filterInD("he"))}，失去1点体力并防止之`;
		},
		check(event, player) {
			if (event.name === "damage") {
				return true;
			}
			if (player.hp <= 1) {
				return false;
			}
			return event.cards.filterInD("he").reduce((sum, card) => sum + player.getUseValue(card), -10) > 0;
		},
		async content(event, trigger, player) {
			if (trigger.name === "damage") {
				trigger.cancel();
				return;
			}
			await player.loseHp();
			if (trigger.cards.everyInD("he")) {
				trigger.cancel();
			} else {
				for (let i = 0; i < trigger.cards.length; i++) {
					const pos = get.position(trigger.cards[i]);
					if ("he".includes(pos)) {
						trigger.cards.splice(i--, 1);
					}
				}
			}
		},
	},
	zj_lijun: {
		trigger: {
			player: ["phaseZhunbeiBegin", "phaseJieshuBegin"],
		},
		filter(event, player) {
			if (event.name === "phaseZhunbei") {
				return game.hasPlayer(current => current.isDamaged());
			}
			return !player.getHistory("lose", evt => evt.type === "discard").length;
		},
		async cost(event, trigger, player) {
			if (trigger.name === "phaseZhunbei") {
				event.result = await player
					.chooseTarget(get.prompt(event.skill), "令任意名已受伤的角色各摸一张牌", (card, player, target) => target.isDamaged(), [1, Infinity])
					.set("ai", target => get.attitude(get.player(), target))
					.forResult();
			} else {
				event.result = await player.chooseBool(get.prompt(event.skill), "回复1点体力").forResult();
			}
		},
		async content(event, trigger, player) {
			if (trigger.name === "phaseZhunbei") {
				await game.asyncDraw(event.targets.sortBySeat(player));
			} else {
				await player.recover();
			}
		},
	},
};

export const translate = {
	zj_huangchong: "智将黄崇",
	zj_huangchong_prefix: "智将",
	zj_juxian: "据险",
	zj_juxian_info: "每回合限二十次，你失去牌时，可以失去1点体力防止之；你受到伤害时，若你手牌数为1，你可以防止之。",
	zj_juxian_append: "<span style='font-family: yuanli'>原无发动限制，为避免无意义的无限loop增加限制。</span>",
	zj_lijun: "励军",
	zj_lijun_info: "准备阶段，你可令任意名已受伤的角色各摸一张牌；结束阶段，若你本回合未弃置过牌，你可以回复1点体力。",
};

export const characterTitle = {
	zj_huangchong: "星陨绵竹",
};

export const rank = "bp";

export const rarity = "rare";
