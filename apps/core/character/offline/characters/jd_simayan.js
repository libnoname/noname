import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	jd_simayan: {
		sex: "male",
		group: "jin",
		hp: 3,
		skills: ["jdjuqi", "jdfengtu", "jdtaishi"],
		isZhugong: true,
		names: "司马|炎",
	},
};

export const skill = {
	//九鼎-司马炎
	jdfengtu: {
		mode: ["identity", "guozhan", "doudizhu", "versus"],
		available(mode) {
			if (mode === "versus" && _status.mode === "three") {
				return false;
			}
		},
		trigger: { global: "dieAfter" },
		filter(event, player) {
			//if (game.players.includes(event.player)) return false;
			return game.hasPlayer(target => !game.getAllGlobalHistory("everything", evt => evt.name === "loseMaxHp" && evt.getParent().name === "jdfengtu" && evt.player === target).length);
		},
		async cost(event, trigger, player) {
			event.result = await player
				.chooseTarget(get.prompt2(event.skill), (card, player, target) => get.event().targets.includes(target))
				.set("ai", target => {
					const player = get.event().player;
					const att = get.attitude(player, target);
					if (target.maxHp <= 1) {
						return 114514119810 * get.sgn(-att);
					}
					if (player.identity === "nei" && target !== player) {
						return 0;
					}
					return (target.maxHp - 1) * att;
				})
				.set(
					"targets",
					game.filterPlayer(target => !game.getAllGlobalHistory("everything", evt => evt.name === "loseMaxHp" && evt.getParent().name === "jdfengtu" && evt.player === target).length)
				)
				.forResult();
		},
		async content(event, trigger, player) {
			if (!lib.onround.includes(lib.skill.jdfengtu.onRound)) {
				lib.onround.push(lib.skill.jdfengtu.onRound);
			}
			const target = event.targets[0];
			await target.loseMaxHp();
			target.addSkill("jdfengtu_phase");
			target.markAuto("jdfengtu_phase", [trigger.player]);
		},
		onRound(event) {
			return event.getParent().skill !== "jdfengtu_phase" && (event.relatedEvent || event.getParent(2)).name !== "jdfengtu_phase";
		},
		check(source, player) {
			const players = game.players
				.slice()
				.concat(game.dead)
				.sort((a, b) => parseInt(a.dataset.position) - parseInt(b.dataset.position));
			const num = players.indexOf(source);
			const num2 = players.indexOf(player);
			return num2 - num === 1 || (num === players.length - 1 && num2 === 0);
		},
		subSkill: {
			phase: {
				charlotte: true,
				trigger: { global: "phaseOver" },
				filter(event, player) {
					return player.getStorage("jdfengtu_phase").some(target => !game.players.includes(target) && lib.skill.jdfengtu.check(event.player, target));
				},
				forced: true,
				popup: false,
				async content(event, trigger, player) {
					const next = player.insertPhase();
					delete next.skill;
				},
				intro: { content: "获得$的额定回合" },
			},
		},
	},
	jdjuqi: {
		trigger: { global: "phaseZhunbeiBegin" },
		filter(event, player) {
			const storage = player.storage.jdjuqi;
			return event.player === player || event.player.countCards("h", card => _status.connectMode || (get.color(card, event.player) === storage ? "red" : "black"));
		},
		async cost(event, trigger, player) {
			const target = trigger.player;
			if (target === player) {
				event.result = { bool: true };
			} else {
				const color = player.storage.jdjuqi ? "red" : "black";
				event.result = await target
					.chooseCard((card, player) => get.color(card, player) === _status.event.color, `举棋：你可以交给${get.translation(player)}一张${get.translation(color)}手牌`)
					.set("ai", card => {
						const player = get.player();
						const target = get.event().target;
						if (get.attitude(player, target) <= 0) {
							return 0;
						}
						return 6 - get.value(card);
					})
					.set("color", color)
					.set("target", player)
					.forResult();
			}
		},
		async content(event, trigger, player) {
			const target = trigger.player;
			player.changeZhuanhuanji(event.name);
			if (target === player) {
				if (player.storage[event.name]) {
					await player.draw(3);
				} else {
					player.addTempSkill(`${event.name}_effect`);
				}
			} else {
				await target.showCards(event.cards);
				await target.give(event.cards, player, true);
			}
		},
		mark: true,
		zhuanhuanji: true,
		marktext: "☯",
		intro: {
			content(storage) {
				if (storage) {
					return "<li>准备阶段，你令你本回合使用牌无次数限制且造成的伤害+1<br><li>其他角色的准备阶段，其可以展示并交给你一张红色手牌";
				}
				return "<li>准备阶段，你摸三张牌<br><li>其他角色的准备阶段，其可以展示并交给你一张黑色手牌";
			},
		},
		subSkill: {
			effect: {
				charlotte: true,
				mod: { cardUsable: () => Infinity },
				forced: true,
				popup: false,
				trigger: { source: "damageBegin1" },
				filter(event, player) {
					return event.card && event.getParent().type === "card";
				},
				async content(event, trigger, player) {
					trigger.num++;
				},
				mark: true,
				intro: { content: "本回合使用牌无次数限制且造成的伤害+1" },
			},
		},
	},
	jdtaishi: {
		zhuSkill: true,
		trigger: { global: "phaseBeginStart" },
		filter(event, player) {
			return game.hasPlayer(current => current.isUnseen(2));
		},
		logTarget() {
			return game.filterPlayer(current => current.isUnseen(2)).sortBySeat();
		},
		limited: true,
		skillAnimation: true,
		animationColor: "orange",
		async content(event, trigger, player) {
			player.awakenSkill(event.name);
			for (const target of game.filterPlayer(current => current.isUnseen(2)).sortBySeat()) {
				await target.showCharacter(2);
			}
		},
	},
};

export const translate = {
	jd_simayan: "司马炎",
	jdfengtu: "封土",
	jdfengtu_info: "一名其他角色死亡后，你可以选择一名未因此法失去过体力上限的角色，令其减1点体力上限，然后其获得死亡角色座次数的额定回合。",
	jdjuqi: "举棋",
	jdjuqi_info: "转换技，阳：准备阶段，你摸三张牌；其他角色的准备阶段，其可以展示并交给你一张黑色手牌。阴：准备阶段，你令你本回合使用牌无次数限制且造成的伤害+1；其他角色的准备阶段，其可以展示并交给你一张红色手牌。",
	jdtaishi: "泰始",
	jdtaishi_info: "主公技，限定技。一名角色的回合开始前，你可以令场上所有隐匿角色依次登场。",
	jdtaishi_info_guozhan: "主公技，限定技。一名角色的回合开始前，你可以令场上所有存在未明置武将牌的角色依次明置所有武将牌。",
};

export const dynamicTranslate = {
	jdjuqi(player) {
		const bool = player.storage.jdjuqi;
		let yang = "你摸三张牌；其他角色的准备阶段，其可以展示并交给你一张黑色手牌",
			yin = "你令你本回合使用牌无次数限制且造成的伤害+1；其他角色的准备阶段，其可以展示并交给你一张红色手牌";
		if (bool) {
			yin = `<span class='bluetext'>${yin}</span>`;
		} else {
			yang = `<span class='firetext'>${yang}</span>`;
		}
		let start = "转换技，准备阶段，",
			end = "。";
		return `${start}阳：${yang}。阴：${yin}${end}`;
	},
};

export const characterTitle = {
	jd_simayan: "晋武帝",
};

export const rank = "am";

export const rarity = "legend";
