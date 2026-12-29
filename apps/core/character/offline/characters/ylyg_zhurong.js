import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	ylyg_zhurong: {
		sex: "female",
		group: "shu",
		hp: 4,
		skills: ["ylyg_lieren", "ylyg_juxiang"],
		names: "null|null",
	},
};

export const skill = {
	//雁翎祝融
	ylyg_lieren: {
		audio: "lieren",
		trigger: { player: "useCardToPlayered" },
		filter(event, player) {
			if (get.name(event.card) !== "sha" || event.targets?.length !== 1) {
				return false;
			}
			return player.getHistory("useCard", evt => get.name(evt.card) === "sha").indexOf(event.getParent()) === 0 && player.canCompare(event.target);
		},
		logTarget: "target",
		check(event, player) {
			const { target } = event;
			if (get.attitude(player, target) > 0) {
				return false;
			}
			let maxnum = 0;
			const cards2 = target.getCards("h");
			for (const card of cards2) {
				if (get.number(card) > maxnum) {
					maxnum = get.number(card);
				}
			}
			if (maxnum > 10) {
				maxnum = 10;
			}
			if (maxnum < 5 && cards2.length > 1) {
				maxnum = 5;
			}
			const cards = player.getCards("h");
			for (const card of cards) {
				if (get.number(card) < maxnum) {
					return true;
				}
			}
			return false;
		},
		async content(event, trigger, player) {
			const {
				targets: [target],
			} = event;
			const result = await player
				.chooseToCompare(target)
				.set("small", get.attitude(player, target) < 0)
				.forResult();
			if (!result.winner?.isIn()) {
				return;
			}
			const { winner } = result;
			winner
				.when({ global: "useCardAfter" })
				.filter(evt => evt.card === trigger.card)
				.then(async (event, trigger, player) => {
					const hs = player.getCards("h");
					if (!hs.length) {
						return;
					}
					const vcard = get.autoViewAs({ name: "nanman" }, hs);
					if (player.hasUseTarget(vcard)) {
						await player.chooseUseTarget({
							card: vcard,
							cards: hs,
							forced: true,
						});
					}
				});
		},
	},
	ylyg_juxiang: {
		audio: "juxiang1",
		trigger: { global: "useCard" },
		filter(event, player) {
			return event.card.name === "nanman";
		},
		async cost(event, trigger, player) {
			if (trigger.player === player) {
				event.result = await player
					.chooseBool({
						prompt: get.prompt(event.skill),
						prompt2: `令${get.translation(trigger.card)}对体力值大于你的角色造成的伤害+1`,
						choice: (() => {
							const { targets, card } = trigger;
							let eff = 0;
							for (const target of targets) {
								eff += get.effect(target, card, player, player);
							}
							return eff > 0;
						})(),
					})
					.forResult();
			} else {
				event.result = { bool: true };
			}
		},
		async content(event, trigger, player) {
			if (trigger.player === player) {
				player.addTempSkill(`${event.name}_damage`);
				player.markAuto(`${event.name}_damage`, trigger.card);
			} else {
				trigger.excluded.add(player);
				player
					.when({ global: "useCardAfter" })
					.filter(evt => evt.card === trigger.card)
					.then(async (event, trigger, player) => {
						const { cards } = trigger;
						if (cards.someInD()) {
							await player.gain({ cards: cards.filterInD(), animate: "gain2" });
						}
					});
			}
		},
		subSkill: {
			damage: {
				charlotte: true,
				onremove: true,
				forced: true,
				popup: false,
				trigger: {
					source: "damageBegin1",
				},
				filter(event, player) {
					return player.getStorage("ylyg_juxiang_damage").includes(event.card) && event.player.getHp() > player.getHp();
				},
				async content(event, trigger, player) {
					trigger.num++;
				},
			},
		},
	},
};

export const translate = {
	ylyg_zhurong: "雁翎祝融",
	ylyg_zhurong_prefix: "雁翎",
	ylyg_lieren: "烈刃",
	ylyg_lieren_info: "当你每回合首次使用【杀】指定唯一目标后，你可以与其拼点，赢的角色于此【杀】结算后将所有手牌当【南蛮入侵】使用。",
	ylyg_juxiang: "巨象",
	ylyg_juxiang_info: "当一名角色使用【南蛮入侵】时，若使用者不为你，此牌对你无效且你于结算后获得之；否则你可令此牌对体力值大于你的角色造成的伤害+1。",
};

export const characterTitle = {
	ylyg_zhurong: "刺美人",
};

export const rank = "b";

export const rarity = "rare";
