import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	re_xinxianying: {
		sex: "female",
		group: "wei",
		hp: 3,
		skills: ["rezhongjian", "recaishi"],
		dieAudios: ["xinxianying"],
	},
};

export const skill = {
	//辛宪英
	rezhongjian: {
		enable: "phaseUse",
		audio: "zhongjian",
		usable(skill, player) {
			return 1 + (player.hasSkill(`${skill}_rewrite`, null, null, false) ? 1 : 0);
		},
		filter(event, player) {
			return game.hasPlayer(current => lib.skill.rezhongjian.filterTarget(null, player, current));
		},
		filterTarget(card, player, target) {
			if (!player.storage.rezhongjian_effect) {
				return true;
			}
			return !player.storage.rezhongjian_effect[0]?.includes(target) && !player.storage.rezhongjian_effect[1]?.includes(target);
		},
		line: false,
		log: "notarget",
		async content(event, trigger, player) {
			const { target } = event;
			const result = await player
				.chooseControl()
				.set("prompt", `忠鉴：为${get.translation(target)}选择获得一项效果`)
				.set("choiceList", ["令其于下回合开始前首次造成伤害后弃置两张牌", "令其于下回合开始前首次受到伤害后摸两张牌"])
				.set("ai", () => {
					const player = get.player();
					const { target } = get.event().getParent();
					return get.attitude(player, target) > 0 ? 1 : 0;
				})
				.forResult();
			if (typeof result?.index !== "number") {
				return;
			}
			const skill = `${event.name}_effect`;
			player.addTempSkill(skill, { player: "phaseBeginStart" });
			player.storage[skill][result.index].push(target);
			player.markSkill(skill);
		},
		ai: {
			order: 10,
			expose: 0,
			result: {
				player(player, target) {
					if (get.attitude(player, target) === 0) {
						return false;
					}
					const sgn = get.sgn((get.realAttitude || get.attitude)(player, target));
					if (
						game.countPlayer(current => {
							return get.sgn((get.realAttitude || get.attitude)(player, current)) === sgn;
						}) <=
						game.countPlayer(current => {
							return get.sgn((get.realAttitude || get.attitude)(player, current)) !== sgn;
						})
					) {
						return 1;
					}
					return 0.9;
				},
			},
		},
		subSkill: {
			rewrite: { charlotte: true },
			effect: {
				init(player, skill) {
					player.storage[skill] ??= [[], []];
				},
				charlotte: true,
				onremove: true,
				trigger: { global: ["damageSource", "damageEnd"] },
				filter(event, player, name) {
					const index = name === "damageSource" ? 0 : 1;
					const target = name === "damageSource" ? event.source : event.player;
					return target?.isIn() && player.storage["rezhongjian_effect"][index].includes(target);
				},
				forced: true,
				logTarget(event, player, name) {
					return name === "damageSource" ? event.source : event.player;
				},
				async content(event, trigger, player) {
					const [target] = event.targets;
					const index = event.triggername === "damageSource" ? 0 : 1;
					const storage = player.storage[event.name];
					storage[index].remove(target);
					if (storage[0].length + storage[1].length) {
						player.markSkill(event.name);
					} else {
						player.removeSkill(event.name);
					}
					await target[event.triggername === "damageSource" ? "chooseToDiscard" : "draw"](2, true, "he");
					await player.draw();
				},
				intro: {
					markcount(storage) {
						if (!storage) {
							return 0;
						}
						return storage[0].length + storage[1].length;
					},
					mark(dialog, storage, player) {
						if (!storage) {
							return "尚未选择";
						}
						if (player === game.me || player.isUnderControl()) {
							if (storage?.[0]?.length) {
								dialog.addText("弃牌");
								dialog.add([storage[0], "player"]);
							}
							if (storage?.[1]?.length) {
								dialog.addText("摸牌");
								dialog.add([storage[1], "player"]);
							}
						} else {
							dialog.addText(`${get.translation(player)}共选择了${get.cnNumber(storage[0].length + storage[1].length)} 人`);
						}
					},
				},
			},
		},
	},
	recaishi: {
		isSame(event) {
			const cards = [];
			event.player.getHistory("gain", evt => {
				if (evt.getParent().name === "draw" && evt.getParent("phaseDraw") === event) {
					cards.addArray(evt.cards);
				}
			});
			if (!cards.length) {
				return "nogain";
			}
			const list = cards.map(card => get.suit(card)).toUniqued();
			if (list.length === 1) {
				return true;
			}
			if (list.length === cards.length) {
				return false;
			}
			return "nogain";
		},
		audio: "caishi",
		trigger: { player: "phaseDrawEnd" },
		filter(event, player) {
			const isSame = lib.skill.recaishi.isSame(event);
			if (isSame === "nogain") {
				return false;
			}
			return isSame || player.isDamaged();
		},
		async cost(event, trigger, player) {
			const isSame = lib.skill.recaishi.isSame(trigger);
			if (isSame) {
				event.result = {
					bool: true,
					cost_data: "rewrite",
				};
			} else if (player.isDamaged()) {
				event.result = await player
					.chooseBool(get.prompt(event.skill), "回复1点体力，然后本回合内不能对自己使用牌")
					.set(
						"choice",
						(() => {
							if (player.countCards("h", "tao")) {
								return false;
							}
							if (player.hp < 2) {
								return true;
							}
							return (
								player.countCards("h", card => {
									const info = get.info(card);
									return info && (info.toself || info.selectTarget === -1) && player.canUse(card, player) && player.getUseValue(card) > 0;
								}) === 0
							);
						})()
					)
					.forResult();
			}
		},
		async content(event, trigger, player) {
			if (event.cost_data === "rewrite") {
				player.addTempSkill("rezhongjian_rewrite");
			} else {
				await player.recover();
				player.addTempSkill(`${event.name}_effect`);
			}
		},
		subSkill: {
			effect: {
				charlotte: true,
				mark: true,
				intro: { content: "本回合内不能对自己使用牌" },
				mod: {
					targetEnabled(card, player, target) {
						if (player === target) {
							return false;
						}
					},
				},
			},
		},
	},
};

export const translate = {
	re_xinxianying: "新杀辛宪英",
	re_xinxianying_prefix: "新杀",
	rezhongjian: "忠鉴",
	rezhongjian_info: "出牌阶段限一次，你可以选择一名本回合内未选择过的角色（其他角色不可见）。你令其获得一项效果直至你的下回合开始：①其下次造成伤害后弃置两张牌，然后你摸一张牌。②其下次受到伤害后摸两张牌，然后你摸一张牌。",
	recaishi: "才识",
	recaishi_info: `摸牌阶段结束时，若你于本阶段内因摸牌而获得的所有的牌：花色均相同，你将${get.poptip("rezhongjian")}于本回合内改为“出牌阶段限两次”。不均相同，你可回复1点体力。若如此做，你本回合内不能对自己使用牌。`,
};

export const characterTitle = {
	re_xinxianying: "名门智女",
};

export const rank = "bm";

export const rarity = "rare";
