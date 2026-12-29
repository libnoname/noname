import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	fengfang: {
		sex: "male",
		group: "qun",
		hp: 3,
		skills: ["dcditing", "dcbihuo"],
	},
};

export const skill = {
	//冯方
	dcditing: {
		audio: 2,
		trigger: { global: "phaseUseBegin" },
		logTarget: "player",
		filter(event, player) {
			return player.hp > 0 && event.player.hasCards("h") && event.player.inRange(player);
		},
		prompt2: (event, player) => `观看其${get.cnNumber(Math.min(player.hp, event.player.countCards("h")))}张手牌并选择其中一张`,
		check(event, player) {
			const target = event.player;
			if (get.attitude(player, target) > 0) {
				return true;
			}
			if (Math.min(player.hp, target.countCards("h")) > 2) {
				return true;
			}
			return false;
		},
		async content(event, trigger, player) {
			const target = trigger.player;
			const cards = target.getCards("h");
			const num = Math.min(cards.length, player.hp);
			const shownCards = cards.randomGets(num);
			const result = await player
				.chooseButton({
					createDialog: [`${get.translation(target)}的手牌（${num}/${cards.length}）`, shownCards],
					forced: true,
					ai: button => {
						const player = _status.event.player;
						const target = _status.event.getTrigger().player;
						const card = button.link;
						const attitude = get.attitude(player, target);
						let value = target.getUseValue(card, null, true);
						if (value <= 0) {
							return (-get.value(card, target) / 2) * get.sgn(attitude - 0.05);
						}
						if (target.canUse(card, player) && get.effect(player, card, target, target) > 0) {
							const effect = get.effect(player, card, target, player);
							if (effect < 0) {
								value -= effect;
							}
						}
						return value;
					},
				})
				.forResult();
			if (!result.bool) {
				return;
			}
			player.addTempSkill("dcditing_effect", "phaseUseAfter");
			player.storage.dcditing_effect = [trigger.player, result.links[0]];
		},
		subSkill: {
			effect: {
				audio: "dcditing",
				charlotte: true,
				trigger: { target: "useCardToTargeted" },
				forced: true,
				filter(event, player) {
					const list = player.storage.dcditing_effect;
					return list && event.player === list[0] && event.cards.includes(list[1]);
				},
				async content(event, trigger, player) {
					trigger.excluded.add(player);
					await game.delayx();
				},
				group: ["dcditing_draw", "dcditing_gain"],
			},
			draw: {
				audio: "dcditing",
				charlotte: true,
				trigger: { global: "useCardAfter" },
				forced: true,
				filter(event, player) {
					const list = player.storage.dcditing_effect;
					return list && event.player === list[0] && event.cards.includes(list[1]) && !event.targets.includes(player);
				},
				async content(event, trigger, player) {
					await player.draw(2);
				},
			},
			gain: {
				audio: "dcditing",
				charlotte: true,
				trigger: { global: "phaseUseEnd" },
				forced: true,
				filter(event, player) {
					const list = player.storage.dcditing_effect;
					return list && event.player === list[0] && event.player.getCards("h").includes(list[1]);
				},
				async content(event, trigger, player) {
					const list = player.storage.dcditing_effect;
					await player.gain({
						cards: [list[1]],
						source: list[0],
						animate: "giveAuto",
						bySelf: true,
					});
				},
			},
		},
	},
	dcbihuo: {
		audio: 2,
		trigger: {
			player: "damageEnd",
			source: "damageSource",
		},
		filter(event, player) {
			return event.source && event.player != event.source;
		},
		async cost(event, trigger, player) {
			const num = event.triggername == "damageEnd" ? 1 : -1;
			event.result = await player
				.chooseTarget(get.prompt(event.skill), "令一名角色下回合的额定摸牌数" + (num > 0 ? "+1" : "-1"))
				.set("ai", target => {
					const { player, numx: num } = get.event();
					const att = get.attitude(player, target);
					if (num > 0) {
						if (att <= 0) {
							return 0;
						}
						if (target.hasJudge("lebu")) {
							return att / 10;
						}
						return (att / Math.sqrt(Math.min(5, 1 + target.countCards("h")))) * Math.sqrt(1 + target.hp);
					}
					if (num < 0) {
						if (att >= 0) {
							return 0;
						}
						if (target.getStorage("dcbihuo_effect", 0) < -2) {
							return -att / 10;
						}
						return (-att / Math.sqrt(Math.min(5, 1 + target.countCards("h")))) * Math.sqrt(1 + target.hp);
					}
				})
				.set("numx", num)
				.forResult();
		},
		async content(event, trigger, player) {
			const num = event.triggername == "damageEnd" ? 1 : -1;
			const target = event.targets[0];
			const effect = event.name + "_effect";
			let storage = target.getStorage(effect, 0);
			storage += num;
			target.setStorage(effect, storage, true);
			target.addSkill(effect);
			target.markSkill(effect);
			await game.delayx();
		},
		subSkill: {
			effect: {
				charlotte: true,
				onremove: true,
				mark: true,
				intro: {
					content(num = 0) {
						return "下回合额定摸牌数" + (num >= 0 ? "+" : "") + num;
					},
				},
				trigger: {
					player: "phaseBegin",
				},
				filter(event, player) {
					return player.hasStorage("dcbihuo_effect");
				},
				silent: true,
				async content(event, trigger, player) {
					const storage = player.getStorage(event.name, 0);
					player.removeSkill(event.name);
					player.setStorage("dcbihuo_sha", storage, true);
					player.addTempSkill("dcbihuo_sha");
				},
			},
			sha: {
				charlotte: true,
				onremove: true,
				mark: true,
				intro: {
					content(num = 0) {
						return "本回合额定摸牌数" + (num >= 0 ? "+" : "") + num;
					},
				},
				trigger: {
					player: "phaseDrawBegin2",
				},
				filter(event, player) {
					return player.hasStorage("dcbihuo_sha") && !event.numFixed;
				},
				silent: true,
				async content(event, trigger, player) {
					const num = player.getStorage(event.name, 0);
					trigger.num += num;
					game.log(player, "的额定摸牌数", "#g" + (num >= 0 ? "+" : "") + num);
				},
			},
		},
	},
};

export const translate = {
	fengfang: "冯方",
	dcditing: "谛听",
	dcditing_info: "其他角色的出牌阶段开始时，若你在该角色的攻击范围内，则你可以观看其的X张手牌（X为你的体力值）并选择其中一张，且获得如下效果：①当其使用对应实体牌包含此牌的牌指定你为目标后，你令此牌对你无效。②当其使用对应实体牌包含此牌的牌结算结束后，若你不是此牌的目标，则你摸两张牌。③其出牌阶段结束时，若此牌位于其的手牌区，则你获得此牌。",
	dcbihuo: "避祸",
	dcbihuo_info: "①当你受到其他角色造成的伤害后，你可令一名角色下回合摸牌阶段的额定摸牌数+1。②当你对其他角色造成伤害后，你可令一名角色下回合摸牌阶段的额定摸牌数-1。",
	"#dcditing1": "奉命查验，还请配合。",
	"#dcditing2": "且容我查验一二。",
	"#dcbihuo1": "董卓乱政，京师不可久留。",
	"#dcbihuo2": "权臣当朝，不如早日脱身。",
	"#fengfang:die": "掌控校事，为人所忌……",
};

export const characterTitle = {
	fengfang: "监彻京师",
};

export const characterIntro = {
	fengfang: "冯方，其字不详，司隶人。初掌校事，监察京师及周边地区，刺探文武百官秘事。十常侍之乱后，董卓进京，掌控朝政。冯方认为他胸怀不臣之心，于是弃官携女儿冯妤至江南避祸。其后董卓果然乱政，京师之地生灵涂炭，更将洛阳付之一炬。冯方因其先见之明得以保全家人。<br>冯妤长大成人后，有倾国之貌。一日袁术登城观景，得见冯妤，心中非常喜欢，于是将其纳为夫人。冯方心忧自家女儿不谙世事，于是将可以让人更显妩媚的家传宝梳交给她，希望能借此使其获得袁术的宠爱。其后果然传来袁术偏爱冯夫人的消息，冯方因此宽心，接受了袁术的征辟，为其效力。然而好景不长，没过多久，冯妤自缢身亡的消息传出，冯方悲愤不已，弃官而走，自此销声匿迹。",
};

export const rank = "bp";

export const rarity = "rare";
