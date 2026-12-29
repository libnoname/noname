import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	xinchang: {
		sex: "male",
		group: "jin",
		hp: 3,
		skills: ["canmou", "congjian"],
	},
};

export const skill = {
	canmou: {
		audio: 2,
		trigger: { global: "useCardToPlayer" },
		filter(event, player) {
			if (!event.player.isMaxHandcard(true) || !event.isFirstTarget || get.type(event.card, null, false) !== "trick") {
				return false;
			}
			const info = get.info(event.card);
			if (info.allowMultiple === false) {
				return false;
			}
			if (event.targets && !info.multitarget) {
				if (game.hasPlayer(current => !event.targets.includes(current) && lib.filter.targetEnabled2(event.card, event.player, current))) {
					return true;
				}
			}
			return false;
		},
		preHidden: true,
		async cost(event, trigger, player) {
			event.result = await player
				.chooseTarget({
					prompt: get.prompt("canmou"),
					prompt2: `为${get.translation(trigger.card)}增加一个目标`,
					filterTarget(_card, player, target) {
						const { card, source, targets } = get.event();
						return !targets.includes(target) && lib.filter.targetEnabled2(card, source, target);
					},
					ai(target) {
						const { card, source, player } = get.event();
						return get.effect(target, card, source, player);
					},
				})
				.set("targets", trigger.targets)
				.set("card", trigger.card)
				.set("source", trigger.player)
				.setHiddenSkill(event.name)
				.forResult();
		},
		logTarget: "targets",
		async content(event, trigger, player) {
			if (!event.isMine() && !event.isOnline()) {
				await game.delayx();
			}
			trigger.targets.addArray(event.targets);
			game.log(event.targets, "也成为了", trigger.card, "的目标");
		},
	},
	congjian: {
		audio: 2,
		trigger: { global: "useCardToTarget" },
		logTarget: "target",
		filter(event, player) {
			return event.target !== player && event.targets.length === 1 && get.type(event.card, null, false) === "trick" && event.target.isMaxHp(true) && lib.filter.targetEnabled2(event.card, event.player, player);
		},
		check(event, player) {
			return get.effect(player, event.card, event.player, player) > 0;
		},
		preHidden: true,
		async content(event, trigger, player) {
			trigger.targets.push(player);
			game.log(player, "也成为了", trigger.card, "的目标");
			const next = game.createEvent("congjian_draw", false);
			next.player = player;
			event.next.remove(next);
			trigger.getParent()?.after.push(next);
			next.setContent(async (event, _trigger, player) => {
				if (!player.hasHistory("damage", evt => evt.card === event.parent.card)) {
					return;
				}
				await player.draw(2);
			});
		},
	},
};

export const translate = {
	xinchang: "辛敞",
	canmou: "参谋",
	canmou_info: "一名角色使用普通锦囊牌指定第一个目标时，若其手牌数为全场唯一最多，则你可以为此牌增加一个额外目标。",
	congjian: "从鉴",
	congjian_info: "一名其他角色成为普通锦囊牌的唯一目标时，若其体力值为全场唯一最多，则你也可以成为此牌的目标。此牌结算结束后，若你受到过渠道为此牌的伤害，则你摸两张牌。",
	"#canmou1": "兢兢业业，竭心筹划。",
	"#canmou2": "欲设此法，计谋二人。",
	"#congjian1": "为人臣属，安可不随？",
	"#congjian2": "主公有难，吾当从之。",
	"#xinchang:die": "宪英，救我！",
};

export const characterTitle = {
	xinchang: "英鉴中铭",
};

export const characterIntro = {
	xinchang: "辛敞（生卒年不详），字泰雍，陇西人氏，是曹魏时代官员。卫尉辛毗之子，辛宪英之弟。",
};

export const rank = "b";

export const rarity = "rare";
