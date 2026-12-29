import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	dc_sb_jianggan: {
		sex: "male",
		group: "wei",
		hp: 3,
		skills: ["dcsbmingfang", "dcsbjibian"],
	},
};

export const skill = {
	//谋蒋干
	dcsbmingfang: {
		audio: 2,
		trigger: {
			player: ["phaseBegin", "phaseUseBegin"],
		},
		filter(event, player) {
			return game.hasPlayer(current => {
				if (current === player) {
					return false;
				}
				if (event.name === "phase") {
					return current.countCards("h");
				}
				return player.canCompare(current);
			});
		},
		async cost(event, trigger, player) {
			if (trigger.name === "phase") {
				event.result = await player
					.chooseTarget(get.prompt(event.skill), "令一名其他角色展示一张手牌，此牌在其手牌中时其受到伤害+1", (card, player, target) => {
						return player !== target && target.countCards("h");
					})
					.set("ai", target => {
						const player = get.player();
						return get.damageEffect(target, player, player);
					})
					.forResult();
				return;
			}
			event.result = await player
				.chooseTarget(get.prompt(event.skill), "与一名其他角色拼点，若你赢则对其造成1点伤害且本回合结束阶段可再次拼点，若你没赢则你与其横置", (card, player, target) => {
					return player !== target && player.canCompare(target);
				})
				.set("ai", target => {
					const player = get.player();
					return get.damageEffect(target, player, player) / (target.countCards("h") + 1);
				})
				.forResult();
		},
		async content(event, trigger, player) {
			const {
				targets: [target],
			} = event;
			if (trigger.name === "phase") {
				if (!target.countCards("h")) {
					return;
				}
				const result = await target
					.chooseCard("展示一张手牌，此牌在你手牌中时你受到伤害+1", true, "h")
					.set("ai", card => {
						const player = get.player();
						const num = get.number(card);
						let eff = player.getUseValue(card);
						if (typeof num === "number") {
							eff *= num;
						}
						return eff;
					})
					.forResult();
				if (result?.bool && result.cards?.length) {
					await target.showCards(result.cards, `${get.translation(player)}发动了【明访】`);
					const skill = "dcsbmingfang_damage";
					target.addSkill(skill);
					target.addGaintag(result.cards, skill);
				}
				return;
			}
			const result = await player.chooseToCompare(target).forResult();
			if (result?.bool) {
				player.line(target);
				await target.damage(player);
				player
					.when("phaseJieshuBegin")
					.filter(evt => evt.getParent() === trigger.getParent())
					.step(async (event, trigger, player) => {
						if (game.hasPlayer(current => player.canCompare(current))) {
							const result2 = await player
								.chooseTarget("明访：是否与一名角色拼点？", (card, player, target) => {
									return player.canCompare(target);
								})
								.set("ai", target => {
									const player = get.player();
									return get.effect(target, { name: "guohe_copy", position: "h" }, player, player);
								})
								.forResult();
							if (result2?.bool && result2.targets?.length) {
								const {
									targets: [target],
								} = result2;
								player.line(target);
								const result3 = await player.chooseToCompare(target).forResult();
								if (result3?.bool) {
									await target.damage();
								} else {
									await player.draw();
									await player.link(true);
									await target.link(true);
								}
							}
						}
					});
			} else {
				await player.draw();
				await player.link(true);
				await target.link(true);
			}
		},
		subSkill: {
			damage: {
				charlotte: true,
				mark: true,
				marktext: "伤",
				intro: {
					name: "明访",
					content: (storage, player) => {
						const num = player.countCards("h", card => card.hasGaintag("dcsbmingfang_damage"));
						return `手牌中被展示的牌每张使其受到伤害+1（当前${num}张）`;
					},
				},
				onremove(player, skill) {
					player.removeGaintag(skill);
				},
				trigger: {
					player: "damageBegin3",
				},
				filter(event, player) {
					return player.countCards("h", card => card.hasGaintag("dcsbmingfang_damage")) > 0;
				},
				forced: true,
				locked: false,
				async content(event, trigger, player) {
					trigger.num += player.countCards("h", card => card.hasGaintag(event.name));
				},
			},
		},
	},
	dcsbjibian: {
		audio: 2,
		trigger: {
			global: "chooseToCompareBegin",
		},
		filter(event, player) {
			if (player === event.player) {
				return true;
			}
			if (event.targets) {
				return event.targets.includes(player);
			}
			return player === event.target;
		},
		async cost(event, trigger, player) {
			const list = Array.from(Array(3)).map((v, i) => `${get.cnNumber(i + 1)}张`);
			const result = await player
				.chooseControl([...list, "cancel2"])
				.set("prompt", get.prompt2(event.skill))
				.set("ai", () => 2)
				.forResult();
			if (result.control !== "cancel2") {
				event.result = {
					bool: true,
					cost_data: result.index + 1,
				};
			}
		},
		async content(event, trigger, player) {
			const num = event.cost_data;
			await player.draw(num);
			player
				.when({
					global: "compare",
				})
				.filter(evt => evt === trigger && (evt.player === player || evt.target === player))
				.step(async (event, trigger, player) => {
					if (trigger.player === player) {
						game.log(player, "的拼点牌点数-", num);
						trigger.num1 = Math.max(1, trigger.num1 - num);
					}
					if (trigger.target === player) {
						game.log(player, "的拼点牌点数-", num);
						trigger.num2 = Math.max(1, trigger.num2 - num);
					}
				});
		},
	},
};

export const translate = {
	dc_sb_jianggan: "新杀谋蒋干",
	dc_sb_jianggan_prefix: "新杀谋",
	dcsbmingfang: "明访",
	dcsbmingfang_info: "①回合开始时，你可令一名其他角色展示一张手牌，以此法展示的牌在其手牌中时，其受到伤害+1。②出牌阶段开始时，你可与一名其他角色拼点：若你赢，你对其造成1点伤害且本回合结束阶段可再次拼点；否则你摸一张牌并与其横置。",
	dcsbjibian: "急辩",
	dcsbjibian_info: "你拼点时，可以摸至多三张牌，你本次拼点的牌点数-X（X为你以此法摸牌数）。",
	"#dcsbmingfang1": "丞相勿忧，待我说得周瑜来降。",
	"#dcsbmingfang2": "公瑾，有朋来谒，何不远迎？",
	"#dcsbjibian1": "且以某三寸之舌，搅动万顷之水！",
	"#dcsbjibian2": "言出我口，入君耳，上不至天，下不至地。",
	"#dc_sb_jianggan:die": "丞相！是周瑜诈了我呀！",
};

export const characterTitle = {
	dc_sb_jianggan: "反笺沉江",
};

export const rank = "am";

export const rarity = "epic";
