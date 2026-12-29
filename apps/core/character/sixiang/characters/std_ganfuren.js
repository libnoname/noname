import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	std_ganfuren: {
		sex: "female",
		group: "shu",
		hp: 3,
		skills: ["stdzhijie", "stdshushenx"],
		names: "甘|null",
	},
};

export const skill = {
	//甘夫人
	stdzhijie: {
		audio: "mbzhijie",
		trigger: {
			global: ["phaseUseBegin"],
		},
		round: 1,
		filter(event, player) {
			return event.player.countCards("h") > 0;
		},
		async cost(event, trigger, player) {
			event.result = await player
				.choosePlayerCard({
					prompt: get.prompt2(event.skill, trigger.player),
					target: trigger.player,
					position: "h",
					ai(button) {
						if (get.attitude(get.player(), get.event().target) > 0) {
							return get.event().target.getUseValue(button.link);
						}
						return 0;
					},
				})
				.set("target", trigger.player)
				.forResult();
		},
		logTarget: "player",
		async content(event, trigger, player) {
			const {
				cards: [card],
				targets: [target],
			} = event;
			await player.showCards(card, `${get.translation(player)}对${get.translation(target)}发动了【智诫】`);
			const type = get.type2(card);
			player.addTempSkill(`${event.name}_effect`, "phaseChange");
			player.setStorage(`${event.name}_effect`, [target, type], true);
		},
		subSkill: {
			effect: {
				audio: "mbzhijie",
				charlotte: true,
				trigger: {
					global: ["useCard"],
				},
				forced: true,
				filter(event, player) {
					const storage = player.getStorage("stdzhijie_effect");
					if (event.player != storage[0]) {
						return false;
					}
					const index =
						event.player
							.getHistory("useCard", evt => {
								let type = get.type2(evt.card);
								return evt.isPhaseUsing(event.player) && type == storage[1];
							})
							.indexOf(event) + 1;
					return index > 0 && index < 4;
				},
				async content(event, trigger, player) {
					await player.draw({ nodelay: true });
				},
				intro: {
					markcount: () => 0,
					content(storage) {
						return `${get.translation(storage[0])}前三次使用${get.translation(storage[1])}牌，你摸一张牌`;
					},
				},
			},
		},
	},
	stdshushenx: {
		audio: "mbshushen",
		trigger: {
			global: ["phaseEnd"],
		},
		filter(event, player) {
			return player.getStat()?.gain > 2;
		},
		async cost(event, trigger, player) {
			event.result = await player
				.chooseTarget({
					prompt: get.prompt2(event.skill),
					filterTarget: lib.filter.notMe,
					ai(target) {
						return get.recoverEffect(target, get.player(), get.player());
					},
				})
				.forResult();
		},
		async content(event, trigger, player) {
			await event.targets[0].recover();
		},
	},
};

export const translate = {
	std_ganfuren_prefix: "标",
	std_ganfuren: "标甘夫人",
	stdzhijie: "智诫",
	stdzhijie_info: "每轮限一次，一名角色出牌阶段开始时，你可以展示其一张手牌。其此阶段前三次使用与此牌类别相同的牌时，你摸一张牌。 ",
	stdshushenx: "淑慎",
	stdshushenx_info: "每回合结束时，若你于此回合获得了三张或更多牌，你可以令一名其他角色回复1点体力。",
};

export const rank = "bp";
