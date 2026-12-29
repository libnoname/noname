import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	dc_sb_wuyi: {
		sex: "male",
		group: "shu",
		hp: 4,
		skills: ["dcsbshibian", "dcsbbibu"],
		clans: ["陈留吴氏"],
	},
};

export const skill = {
	//谋吴懿
	dcsbshibian: {
		audio: 2,
		trigger: {
			global: "roundStart",
		},
		filter(event, player) {
			return game.hasPlayer(current => current !== player);
		},
		async cost(event, trigger, player) {
			event.result = await player
				.chooseTarget(get.prompt2(event.skill), lib.filter.notMe)
				.set("ai", target => {
					const player = get.player();
					const targets = game.filterPlayer(current => {
						if (player.inRange(current) || get.attitude(player, current) > 0) {
							return false;
						}
						return target.inRange(current);
					});
					return targets.length + 1;
				})
				.forResult();
		},
		async content(event, trigger, player) {
			const skill = `${event.name}_effect`;
			player.addTempSkill(skill, { global: "roundStart" });
			player.markAuto(skill, event.targets);
			player.addTip(
				skill,
				`识变 ${player
					.getStorage(skill)
					.map(i => get.translation(i))
					.join(" ")}`
			);
		},
		subSkill: {
			effect: {
				audio: "dcsbshibian",
				charlotte: true,
				onremove(player, skill) {
					player.removeTip(skill);
					player.setStorage(skill, null, true);
				},
				intro: {
					content: "本轮在$攻击范围内的角色视为在你攻击范围内",
				},
				trigger: {
					player: "useCard",
				},
				filter(event, player) {
					if (event.card.name !== "sha" && get.type(event.card) !== "trick") {
						return false;
					}
					const list = player.getStorage("dcsbshibian_effect");
					if (!list.length) {
						return false;
					}
					return game.hasPlayer(current => {
						if (event.targets?.includes(current)) {
							return false;
						}
						if (!lib.filter.targetEnabled2(event.card, event.player, current)) {
							return false;
						}
						return list.some(target => target.inRange(current));
					});
				},
				async cost(event, trigger, player) {
					const list = player.getStorage(event.skill);
					const targets = game.filterPlayer(current => {
						if (trigger.targets?.includes(current)) {
							return false;
						}
						if (!lib.filter.targetEnabled2(trigger.card, trigger.player, current)) {
							return false;
						}
						return list.some(target => target.inRange(current));
					});
					event.result = await player
						.chooseTarget(get.prompt(event.skill), `令一名在本轮〖识变〗目标攻击范围内的角色成为${get.translation(trigger.card)}的额外目标`, (card, player, target) => {
							return get.event().targetx.includes(target);
						})
						.set("targetx", targets)
						.set("ai", target => {
							const player = get.player();
							const trigger = get.event().getTrigger();
							return get.effect(target, trigger.card, trigger.player, player);
						})
						.forResult();
				},
				locked: false,
				async content(event, trigger, player) {
					const { targets } = event;
					game.log(targets, "成为", trigger.card, "的额外目标");
					trigger.targets.addArray(targets);
				},
				mod: {
					inRange(from, to) {
						const list = from.getStorage("dcsbshibian_effect");
						if (!list.length) {
							return;
						}
						if (
							list.some(current => {
								if (current._isInShibian) {
									return false;
								}
								current._isInShibian = true;
								const bool = current.inRange(to);
								delete current._isInShibian;
								return bool;
							})
						) {
							return true;
						}
					},
				},
			},
		},
	},
	dcsbbibu: {
		audio: 2,
		trigger: {
			global: ["useCardToTarget", "useCardAfter"],
		},
		filter(event, player) {
			if (event.card.name !== "sha" && get.type(event.card) !== "trick") {
				return false;
			}
			const target = event.name === "useCard" ? event.player : event.target;
			if (target !== player.getNext() && target !== player.getPrevious()) {
				return false;
			}
			if (event.name === "useCard") {
				return target.getHistory("useCard", evt => evt.card.name === "sha" || get.type(evt.card) === "trick").indexOf(event) === 0;
			}
			if (event.targets?.length !== 1) {
				return false;
			}
			const evts = game.getGlobalHistory("useCard", evt => (evt.card.name === "sha" || get.type(evt.card) === "trick") && (evt.targets?.includes(target) || evt.dcsbbibu === target) && evt.player !== player);
			return evts.indexOf(event.getParent()) === 0;
		},
		logTarget(event, player) {
			return event.name === "useCard" ? event.player : event.target;
		},
		prompt2(event, player) {
			if (event.name === "useCard") {
				return `摸一张牌，然后可以视为使用${get.translation(event.card)}`;
			}
			return `摸一张牌并令${get.translation(event.card)}的目标改为自己`;
		},
		check(event, player) {
			const { card, player: source, target } = event;
			if (event.name === "useCard") {
				if (card.name === "wuxie") {
					return get.effect(player, { name: "draw" }, player, player) > 0;
				}
				return player.getUseValue(get.autoViewAs({ name: card.name, nature: card.nature, isCard: true })) > 0;
			}
			//嘻嘻，我一定要活下去口牙
			return get.effect(target, card, source, player) < get.effect(player, card, source, player);
		},
		async content(event, trigger, player) {
			const {
				targets: [target],
			} = event;
			await player.draw();
			if (trigger.name === "useCard") {
				const card = get.autoViewAs({ name: trigger.card.name, nature: trigger.card.nature, isCard: true });
				await player.chooseUseTarget(card, false);
				return;
			}
			game.log(trigger.card, "的目标改为", player);
			trigger.targets.remove(target);
			trigger.getParent().triggeredTargets2.remove(target);
			trigger.getParent()[event.name] = target;
			trigger.untrigger();
			trigger.targets.push(player);
		},
	},
};

export const translate = {
	dc_sb_wuyi: "新杀谋吴懿",
	dc_sb_wuyi_prefix: "新杀谋",
	dcsbshibian: "识变",
	dcsbshibian_info: "每轮开始时，你可以选择一名其他角色，本轮其攻击范围内的角色视为在你攻击范围内，且你使用【杀】或普通锦囊牌可以指定一名其攻击范围内的角色为额外目标。",
	dcsbbibu: "庇部",
	dcsbbibu_info: "当你的上家或下家每回合首次：成为其他角色使用【杀】或普通锦囊牌的唯一目标时，你可以摸一张牌，然后将此牌转移给你；使用【杀】或普通锦囊牌结算结束后，你可以摸一张牌，然后可以视为使用此牌。",
	"#dcsbshibian1": "将军得天时，吾不敢逆天而行。",
	"#dcsbshibian2": "懿拜明主，无愧于天地。",
	"#dcsbbibu1": "我死则死，袍泽何辜？",
	"#dcsbbibu2": "昔项王踌躇乌江，我何只身南渡？",
	"#dc_sb_wuyi:die": "功与过，留后人说。",
};

export const characterTitle = {
	dc_sb_wuyi: "恤下媲子",
};

export const rank = "ap";

export const rarity = "epic";
