import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	v_dongzhuo: {
		sex: "male",
		group: "qun",
		hp: 6,
		skills: ["dcguangyong", "dcjuchui"],
	},
};

export const skill = {
	//威董卓
	dcguangyong: {
		audio: 2,
		trigger: { player: "useCardToPlayered" },
		filter(event, player) {
			return event.isFirstTarget;
		},
		forced: true,
		logTarget: "targets",
		async content(event, trigger, player) {
			if (trigger.targets.includes(player)) {
				await player.draw();
				if (player.maxHp < 8) {
					await player.gainMaxHp();
				}
			}
			if (trigger.targets.some(target => target !== player)) {
				const targets = trigger.targets.filter(target => target !== player && target.hasGainableCards(player, "he"));
				if (!targets.length) {
					return;
				}
				const result =
					targets.length === 1
						? { bool: true, targets: targets }
						: await player
								.chooseTarget(
									true,
									(card, player, target) => {
										return get.event().targets?.includes(target);
									},
									"犷勇：请选择其中一名角色，获得其一张牌"
								)
								.set("ai", target => {
									const player = get.player();
									return get.effect(target, { name: "shunshou_copy2" }, player, player);
								})
								.set("targets", targets)
								.forResult();
				if (result?.bool && result.targets?.length) {
					const target = result.targets[0];
					player.line(target);
					await player.gainPlayerCard({ target, position: "he", forced: true });
					if (player.isDamaged() && player.maxHp > 1) {
						await player.loseMaxHp();
					}
				}
			}
		},
	},
	dcjuchui: {
		audio: 2,
		comboSkill: true,
		trigger: { player: "useCard" },
		filter(event, player) {
			if (!event.targets?.length || get.type2(event.card) !== "trick") {
				return false;
			}
			const evt = get.info("dcjianying").getLastUsed(player, event);
			return evt && get.type(evt.card) === "equip" && !evt.dcjuchui;
		},
		async cost(event, trigger, player) {
			event.result = await player
				.chooseTarget(get.prompt2(event.skill), (card, player, target) => {
					return get.event().getTrigger().targets.includes(target);
				})
				.set("ai", target => {
					const player = get.player();
					if (target.maxHp <= player.maxHp) {
						return Math.max(get.effect(target, { name: "losehp" }, player, player), get.recoverEffect(target, player, player));
					}
					return get.effect(player, { name: "draw" }, player, player) + 1145141919810 - Math.sign(get.attitude(player, target)) * target.countCards("h");
				})
				.forResult();
		},
		async content(event, trigger, player) {
			trigger.set(event.name, true);
			const [target] = event.targets;
			if (target.hasSex("male")) {
				player.chat("雄性人类！");
			}
			await game.delayx();
			if (target.maxHp <= player.maxHp) {
				const result = target.isDamaged()
					? await player
							.chooseControl("失去体力", "回复体力")
							.set("ai", () => {
								const {
									player,
									targets: [target],
								} = get.event().getParent();
								return get.effect(target, { name: "losehp" }, player, player) >= get.recoverEffect(target, player, player) ? 0 : 1;
							})
							.set("prompt", `${get.translation(event.name)}：令${get.translation(target)}失去或回复1点体力`)
							.forResult()
					: { index: 0 };
				if (result.index === 0) {
					player.chat("曼巴出去！");
				}
				await target[result.index === 0 ? "loseHp" : "recover"]();
			} else {
				const types = lib.inpile.map(name => get.type2(name)).unique();
				const choice =
					types.length > 1
						? (
								await player
									.chooseControl(types)
									.set("ai", () => {
										const {
											player,
											targets: [target],
										} = get.event().getParent();
										const controls = get.event().controls;
										const att = Math.sign(get.attitude(player, target));
										return controls.sort((a, b) => att * (target.countCards("h", card => get.type2(card) === a) - target.countCards("h", card => get.type2(card) === b)))[0];
									})
									.set("prompt", `${get.translation(event.name)}：选择获得类别的牌且${get.translation(target)}本回合不能使用此类别的牌`)
									.forResult()
							).control
						: types[0];
				const card = get.cardPile2(card => get.type2(card) === choice);
				card ? await player.gain(card, "gain2") : player.chat("什么罐头我说？！");
				target.addTempSkill("dcjuchui_ban");
				target.markAuto("dcjuchui_ban", [choice]);
			}
		},
		locked: false,
		mod: {
			aiOrder(player, card, num) {
				if (typeof card === "object") {
					const evt = get.info("dcjianying").getLastUsed(player);
					if ((!evt || get.type(evt.card) !== "equip") && get.type(card) === "equip") {
						return num + 10;
					}
					if (evt && get.type(evt.card) === "equip" && get.info(card).filterTarget) {
						return num + 10;
					}
				}
			},
		},
		init(player, skill) {
			player.addSkill(`${skill}_mark`);
		},
		onremove(player, skill) {
			player.removeSkill(`${skill}_mark`);
		},
		subSkill: {
			mark: {
				init(player, skill) {
					const evt = get.info("dcjianying").getLastUsed(player);
					if (evt && get.type(evt.card) === "equip" && !evt.dcjuchui) {
						player.addTip(skill, "据陲 可连击");
					}
				},
				onremove(player, skill) {
					player.removeTip(skill);
				},
				charlotte: true,
				trigger: {
					player: ["useCard1"],
				},
				forced: true,
				popup: false,
				firstDo: true,
				async content(event, trigger, player) {
					if (get.type(trigger.card) === "equip" && !trigger.dcjuchui) {
						player.addTip(event.name, "据陲 可连击");
					} else {
						player.removeTip(event.name);
					}
				},
			},
			ban: {
				charlotte: true,
				onremove: true,
				intro: { content: "不能使用$类别的牌" },
				mod: {
					cardEnabled(card, player) {
						if (player.getStorage("dcjuchui_ban").includes(get.type2(card))) {
							return false;
						}
					},
					cardSavable(card, player) {
						if (player.getStorage("dcjuchui_ban").includes(get.type2(card))) {
							return false;
						}
					},
				},
			},
		},
	},
};

export const translate = {
	v_dongzhuo: "威董卓",
	v_dongzhuo_prefix: "威",
	dcguangyong: "犷勇",
	dcguangyong_info: "锁定技，当你使用牌指定第一个目标后，若目标：包含你，你摸一张牌并增加1点体力上限（至多加至8）；包含其他角色，你获得其中一名目标角色一张牌，然后若你已受伤，你减少1点体力上限（至多减至1）。",
	dcjuchui: "据陲",
	dcjuchui_info: "连招技（装备牌+锦囊牌），你可以选择其中一个目标角色，若其体力上限不大于你，则你令其失去或回复1点体力；若其体力上限大于你，则你选择一个类别，从牌堆中获得一张此类别的牌，其本回合不能使用此类别的牌。",
	"#dcguangyong1": "孤烟直上，黄沙漫卷祁连天！",
	"#dcguangyong2": "掷酒湟水，我来宴无定河边骨。",
	"#dcjuchui1": "我不击金柝，胡月何敢升！",
	"#dcjuchui2": "这千里凉州，我董卓便是天！",
	"#v_dongzhuo:die": "半生戎马，不及门阀一语。",
};

export const characterTitle = {
	v_dongzhuo: "魔震西凉",
};

export const rank = "ap";

export const rarity = "legend";
