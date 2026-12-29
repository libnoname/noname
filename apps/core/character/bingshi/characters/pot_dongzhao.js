import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	pot_dongzhao: {
		sex: "male",
		group: "wei",
		hp: 3,
		skills: ["spmiaolve", "spyingjia"],
		dieAudios: ["tw_dongzhao"],
	},
};

export const skill = {
	//势董昭
	spmiaolve: {
		audio: "twmiaolve",
		inherit: "twmiaolve",
		getIndex: () => 1,
		async cost(event, trigger, player) {
			if (trigger.name == "damage") {
				const result = await player
					.chooseButton([`###${get.prompt(event.skill)}###获得一张智囊或摸两张牌`, [get.zhinangs(), "vcard"], [["摸两张牌", "取消"], "tdnodes"]], true)
					.set("ai", button => {
						const player = get.player();
						const { link } = button;
						if (Array.isArray(link)) {
							if (!get.cardPile(cardx => cardx.name == link[2])) {
								return 0;
							}
							return (Math.random() + 1.5) * player.getUseValue({ name: link[2] });
						}
						if (link == "摸两张牌") {
							return get.effect(player, { name: "draw" }, player, player) * 2;
						}
						return 0;
					})
					.forResult();
				event.result = {
					bool: result?.bool && result?.links?.[0] != "取消",
					cost_data: result?.links,
				};
			} else {
				event.result = { bool: true };
			}
		},
		async content(event, trigger, player) {
			if (trigger.name == "damage") {
				if (event.cost_data[0] == "摸两张牌") {
					await player.draw(2);
				} else {
					const card = get.cardPile(card => card.name == event.cost_data[0][2]);
					if (card) {
						await player.gain(card, "gain2");
					}
				}
			} else {
				if (!lib.inpile.includes("dz_mantianguohai")) {
					lib.inpile.add("dz_mantianguohai");
				}
				if (!_status.dz_mantianguohai_suits) {
					_status.dz_mantianguohai_suits = lib.suit.slice(0);
				}
				const list = _status.dz_mantianguohai_suits.randomRemove(2).map(i => game.createCard2("dz_mantianguohai", i, 5));
				if (list.length) {
					await player.gain(list, "gain2", "log");
				}
			}
		},
	},
	spyingjia: {
		audio: "twyingjia",
		inherit: "twyingjia",
		limited: true,
		skillAnimation: true,
		animationColor: "thunder",
		async content(event, trigger, player) {
			const {
				targets: [target],
				cards,
			} = event;
			player.awakenSkill(event.name);
			await player.discard({ cards });
			target.insertPhase(event.name);
			target.addSkill(event.name + "_draw");
		},
		subSkill: {
			mark: {
				charlotte: true,
				init(player, skill) {
					const history = player.getHistory("useCard"),
						map = {};
					if (!history.length) {
						return;
					}
					let num = 0;
					for (const i of history) {
						if (get.type2(i.card) == "trick") {
							if (!map[i.card.name]) {
								if (num == 0) {
									num = 1;
								}
								map[i.card.name] = true;
							} else {
								num = 2;
							}
						}
					}
					if (num > 0) {
						player.addTip(skill, `${get.translation(skill)} ${num}`, "phaseAfter");
					}
				},
				onremove(player, skill) {
					player.removeTip(skill);
				},
				silent: true,
				popup: false,
				firstDo: true,
				trigger: { player: "useCard" },
				filter(event, player) {
					return get.type2(event.card) == "trick";
				},
				async content(event, trigger, player) {
					const history = player.getHistory("useCard"),
						map = {};
					let num = 0;
					for (const i of history) {
						if (get.type2(i.card) == "trick") {
							if (!map[i.card.name]) {
								map[i.card.name] = true;
								if (num == 0) {
									num = 1;
								}
							} else {
								num = 2;
							}
						}
					}
					player.addTip(event.name, `${get.translation(event.name)} ${num}`, "phaseAfter");
				},
			},
			draw: {
				charlotte: true,
				trigger: { player: "phaseBegin" },
				filter(event, player) {
					return event.skill == "spyingjia";
				},
				forced: true,
				popup: false,
				async content(event, trigger, player) {
					player.removeSkill(event.name);
					await player.draw(2);
				},
			},
		},
	},
};

export const translate = {
	pot_dongzhao: "势董昭",
	pot_dongzhao_prefix: "势",
	spmiaolve: "妙略",
	spmiaolve_info: `游戏开始时，你获得两张${get.poptip("dz_mantianguohai")}；当你受到伤害后，你可以选择一项：1：摸两张牌；2：从牌堆或弃牌堆中获得一张${get.poptip("rule_zhinang")}。`,
	spyingjia: "迎驾",
	spyingjia_info: "限定技，一名角色的回合结束后，若你本回合使用了大于等于两张同名锦囊牌，你可以弃置一张手牌，令一名角色执行一个额外的回合，此额外回合开始时，其摸两张牌。",
};

export const characterTitle = {
	pot_dongzhao: "陈筹定势",
};

export const rank = "bp";

export const rarity = "rare";
