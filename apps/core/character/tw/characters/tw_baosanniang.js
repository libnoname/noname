import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	tw_baosanniang: {
		sex: "female",
		group: "shu",
		hp: 3,
		skills: ["twshuyong", "twxushen", "twzhennan"],
		dieAudios: ["baosanniang"],
	},
};

export const skill = {
	//鲍三娘
	twshuyong: {
		audio: "xinfu_wuniang",
		trigger: {
			player: ["useCard", "respond"],
		},
		filter(event, player) {
			return event.card.name == "sha" && game.hasPlayer(current => current != player && current.hasCards("hej"));
		},
		async cost(event, trigger, player) {
			event.result = await player
				.chooseTarget({
					prompt: get.prompt2(event.skill),
					filterTarget(card, player, target) {
						return target.hasGainableCards(player, "hej") && target != player;
					},
					ai(target) {
						return get.effect(target, { name: "shunshou_copy" }, get.player(), get.player());
					},
				})
				.forResult();
		},
		async content(event, trigger, player) {
			const [target] = event.targets;
			await player.gainPlayerCard(target, "hej", true);
			if (player.getRoundHistory("gain", evt => evt.getParent(2).name == event.name && evt.getParent(2).targets.includes(target)).length > 2) {
				await target.draw();
			}
		},
	},
	twxushen: {
		audio: "xinfu_xushen",
		limited: true,
		skillAnimation: true,
		animationColor: "orange",
		derivation: ["twwushen", "redangxian", "rezhiman"],
		trigger: { global: "roundStart" },
		async cost(event, trigger, player) {
			const controls = [...[1, 2, 3, 4].map(i => get.cnNumber(i) + "点"), "cancel2"];
			const result = await player
				.chooseControl({
					controls,
					prompt: "许身：你可以摸至多四张牌并失去等量体力",
					ai() {
						const { controls, player } = get.event();
						if (!player.hasCards("hs", card => ["tao", "jiu"].includes(card.name))) {
							return "cancel2";
						}
						const num = game
							.filterPlayer(
								target =>
									get.attitude(target, player) > 0 &&
									target.hasCard(card => {
										return lib.filter.cardSavable(card, player);
									}, "hs")
							)
							.reduce((sum, target) => {
								const cards = target.getCards("hs", card => lib.filter.cardSavable(card, player));
								return sum + cards.reduce((sum2, card) => sum2 + (get.tag(card, "recover") || 0), 0);
							}, 0);
						const minHp = player.getHp() + num;
						return minHp <= 1 ? "cancel2" : Math.min(2, Math.max(0, minHp - 1));
					},
				})
				.forResult();
			if (typeof result?.index == "number" && result.control != "cancel2") {
				event.result = {
					bool: true,
					cost_data: result.index,
				};
			}
		},
		async content(event, trigger, player) {
			const num = event.cost_data + 1;
			player.awakenSkill(event.name);
			player.addTempSkill(event.name + "_effect");
			await player.draw({ num });
			await player.loseHp(num);
		},
		enable: "phaseUse",
		chooseButton: {
			dialog(event, player) {
				return ui.create.dialog("###许身###" + get.skillInfoTranslation("twxushen", null, false));
			},
			chooseControl(event, player) {
				const choices = [...[1, 2, 3, 4].map(i => get.cnNumber(i) + "点"), "cancel2"];
				return choices;
			},
			check() {
				const player = get.player();
				const num = game
					.filterPlayer(
						target =>
							get.attitude(target, player) > 0 &&
							target.hasCard(card => {
								return lib.filter.cardSavable(card, player);
							}, "hs")
					)
					.reduce((sum, target) => {
						const cards = target.getCards("hs", card => lib.filter.cardSavable(card, player));
						return sum + cards.reduce((sum2, card) => sum2 + (get.tag(card, "recover") || 0), 0);
					}, 0);
				const minHp = player.getHp() + num;
				return minHp <= 1 ? "cancel2" : Math.min(2, Math.max(0, minHp - 1));
			},
			backup(result, player) {
				return {
					audio: "twxushen",
					index: result.index,
					skillAnimation: true,
					animationColor: "orange",
					async content(event, trigger, player) {
						const index = get.info(event.name).index;
						player.awakenSkill(event.name.slice(0, -7));
						player.addTempSkill(event.name.slice(0, -7) + "_effect");
						await player.draw(index + 1);
						await player.loseHp(index + 1);
					},
				};
			},
			prompt(result, player) {
				const num = result.index + 1;
				return `摸${get.cnNumber(num)}张牌并失去等量点体力`;
			},
		},
		ai: {
			order: 10,
			result: {
				player(player) {
					if (player.hasUnknown() || player.getHp() > 3) {
						return 0;
					}
					const num = game
						.filterPlayer(
							target =>
								get.attitude(target, player) > 0 &&
								target.hasCard(card => {
									return lib.filter.cardSavable(card, player);
								}, "hs")
						)
						.reduce((sum, target) => {
							const cards = target.getCards("hs", card => lib.filter.cardSavable(card, player));
							return sum + cards.reduce((sum2, card) => sum2 + (get.tag(card, "recover") || 0), 0);
						}, 0);
					const minHp = player.getHp() + num;
					return num > 0 && minHp > 1 ? 1 : 0;
				},
			},
		},
		subSkill: {
			backup: {},
			effect: {
				charlotte: true,
				forced: true,
				trigger: {
					player: "dyingAfter",
				},
				filter(event, player) {
					const evt = event.getParent(2);
					if (!(["twxushen_backup", "twxushen"].includes(evt.name) && evt.player === player)) {
						return false;
					}
					return game.hasGlobalHistory("changeHp", evt => {
						if (evt.player === player) {
							const evt2 = evt.getParent();
							if (evt2.name === "recover") {
								return evt2.getParent("dying") === event && evt2.source?.isIn();
							}
						}
						return false;
					});
				},
				async content(event, trigger, player) {
					let skills = lib.skill.twxushen.derivation.slice();
					let targets = [];
					game.getGlobalHistory("changeHp", evt => {
						if (evt.player === player) {
							const evt3 = evt.getParent();
							if (evt3.name === "recover" && evt3.getParent("dying") === trigger && evt3.source?.isIn()) {
								targets.add(evt3.source);
							}
						}
					});
					targets.sortBySeat();
					while (skills.length) {
						const skill = skills.shift();
						const result = await player
							.chooseTarget()
							.set("createDialog", [`###许身###令一名令你回复过体力的角色获得【${get.translation(skill)}】`, [[skill], "skill"]])
							.set("filterTarget", (card, player, target) => {
								const { targetx } = get.event();
								return targetx?.includes(target);
							})
							.set("ai", target => {
								const { gainSkill: skill, player } = get.event();
								_status.event.skillRankPlayer = target;
								const num = get.skillRank(skill, "inout") * Math.sign(Math.sign(get.attitude(player, target)) - 0.5);
								delete _status.event.skillRankPlayer;
								return num;
							})
							.set("targetx", targets)
							.set("gainSkill", skill)
							.forResult();
						if (result?.bool && result.targets?.length) {
							const [target] = result.targets;
							player.line(target);
							if (target.hasSkill(skill, null, false, false)) {
								await target.draw(3);
							} else {
								await target.addSkills(skill);
							}
						}
					}
				},
			},
		},
	},
	twzhennan: {
		audio: "xinfu_zhennan",
		trigger: { global: "useCardToPlayered" },
		filter(event, player) {
			if (!event.isFirstTarget || get.type(event.card) != "trick") {
				return false;
			}
			const hp = Math.max(1, event.player.hp);
			return event.targets?.length > hp && event.targets.includes(player);
		},
		async cost(event, trigger, player) {
			event.result = await player
				.chooseTarget({
					prompt: get.prompt(event.skill),
					prompt2: "对一名角色造成1点伤害",
					ai(target) {
						return get.damageEffect(target, get.player(), get.player());
					},
				})
				.forResult();
		},
		async content(event, trigger, player) {
			const target = event.targets[0];
			await target.damage();
		},
	},
};

export const translate = {
	tw_baosanniang: "TW鲍三娘",
	tw_baosanniang_prefix: "TW",
	twshuyong: "姝勇",
	twshuyong_info: "当你使用或打出【杀】时，你可以获得一名其他角色区域里的一张牌，若本轮你以此法获得其区域里的牌数大于2，其摸一张牌。",
	twxushen: "许身",
	twxushen_info: `限定技，每轮开始时或出牌阶段，你可以摸至多四张牌并失去等量体力；若你因此进入了濒死状态，你脱离濒死状态后，可以将${get.poptip("twwushen")}、${get.poptip("redangxian")}、${get.poptip("rezhiman")}中的任意个分配给本次濒死结算中令你回复过体力的角色（若其已有对应技能则摸三张牌）。`,
	twzhennan: "镇南",
	twzhennan_info: "一名角色使用普通锦囊牌指定第一个目标后，若目标数量大于X且包含你（X为使用者的体力值，至少为1），你可以对一名角色造成1点伤害。",
};

export const characterTitle = {
	tw_baosanniang: "南中武娘",
};

export const rank = "a";

export const rarity = "legend";
