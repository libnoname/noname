import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	wufu: {
		sex: "male",
		group: "qun",
		hp: 3,
		skills: ["dczhonge", "dcjuekai"],
	},
};

export const skill = {
	dczhonge: {
		audio: 2,
		enable: "phaseUse",
		usable: 1,
		filterTarget: lib.filter.notMe,
		filterCard(card, player) {
			return player.countCards("h") > player.maxHp;
		},
		selectCard() {
			const player = get.player();
			if (player.countCards("h") <= player.maxHp) {
				return [0, 1];
			}
			return player.countCards("h") - player.maxHp;
		},
		allowChooseAll: true,
		async content(event, trigger, player) {
			if (!event.cards?.length) {
				await player.drawTo(player.maxHp);
			}
			const target = event.target,
				targets = [player, target];
			const map = await game.chooseAnyOL(targets, get.info(event.name).chooseControl, [targets]).forResult();
			let list = [];
			for (const i of targets) {
				const result = map.get(i);
				i.popup(result.control);
				list.push(result.control);
			}
			list.sort((a, b) => (a === "摸牌" ? -1 : 1));
			const bool = list[0] != list[1];
			for (const i of list) {
				for (const current of targets) {
					if (i == "摸牌") {
						await current.draw();
						if (bool && current == player) {
							await current.draw();
						}
					} else {
						const sha = new lib.element.VCard({ name: "sha", isCard: true }),
							aim = current === player ? target : player;
						if (current.isIn() && current.canUse(sha, aim, false)) {
							current.line(aim);
							await current.useCard(sha, aim, false, "noai");
						}
						if (bool && current == player) {
							const sha2 = new lib.element.VCard({ name: "sha", isCard: true });
							if (current.isIn() && current.canUse(sha2, aim, false)) {
								current.line(aim);
								await current.useCard(sha2, aim, false, "noai");
							}
						}
					}
				}
			}
		},
		chooseControl(player, targets, eventId) {
			const str = get.translation(targets[0] == player ? targets[1] : targets[0]);
			return player
				.chooseControl("摸牌", "出杀")
				.set("prompt", `忠锷：请选择一项与${str}依次执行`)
				.set("prompt2", `若你与其选择的选项不同，${get.translation(targets[0])}执行时额外执行一遍`)
				.set("ai", () => {
					if (get.event().att > 0) {
						return "摸牌";
					}
					return Math.random() > 0.3 ? "出杀" : "摸牌";
				})
				.set("att", Math.max(get.attitude(targets[0], targets[1]), get.attitude(targets[1], targets[0])))
				.set("id", eventId)
				.set("_global_waiting", true);
		},
		ai: {
			order: 3,
			result: {
				target(player, target) {
					return get.effect(target, { name: "sha" }, player, target) + 1;
				},
				player(player, target) {
					return player.maxHp - player.countCards("h");
				},
			},
		},
	},
	dcjuekai: {
		audio: 2,
		enable: "phaseUse",
		limited: true,
		skillAnimation: true,
		animationColor: "fire",
		manualConfirm: true,
		async content(event, trigger, player) {
			player.awakenSkill(event.name);
			if (typeof get.skillCount("dczhonge") == "number" && get.skillCount("dczhonge") >= 1) {
				delete player.getStat("skill")["dczhonge"];
				game.log(player, "重置了技能", "#g【忠锷】");
			}
			player.addTempSkill("dcjuekai_effect", "phaseChange");
			for (const target of game.players) {
				if (
					target.getHistory("gain", evt => {
						return evt.getParent("phaseUse") == event.getParent("phaseUse", true);
					}).length
				) {
					player.line(target, "green");
					target.addTempSkill("dcjuekai_fengyin", "phaseChange");
				}
			}
		},
		ai: {
			combo: "dczhonge",
			order: 1,
			result: {
				player(player) {
					if (!player.getStat("skill")?.["dczhonge"]) {
						return 0;
					}
					return 1;
				},
			},
		},
		subSkill: {
			effect: {
				trigger: {
					global: ["gainAfter", "loseAsyncAfter"],
				},
				charlotte: true,
				direct: true,
				async content(event, trigger, player) {
					for (const target of game.players) {
						if (!target.hasSkill("dcjuekai_fengyin") && trigger.getg && trigger.getg(target)?.length) {
							player.line(target, "green");
							target.addTempSkill("dcjuekai_fengyin", "phaseChange");
						}
					}
				},
			},
			fengyin: {
				charlotte: true,
				onremove: true,
				mark: true,
				marktext: "忾",
				intro: {
					content: "本阶段无法使用手牌",
				},
				mod: {
					cardEnabled2(card) {
						if (get.position(card) == "h") {
							return false;
						}
					},
				},
			},
		},
	},
	//修爵裴秀
	xjzhitu: {
		mod: {
			targetInRange(card, player, target) {
				if (player.getStorage("xjzhitu").includes(get.number(card))) {
					return true;
				}
			},
		},
		trigger: {
			target: "useCardToTarget",
			player: "useCard",
		},
		forced: true,
		locked: false,
		filter(event, player) {
			const number = get.number(event.card);
			if (typeof number !== "number") {
				return false;
			}
			const storage = player.getStorage("xjzhitu"),
				bool = !storage.includes(number);
			if (event.name == "useCard") {
				return bool || storage.filter(num => num > 0).length >= 13;
			}
			return bool;
		},
		async content(event, trigger, player) {
			const storage = player.getStorage(event.name),
				{ card } = trigger,
				number = get.number(card);
			if (trigger.name == "useCard" && storage.filter(num => num > 0).length >= 13) {
				trigger.directHit.addArray(game.players);
				game.log(card, "不能被响应");
			}
			if (!storage.includes(number)) {
				player.markAuto(event.name, [number]);
				player.storage[event.name].sort((a, b) => a - b);
				player.markSkill(event.name);
				await player.draw();
			}
		},
		onremove: true,
		intro: { content: "已记录点数：$" },
	},
	dcxiujue: {
		enable: "phaseUse",
		usable: 1,
		filter(event, player) {
			return game.hasPlayer(current => get.info("dcxiujue").filterTarget(null, player, current));
		},
		filterTarget(card, player, target) {
			return player.canCompare(target);
		},
		async content(event, trigger, player) {
			const { target } = event;
			const result = await player.chooseToCompare(target).forResult();
			const { winner } = result;
			if (winner) {
				const cards = [result.player, result.target].filterInD("d").filter(card => winner.hasUseTarget(card));
				while (cards.length) {
					const card = cards.shift();
					await game.delayx();
					const { bool } = await winner
						.chooseUseTarget(true, card, false)
						.set("filterTarget", function (card, player, target) {
							let evt = _status.event;
							if (_status.event.name == "chooseTarget") {
								evt = evt.getParent();
							}
							if (!evt.dcxiujue_target.includes(target)) {
								return false;
							}
							return lib.filter.targetEnabledx(card, player, target);
						})
						.set("dcxiujue_target", [player, target])
						.forResult();
					if (!bool) {
						break;
					}
				}
			} else {
				await game.asyncDraw([player, target]);
			}
		},
		ai: {
			order: 6.5,
			result: {
				target(player, target) {
					const hs = player.getCards("h").sort((a, b) => {
						return get.number(b) - get.number(a);
					});
					const ts = target.getCards("h").sort((a, b) => {
						return get.number(b) - get.number(a);
					});
					if (!hs.length || !ts.length) {
						return 0;
					}
					if (get.number(hs[0]) > get.number(ts[0]) || get.number(hs[0]) - ts.length >= 9 + Math.min(2, player.hp / 2)) {
						const att = get.sgnAttitude(player, target);
						return att > 0 ? 0.85 : att;
					}
					return 0;
				},
			},
		},
	},
};

export const translate = {
	xjzhitu: "制图",
	xjzhitu_info: "①当你使用牌或成为牌的目标，若你未记录此牌的点数，你记录之并摸一张牌。②你使用已记录点数的牌无距离限制。③若你已记录所有点数，你使用牌不能被响应。",
	dcxiujue: "修爵",
	dcxiujue_info: "出牌阶段限一次，你可以与一名其他角色拼点。赢的角色可以依次使用双方的拼点牌（拼点角色外角色不是此牌的合法目标）。若平局，你与其各摸一张牌。",
	wufu: "伍孚",
	dczhonge: "忠锷",
	dczhonge_info: "出牌阶段限一次，你可以将手牌调整至体力上限，与一名其他角色同时选择一项：1.你与其依次摸一张牌；2.你与其依次视为对对方使用一张【杀】。若其选择的项与你不同，你执行每项操作时额外执行一次。",
	dcjuekai: "绝忾",
	dcjuekai_info: `限定技，出牌阶段，你可以重置${get.poptip("dczhonge")}，然后直到出牌阶段结束，此阶段获得过牌的角色无法再使用手牌。`,
	"#dczhonge1": "殿陛群臣数万，岂无诛贼之人！",
	"#dczhonge2": "汉有忠，天不绝！",
	"#dcjuekai1": "吾当与贼同死此刀下！",
	"#dcjuekai2": "吾誓不与贼同立于皇天后土！",
	"#wufu:die": "人终死，杀贼而亡，可乎！",
};

export const characterTitle = {
	wufu: "忠虹贯日",
};

export const characterIntro = {
	wufu: "伍孚（？-约191年），字德瑜，汝南吴房（今河南遂平）人，东汉末年人物。少有大节，为郡门下书佐。后大将军何进辟为东曹属，再迁侍中、河南尹、越骑校尉。董卓作乱时，伍孚内怀佩刀见董卓，欲图行刺，不中，为董卓所杀，并被族诛。",
};

export const rank = "bp";

export const rarity = "epic";
