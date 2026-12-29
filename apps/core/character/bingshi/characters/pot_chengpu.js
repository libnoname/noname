import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	pot_chengpu: {
		sex: "male",
		group: "wu",
		hp: 4,
		skills: ["potduzuo", "potbihan"],
	},
};

export const skill = {
	//势程普
	potduzuo: {
		audio: 2,
		trigger: {
			player: "gainAfter",
			global: "loseAsyncAfter",
		},
		filter(event, player) {
			return event.getg?.(player)?.length && event.getParent().name != "potduzuo";
		},
		async cost(event, trigger, player) {
			event.result = await player
				.chooseTarget({
					prompt: get.prompt(event.skill),
					prompt2: "选择一名角色令其获得一张火【杀】",
					ai(target) {
						return get.attitude(get.player(), target) * (114514 - target.countCards("h"));
					},
				})
				.forResult();
		},
		async content(event, trigger, player) {
			const target = event.targets[0];
			const card = get.cardPile(card => get.name(card) == "sha" && get.nature(card) == "fire");
			if (card) {
				await target.gain({ cards: [card], animate: "gain2" });
			} else {
				target.popup("没喽");
			}
		},
	},
	potbihan: {
		audio: 2,
		trigger: { global: "damageBegin3" },
		filter(event, player) {
			if (!event.card || event.card.name != "sha") {
				return false;
			}
			if (!event.player?.isIn()) {
				return false;
			}
			return [player, event.player].some(i => i.countCards("h") > i.getHp());
		},
		async cost(event, trigger, player) {
			const target = trigger.player;
			event.result = await player
				.chooseTarget({
					prompt: get.prompt(event.skill, trigger.player),
					prompt2: "将你或其将手牌弃至当前体力并令此伤害-1",
					filterTarget(card, player, target) {
						const targetx = get.event().targetx;
						return [targetx, player].includes(target) && target.countCards("h") > target.getHp();
					},
					ai(target) {
						const { player, targetx } = get.event();
						if (get.attitude(player, targetx) > 0 && [player, targetx].some(i => i.countCards("h") - i.getHp() <= 2)) {
							return get.attitude(player, target) * (114514 - target.countCards("h"));
						} else {
							if (targetx.countCards("h") - targetx.getHp() >= 5) {
								return -get.attitude(player, target);
							}
						}
						return 0;
					},
				})
				.set("targetx", target)
				.forResult();
		},
		async content(event, trigger, player) {
			const target = event.targets[0];
			const num = target.countCards("h") - target.getHp();
			if (target.hasDiscardableCards(target, "h")) {
				const { cards } = await target.chooseToDiscard({ forced: true, position: "h", selectCard: num }).forResult();
				if (cards?.length >= num) {
					trigger.num--;
				}
			}
		},
	},
};

export const translate = {
	pot_chengpu: "势程普",
	pot_chengpu_prefix: "势",
	potduzuo: "督佐",
	potduzuo_info: "你不因此技能获得牌后，可令一名角色获得一张火【杀】。",
	potbihan: "蔽扞",
	potbihan_info: "一名角色受到【杀】的伤害时，你可令你或其将手牌弃至当前体力值，令此【杀】伤害-1。",
	"#potduzuo1": "你我各执万军，曹贼将以何胜？",
	"#potduzuo2": "如今大敌临前，我当为君助！",
	"#potbihan1": "江东有我在日，孙氏自然不倾！",
	"#potbihan2": "少主如若有失，我罪万死难赎！",
	"#pot_chengpu:die": "泉下得见老主公，我亦无所愧矣。",
};

export const characterTitle = {
	pot_chengpu: "焚乌荡寇",
};

export const rank = "ap";

export const rarity = "legend";
