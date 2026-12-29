import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	star_yanliang: {
		sex: "male",
		group: "qun",
		hp: 4,
		skills: ["starjizhan", "starcuxia"],
	},
};

export const skill = {
	//颜良
	starjizhan: {
		audio: 2,
		trigger: { player: "useCardToPlayered" },
		filter(event, player) {
			if (!event.getParent()?.targets?.length || !event.isFirstTarget) {
				return false;
			}
			return player.getHistory("useCard", evt => get.is.damageCard(evt.card)).indexOf(event.getParent()) == 0;
		},
		async cost(event, trigger, player) {
			const num = 2 - player.getHistory("useCard", evt => !get.is.damageCard(evt.card), trigger.getParent()).length;
			let str = num > 0 ? `令此牌对其中一个目标造成的伤害+${num}` : "选择一个目标";
			event.result = await player
				.chooseTarget(get.prompt(event.skill), `${str}，若此牌结算后未造成伤害，其对你造成1点伤害`)
				.set("filterTarget", (card, player, target) => {
					const trigger = get.event().getTrigger();
					return trigger.targets?.includes(target);
				})
				.set("ai", target => {
					const { player, num } = get.event();
					let eff = 0;
					if (num <= 0 || player.hp <= 1) {
						eff += get.damageEffect(player, target, player);
					}
					if (num > 0) {
						eff += get.damageEffect(target, player, player);
					}
					return eff;
				})
				.set("numx", num)
				.forResult();
			event.result.cost_data = Math.max(0, num);
		},
		async content(event, trigger, player) {
			const map = trigger.getParent().customArgs,
				{
					targets: [target],
					cost_data: num,
				} = event,
				id = target.playerid;
			map[id] ??= {};
			if (typeof map[id].extraDamage !== "number") {
				map[id].extraDamage = 0;
			}
			map[id].extraDamage += num;
			player
				.when("useCardAfter")
				.filter(evt => evt == trigger.getParent())
				.step(async (event, trigger, player) => {
					if (
						game.hasPlayer(current => {
							return current.hasHistory("damage", evt => evt.card == trigger.card);
						})
					) {
						return;
					}
					if (target.isIn() && player?.isIn()) {
						target.line(player);
						await player.damage(target);
					}
				});
		},
		locked: false,
		mod: {
			aiOrder(player, card, num) {
				if (get.is.damageCard(card) && !player.hasHistory("useCard", evt => get.is.damageCard(evt.card))) {
					return num + 15;
				}
			},
		},
	},
	starcuxia: {
		audio: 2,
		trigger: { global: "useCard" },
		filter(event, player) {
			if (event.player === player || !event.targets?.includes(player)) {
				return false;
			}
			return (
				event.player.getHp() > player.getHp() ||
				event.player.getRoundHistory("sourceDamage", evt => {
					return player == evt.player;
				}).length > 0
			);
		},
		forced: true,
		logTarget: "player",
		async content(event, trigger, player) {
			await trigger.player.randomDiscard("h");
			if (
				trigger.player.getHp() > player.getHp() &&
				trigger.player.getRoundHistory("sourceDamage", evt => {
					return player == evt.player;
				}).length > 0
			) {
				await player.draw();
			}
		},
	},
};

export const translate = {
	star_yanliang: "星颜良",
	star_yanliang_prefix: "星",
	starjizhan: "急战",
	starjizhan_info: "你于回合内使用首张伤害牌指定首个目标后，可令此牌对其中一个目标造成伤害+2（你本回合此前每使用过一张非伤害牌，此数值-1）；若此牌结算后未造成伤害，其对你造成1点伤害。",
	starcuxia: "促狭",
	starcuxia_info: "锁定技，体力值大于你或本轮对你造成过伤害的其他角色对你使用牌时，其随机弃置一张手牌，若所有条件同时满足，则你摸一张牌。",
	"#starjizhan1": "为将者，不可失其勇！",
	"#starjizhan2": "阵前休得啰嗦，哪个敢来领死？",
	"#starcuxia1": "本将纵横幽冀，不知何为敌手！",
	"#starcuxia2": "兀那长须贼将，脸红什么！",
	"#star_yanliang:die": "来将可是关，啊！",
};

export const characterTitle = {
	star_yanliang: "狰颤四方",
};

export const rank = "bp";

export const rarity = "epic";
