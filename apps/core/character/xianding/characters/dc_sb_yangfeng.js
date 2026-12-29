import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	dc_sb_yangfeng: {
		sex: "male",
		group: "qun",
		hp: 3,
		skills: ["dcsbzhubo", "dcsbxieshi", "dcsbqijue"],
	},
};

export const skill = {
	//谋杨奉
	dcsbxieshi: {
		audio: 2,
		trigger: { global: "phaseJieshuBegin" },
		getZhongyangCards(player) {
			let cards = game
				.getGlobalHistory("cardMove", evt => {
					return (evt.name === "lose" && evt.position === ui.discardPile) || evt.name === "cardsDiscard";
				})
				.flatMap(evt => evt.cards)
				.unique()
				.filter(card => {
					if (!["basic", "trick"].includes(get.type(card))) {
						return false;
					}
					const cardx = new lib.element.VCard({ name: card.name, nature: card.nature, isCard: true });
					return player.hasUseTarget(cardx);
				});
			if (!cards?.length) {
				cards = [];
			}
			return cards;
		},
		filter(event, player) {
			const storage = player.getStorage("dcsbxieshi_mark");
			if (typeof storage !== "number") {
				return false;
			}
			return event.player !== player && storage !== player.countCards("h") && lib.skill["dcsbxieshi"].getZhongyangCards(player).length;
		},
		async cost(event, trigger, player) {
			const cards = lib.skill["dcsbxieshi"].getZhongyangCards(player);
			const result = await player
				.chooseButton({
					createDialog: ["挟势：视为使用一张本回合进入过弃牌堆的牌", cards],
					ai: button => {
						const card = button.link;
						const player = get.player();
						const cardx = new lib.element.VCard({ name: card.name, nature: card.nature, isCard: true });
						return player.getUseValue(cardx);
					},
				})
				.forResult();
			if (result?.bool && result.links?.length) {
				event.result = {
					bool: true,
					cost_data: result.links[0],
				};
			}
		},
		async content(event, trigger, player) {
			const card = event.cost_data;
			if (!card) {
				return;
			}
			const cardx = new lib.element.VCard({ name: card.name, nature: card.nature, isCard: true });
			if (!player.hasUseTarget(cardx)) {
				return;
			}
			await player.chooseUseTarget(cardx, true);
		},
		group: "dcsbxieshi_record",
		subSkill: {
			record: {
				trigger: { global: "phaseBegin" },
				filter(event, player) {
					return event.player !== player;
				},
				forced: true,
				popup: false,
				charlotte: true,
				async content(event, trigger, player) {
					player.addTempSkill("dcsbxieshi_mark");
					player.storage["dcsbxieshi_mark"] = player.countCards("h");
				},
			},
			mark: {
				charlotte: true,
				onremove(player, skill) {
					delete player.storage[skill];
				},
			},
		},
	},
	dcsbzhubo: {
		audio: 2,
		usable: 1,
		trigger: { global: ["damageBegin1", "damageBegin3"] },
		filter(event, player, name) {
			const target = name === "damageBegin1" ? event.source : event.player;
			if (!target?.isIn() || target.isPhaseUsing()) {
				return false;
			}
			const { awaken1, awaken2 } = player.getStorage("dcsbzhubo", {});
			if (awaken2) {
				return target === player;
			}
			return name === (awaken1 ? "damageBegin3" : "damageBegin1");
		},
		logTarget(event, player, name) {
			return name === "damageBegin1" ? event.source : event.player;
		},
		check(event, player, name) {
			const { awaken1, awaken2 } = player.getStorage("dcsbzhubo", {});
			const target = name === "damageBegin1" ? event.source : event.player;
			if (get.attitude(player, target) > 0) {
				return true;
			}
			return name === "damageBegin3";
		},
		async content(event, trigger, player) {
			const triggername = event.triggername;
			const { awaken1, awaken2 } = player.getStorage(event.name, {});
			if (!awaken2) {
				await player.loseHp();
			}
			const target = event.targets[0];
			const result = await player
				.chooseControl({
					controls: ["伤害+1", "各摸两张牌"],
					prompt: "逐波：请选择一项",
					choiceList: [`令${get.translation(target)}${triggername === "damageBegin1" ? "造成" : "受到"}的伤害+1`, `与${get.translation(target)}各摸2张牌`],
					ai(event, player) {
						const { target, triggername } = get.event();
						if (get.attitude(player, target) > 0) {
							return 1;
						}
						if (triggername === "damageBegin1") {
							return 1;
						}
						return 0;
					},
				})
				.set("target", target)
				.set("triggername", triggername)
				.forResult();
			if (typeof result?.index === "number") {
				if (result.index === 0) {
					trigger.num++;
				} else {
					await game.asyncDraw([player, target], 2);
				}
			}
		},
	},
	dcsbqijue: {
		audio: 2,
		limited: true,
		skillAnimation: true,
		animationColor: "gray",
		trigger: { global: "dying" },
		check(event, player) {
			return get.attitude(player, event.player) > 0;
		},
		logTarget: "player",
		async content(event, trigger, player) {
			player.awakenSkill(event.name);
			const target = event.targets[0];
			await target.recover(2);
			await target.draw(2);
			if (!player.hasSkill("dcsbzhubo")) {
				return;
			}
			player.setStorage("dcsbzhubo", { [player === target ? "awaken2" : "awaken1"]: true }, true);
		},
	},
};

export const translate = {
	dc_sb_yangfeng: "新杀谋杨奉",
	dc_sb_yangfeng_prefix: "新杀谋",
	dcsbzhubo: "逐波",
	dcsbzhubo_info: "每回合限一次，有角色于其出牌阶段外造成伤害时，你可以失去1点体力并选择一项：1.你与其各摸两张牌；2.此伤害+1。",
	dcsbxieshi: "挟势",
	dcsbxieshi_info: "其他角色的回合开始时，记录你的手牌数；该回合的结束阶段，若你的手牌数与本回合开始时的记录值不同，你可以视为使用一张本回合进入弃牌堆的基本牌或普通锦囊牌。",
	dcsbqijue: "歧抉",
	dcsbqijue_info: `限定技，有角色进入濒死状态后，你可以令其回复2点体力并摸两张牌，然后将${get.poptip("dcsbzhubo")}中的“造成”替换为“受到”；若该角色是你，则将${get.poptip("dcsbzhubo")}的时机改为“你于出牌阶段外造成或受到伤害时”，且无需失去体力。`,
	"#dcsbzhubo1": "初为民，后为匪，再从军。",
	"#dcsbzhubo2": "民生多艰，唯刀口过活尔。",
	"#dcsbxieshi1": "圣驾在我军中，来人安敢造次！",
	"#dcsbxieshi2": "天子銮驾在此，尔等敢不奉诏？",
	"#dcsbqijue1": "当年为贼，今日为将，我知此心已定！",
	"#dcsbqijue2": "昔日之过，今日之忠，请天鉴之！",
	"#dc_sb_yangfeng:die": "匹夫不可为大汉忠臣乎？",
};

export const dynamicTranslate = {
	dcsbzhubo(player, skill) {
		let awaken1 = false,
			awaken2 = false;
		if (player.storage["dcsbzhubo"]) {
			({ awaken1, awaken2 } = player.storage["dcsbzhubo"]);
		}
		let str = "有角色于其出牌阶段外造成伤害时";
		if (awaken2) str = "你于出牌阶段外造成或受到伤害时";
		else if (awaken1) str = "有角色于其出牌阶段外受到伤害时";
		let str2 = awaken2 ? "" : "失去1点体力并";
		let str3 = awaken2 ? "自己" : "其";
		return `每回合限一次，${str}，你可以${str2}选择一项：1.你与${str3}各摸两张牌；2.此伤害+1。`;
	},
};

export const characterTitle = {
	dc_sb_yangfeng: "猰貐",
};
