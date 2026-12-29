import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	std_wuke: {
		sex: "female",
		group: "wu",
		hp: 3,
		skills: ["stdanda", "stdzhuguo"],
		img: "image/character/wuke.jpg",
	},
};

export const skill = {
	//吴珂
	stdanda: {
		audio: "mbanda",
		trigger: {
			global: ["dying"],
		},
		round: 1,
		filter(event, player) {
			return event.source?.isIn();
		},
		logTarget: "player",
		check(event, player) {
			return get.attitude(player, event.player) > 0;
		},
		async content(event, trigger, player) {
			const {
				targets: [target],
			} = event;
			const { source } = trigger;
			let result = await source
				.chooseToGive({
					prompt: `交给${get.translation(target)}一张牌否则其回复1点体力`,
					target,
					position: "he",
					ai(card) {
						const { player, target } = get.event();
						if (get.recoverEffect(target, player, player) > 0) {
							return 0;
						}
						return get.tag(card, "save") ? 5.5 - get.value(card) : 7.5 - get.value(card);
					},
				})
				.forResult();
			if (!result.bool) {
				await target.recover();
			}
		},
	},
	stdzhuguo: {
		audio: "mbzhuguo",
		enable: "phaseUse",
		usable: 1,
		filter(event, player) {
			return game.hasPlayer(target => target.countCards("h") < 2);
		},
		filterTarget(card, player, target) {
			return target.countCards("h") < 2;
		},
		async content(event, trigger, player) {
			await event.targets[0].drawTo(2);
		},
	},
};

export const translate = {
	std_wuke_prefix: "标",
	std_wuke: "标吴珂",
	stdanda: "谙达",
	stdanda_info: "每轮限一次，当一名角色进入濒死时，你可以令伤害来源交给其一张牌，否则其回复1点体力。",
	stdzhuguo: "助国",
	stdzhuguo_info: "出牌阶段限一次，你可以令一名角色将手牌摸至两张。",
};

export const rank = "bp";
