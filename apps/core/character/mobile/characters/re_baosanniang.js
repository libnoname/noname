import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	re_baosanniang: {
		sex: "female",
		group: "shu",
		hp: 3,
		skills: ["mbshuyong", "mbxushen", "mbzhennan"],
		dieAudios: ["baosanniang"],
	},
};

export const skill = {
	//三娘
	mbshuyong: {
		audio: "meiyong",
		trigger: {
			player: ["useCard", "respond"],
		},
		filter(event, player) {
			return event.card.name == "sha";
		},
		async cost(event, trigger, player) {
			event.result = await player
				.chooseTarget(get.prompt2(event.skill), (card, player, target) => {
					return target.countGainableCards(player, "hej") && target != player;
				})
				.set("ai", target => get.effect(target, { name: "shunshou_copy" }, get.player(), get.player()))
				.forResult();
		},
		async content(event, trigger, player) {
			const [target] = event.targets;
			await player.gainPlayerCard(target, "hej", true);
			if (player.getRoundHistory("gain", evt => evt.getParent(2).name == event.name && evt.getParent(2).targets.includes(target)).length > 1) {
				await target.draw();
			}
		},
	},
	mbxushen: {
		limited: true,
		audio: "xinfu_xushen",
		enable: "phaseUse",
		chooseButton: {
			dialog(event, player) {
				return ui.create.dialog("###许身###" + get.skillInfoTranslation("mbxushen", null, false));
			},
			chooseControl(event, player) {
				const choices = [...[1, 2, 3].map(i => get.cnNumber(i) + "点"), "cancel2"];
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
					audio: "xinfu_xushen",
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
				return `摸${get.cnNumber(num)}张牌并失去${num}点体力`;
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
		derivation: ["new_rewusheng", "redangxian", "rezhiman"],
		subSkill: {
			backup: {},
			effect: {
				charlotte: true,
				forced: true,
				trigger: { player: "dyingAfter" },
				filter(event, player) {
					const evt2 = event.getParent(2);
					if (!(evt2.name === "mbxushen_backup" && evt2.player === player)) {
						return false;
					}
					const skills = lib.skill.mbxushen.derivation;
					return game.hasGlobalHistory("changeHp", evt => {
						if (evt.player === player) {
							const evt3 = evt.getParent();
							if (evt3.name === "recover") {
								return evt3.getParent("dying") === event && evt3.source?.isIn();
							}
						}
						return false;
					});
				},
				async content(event, trigger, player) {
					let skills = lib.skill.mbxushen.derivation.slice();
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
	wusheng_re_baosanniang: { audio: 1 },
	zhiman_re_baosanniang: { audio: 1 },
	mbzhennan: {
		audio: "xinfu_zhennan",
		trigger: { global: "useCardToPlayered" },
		filter(event, player) {
			if (!event.isFirstTarget || !event.targets.includes(player) || get.type2(event.card) !== "trick") {
				return false;
			}
			return event.targets.length > Math.max(1, event.player.getHp());
		},
		async cost(event, trigger, player) {
			event.result = await player
				.chooseCardTarget({
					prompt: get.prompt(event.skill),
					prompt2: "弃置一张牌并对一名角色造成1点伤害",
					filterCard(card, player) {
						return lib.filter.cardDiscardable(card, player, "mbzhennan");
					},
					position: "he",
					filterTarget: true,
					ai1(card) {
						return 5 - get.value(card);
					},
					ai2(target) {
						const player = get.player();
						return get.damageEffect(target, player, player);
					},
				})
				.forResult();
		},
		async content(event, trigger, player) {
			const {
				cards,
				targets: [target],
			} = event;
			await player.modedDiscard(cards);
			await target.damage("nocard");
		},
	},
	mbfangxu: {
		audio: 4,
		onChooseToUse(event) {
			const player = event.player;
			if (!game.online && (player.getStat().skill.mbfangxu || 0) < lib.skill.mbfangxu.usable) {
				event.set(
					"mbfangxu",
					(() => {
						event.mbfangxu ??= {};
						event.mbfangxu[player.playerid] = player.getHistory("gain").reduce((cards, evt) => cards.addArray(evt.cards), []);
						return event.mbfangxu;
					})()
				);
			}
		},
		enable: "chooseToUse",
		filter(event, player) {
			const cards = player.getCards("he", card => event.mbfangxu?.[player.playerid]?.includes(card));
			return ["sha", "shan"].some(name => cards.some(i => event.filterCard(get.autoViewAs({ name: name }, [i]), player, event)));
		},
		usable: 2,
		chooseButton: {
			dialog(event, player) {
				let vcards = [],
					cards = player.getCards("he", card => event.mbfangxu[player.playerid].includes(card));
				for (const name of ["sha", "shan"]) {
					cards.some(i => event.filterCard(get.autoViewAs({ name: name }, [i]), player, event)) && vcards.push(["基本", "", name]);
				}
				const dialog = ui.create.dialog("芳许", [vcards, "vcard"], "hidden");
				dialog.direct = true;
				return dialog;
			},
			ai: () => 1,
			prompt(links) {
				return `###芳许###<div class="text center">将一张本回合获得的牌当作【${get.translation(links[0][2])}】使用</div>`;
			},
			backup(links, player) {
				return {
					audio: "mbfangxu",
					logAudio: () => 1,
					filterCard(card, player) {
						return get.event().mbfangxu?.[player.playerid]?.includes(card);
					},
					position: "he",
					check(card) {
						return 7 - get.value(card);
					},
					viewAs: { name: links[0][2] },
					async precontent(event, trigger, player) {
						await player.addTempSkill("mbfangxu_effect");
					},
				};
			},
		},
		ai: {
			order(item, player) {
				return get.event().type === "phase" ? get.order({ name: "sha" }, player) + 0.1 : 1;
			},
			respondSha: true,
			respondShan: true,
			skillTagFilter(player, tag, arg) {
				const cards = player.getHistory("gain").reduce((cards, evt) => cards.addArray(evt.cards), []);
				return arg !== "respond" && (player.getStat().skill.mbfangxu || 0) < lib.skill.mbfangxu.usable && cards.containsSome(...player.getCards("he"));
			},
			result: { player: 1 },
		},
		subSkill: {
			backup: {},
			effect: {
				audio: "mbfangxu",
				logAudio: index => (typeof index === "number" ? "mbfangxu" + index + ".mp3" : ""),
				charlotte: true,
				trigger: { player: ["useCard", "useCardAfter"] },
				filter(event, player, name) {
					return event.skill === "mbfangxu_backup" && (name === "useCard" || typeof event.mbfangxu_guess?.[player.playerid] === "number");
				},
				forced: true,
				popup: false,
				async content(event, trigger, player) {
					const card = trigger.card,
						target = _status.currentPhase;
					if (event.triggername === "useCard") {
						const str = get.translation(card);
						const result = await player
							.chooseControl()
							.set("choiceList", [`若${str}造成伤害，你弃置受伤角色至多两张牌`, `若${str}未造成伤害${target?.isIn() ? `，${get.translation(target)}摸两张牌` : ""}`])
							.set("prompt", "芳许：请进行你的选择（不公开）")
							.set("ai", () => {
								const player = get.player(),
									target = _status.currentPhase;
								const trigger = get.event().getTrigger();
								let guess = 1;
								trigger.card.name === "sha" && trigger.targets.some(i => i.mayHaveShan(player, "use")) && guess--;
								guess === 1 ? target?.isIn() && get.effect(target, { name: "draw" }, player, player) < 0 && guess-- : trigger.targets.some(i => i.mayHaveShan(player, "use") && get.effect(target, { name: "guohe_copy2" }, player, player) < 0) && guess++;
								return guess;
							})
							.forResult();
						player.logSkill(event.name, null, null, null, [2]);
						trigger.set(
							"mbfangxu_guess",
							(() => {
								trigger.mbfangxu_guess ??= {};
								trigger.mbfangxu_guess[player.playerid] = result.index;
								return trigger.mbfangxu_guess;
							})()
						);
					} else {
						const guess = trigger.mbfangxu_guess[player.playerid];
						const goon = game.hasPlayer2(i => i.hasHistory("damage", evt => evt.card === card));
						if (goon === Boolean(guess)) {
							return;
						}
						switch (guess) {
							case 0: {
								const targets = game.filterPlayer(i => i.hasHistory("damage", evt => evt.card === card)).sortBySeat();
								if (targets.length) {
									player.logSkill(event.name, targets, null, null, [3]);
									for (const i of targets) {
										await player.discardPlayerCard(i, [1, 2], "he", true);
									}
								}
								break;
							}
							case 1: {
								if (target?.isIn()) {
									player.logSkill(event.name, [target], null, null, [4]);
									await target.draw(2);
								}
								break;
							}
						}
					}
				},
			},
		},
	},
	mbzhuguan: {
		audio: 4,
		logAudio: event => (event.name == "phase" ? ["mbzhuguan3.mp3", "mbzhuguan4.mp3"] : 2),
		trigger: { player: ["useCard", "phaseBegin"] },
		filter(event, player) {
			if (event.name === "phase") {
				return player.hasCard(card => card.hasGaintag("mbzhuguan") && lib.filter.cardDiscardable(card, player), "h");
			}
			return get.type(event.card) === "basic" && get.color(event.card) === "red";
		},
		forced: true,
		async content(event, trigger, player) {
			if (trigger.name === "phase") {
				await player.discard(player.getCards("h", card => card.hasGaintag(event.name) && lib.filter.cardDiscardable(card, player)));
			} else {
				const next = player.draw();
				next.gaintag.add(event.name);
				await next;
			}
		},
		onremove(player, skill) {
			player.removeGaintag(skill);
		},
		mod: {
			ignoredHandcard(card, player) {
				if (card.hasGaintag("mbzhuguan")) {
					return true;
				}
			},
			cardDiscardable(card, player, name) {
				if (name === "phaseDiscard" && card.hasGaintag("mbzhuguan")) {
					return false;
				}
			},
		},
	},
	mblisuo: {
		audio: 2,
		enable: "phaseUse",
		filter(event, player) {
			return player.countCards("h") > 0 && game.hasPlayer(target => lib.skill.mblisuo.filterTarget(null, player, target));
		},
		filterTarget(card, player, target) {
			return target !== player && target.countCards("h") > 0;
		},
		usable: 1,
		async content(event, trigger, player) {
			const target = event.target;
			const next = player.chooseCardOL([player, target], "h", true, "栗索：请展示任意张手牌", [1, Infinity], "allowChooseAll").set("ai", () => -0.5 + Math.random());
			next._args.remove("glow_result");
			const result2 = await next.forResult();
			const [playerCards, targetCards] = result2.map(i => i.cards);
			const cards = [...playerCards, ...targetCards];
			await player
				.showCards(cards, get.translation(player) + "发动了【栗索】")
				.set("customButton", button => {
					const target = get.owner(button.link);
					if (target) {
						game.createButtonCardsetion(`${target.getName(true)}`, button);
					}
				})
				.set("delay_time", 4)
				.set("multipleShow", true);
			let sgn = playerCards.length - targetCards.length;
			if (sgn > 0) {
				target.addTempSkill(event.name + "_zhixi", { player: "phaseUseAfter" });
				target.addMark(event.name + "_zhixi", targetCards.length, false);
			} else if (sgn < 0) {
				sgn = playerCards.length;
				const recastCards = playerCards.filter(i => player.canRecast(i));
				recastCards.length > 0 && (await player.recast(recastCards));
				while (sgn > 0) {
					const result = await player
						.chooseToUse(
							function (card, player, event) {
								return get.name(card) === "sha" && lib.filter.filterCard.apply(this, arguments);
							},
							`栗索（剩余${sgn}张）<div class="text center">你可以对${get.translation(target)}使用无距离和任何次数限制的【杀】</div></div>`
						)
						.set("targetRequired", true)
						.set("complexSelect", true)
						.set("complexTarget", true)
						.set("filterTarget", function (card, player, target) {
							const source = get.event().sourcex;
							return (target === source || ui.selected.targets.includes(source)) && lib.filter.targetEnabled.apply(this, arguments);
						})
						.set("sourcex", target)
						.set("addCount", false)
						.forResult();
					if (result?.bool) {
						sgn--;
					} else {
						break;
					}
				}
			}
		},
		ai: {
			order: 10,
			result: { target: -1 },
		},
		subSkill: {
			zhixi: {
				charlotte: true,
				onremove: true,
				markimage: "image/character/sunluyu.jpg",
				mark: true,
				intro: {
					markcount: storage => (storage || 0).toString(),
					content: storage => `下个出牌阶段还可使用${storage || 0}张牌`,
				},
				trigger: { player: "useCard0" },
				filter(event, player) {
					return player.isPhaseUsing() && player.countMark("mblisuo_zhixi") > 0;
				},
				forced: true,
				popup: false,
				firstDo: true,
				async content(event, trigger, player) {
					player.removeMark(event.name, 1, false);
				},
				mod: {
					cardUsable(card, player) {
						if (player.isPhaseUsing() && !player.hasMark("mblisuo_zhixi")) {
							return false;
						}
					},
					cardSavable(card, player) {
						if (player.isPhaseUsing() && !player.hasMark("mblisuo_zhixi")) {
							return false;
						}
					},
				},
			},
		},
	},
	meiyong: {
		inherit: "xinfu_wuniang",
		audio: "xinfu_wuniang",
		async content(event, trigger, player) {
			const result = await player
				.chooseTarget(get.prompt("meiyong"), "获得一名其他角色区域内的一张牌，然后其摸一张牌。", function (card, player, target) {
					if (player == target) {
						return false;
					}
					return target.countGainableCards(player, "hej") > 0;
				})
				.set("ai", function (target) {
					return 10 - get.attitude(_status.event.player, target);
				})
				.forResult();
			if (!result.bool) {
				return;
			}
			const target = result.targets[0];
			player.logSkill("meiyong", target);
			await player.gainPlayerCard(target, "hej", true);
			await target.draw();
		},
	},
};

export const translate = {
	meiyong: "姝勇",
	meiyong_info: "当你使用或打出【杀】时，你可以获得一名其他角色区域内的一张牌，然后其摸一张牌。",
	re_baosanniang: "手杀鲍三娘",
	re_baosanniang_prefix: "手杀",
	mbshuyong: "姝勇",
	mbshuyong_info: "当你使用或打出【杀】时，你可以获得一名其他角色区域内的一张牌。若本轮你以此法获得其区域内的牌数大于1，其摸一张牌。",
	mbxushen: "许身",
	mbxushen_info: `限定技，出牌阶段，你可以摸至多三张牌并失去等量体力，然后若你因此进入濒死状态，则当你脱离此次濒死状态后，你可以将${get.poptip("new_rewusheng")}${get.poptip("redangxian")}${get.poptip("rezhiman")}分配给本次濒死令你回复过体力的角色（若其已拥有，改为摸三张牌）。`,
	mbzhennan: "镇南",
	mbzhennan_info: "一名角色使用普通锦囊牌指定首个目标后，若此牌目标包含你且此牌目标数大于X（X为此牌使用者的体力值且至少为1），则你可以弃置一张牌并对一名角色造成1点伤害。",
	mbfangxu: "芳许",
	mbfangxu_info: "每回合限两次，你可以将一张本回合获得的牌当作【杀】或【闪】使用，你因此使用牌时选择一项（不公开选择）：①若此牌造成伤害，弃置受伤角色至多两张牌；②若此牌未造成伤害，当前回合角色摸两张牌。",
	mbzhuguan: "筑关",
	mbzhuguan_info: "锁定技。①当你使用红色基本牌时，你摸一张牌（不计入手牌上限）。②回合开始时，你弃置所有“筑关”牌。",
	mblisuo: "栗索",
	mblisuo_info: "出牌阶段限一次，你可以与一名有手牌的角色同时展示任意张手牌。若你展示的手牌数大于其，则其下个出牌阶段至多使用其展示牌数张牌；若你展示的手牌数小于其，则你重铸你展示的牌，然后可以对其使用至多你展示牌数张无距离和任何次数限制的【杀】。",
	"#mbfangxu1": "关将军，这一招教我如何？",
	"#mbfangxu2": "且看我如何制你。",
	"#mbfangxu3": "挽弓如月，一箭封喉。",
	"#mbfangxu4": "余生只愿与君度。",
	"#mbzhuguan1": "尔等贼子，休想进犯一步。",
	"#mbzhuguan2": "妾与夫君，共守此关！",
	"#mbzhuguan3": "大汉危亡，此关必竭力相保。",
	"#mbzhuguan4": "愿为大汉铜墙铁壁！",
	"#mblisuo1": "大胆贼人，安敢欺良家女子。",
	"#mblisuo2": "套索一出，还不手到擒来。",
	"#wusheng_re_baosanniang1": "逆贼可识此套刀法! ",
	"#zhiman_re_baosanniang1": "蛮人亦为百姓，还须以柔制之。",
	"#xinfu_zhennan1": "镇守南中，夫君无忧。",
	"#xinfu_zhennan2": "与君携手，定平蛮夷。",
};

export const characterTitle = {
	re_baosanniang: "南中武娘",
};

export const rank = "bp";

export const rarity = "rare";
