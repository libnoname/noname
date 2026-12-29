import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	sb_menghuo: {
		sex: "male",
		group: "shu",
		hp: 4,
		skills: ["sbhuoshou", "sbzaiqi"],
		doubleGroup: ["shu", "qun"],
	},
};

export const skill = {
	//萌货
	sbhuoshou: {
		audio: 2,
		trigger: {
			player: "phaseUseBegin",
		},
		filter(event, player) {
			return true;
		},
		forced: true,
		onremove: true,
		group: ["sbhuoshou_cancel", "sbhuoshou_source", "sbhuoshou_nanmaned"],
		async content(event, trigger, player) {
			const card = get.discardPile(card => card.name === "nanman", "random");
			if (card) {
				await player.gain({ cards: [card], animate: "gain2" });
			} else {
				game.log("但是弃牌堆里并没有", "#y南蛮入侵", "！");
				player.addMark("sbhuoshou", 1, false);
				if (player.countMark("sbhuoshou") >= 5 && Math.random() < 0.25) {
					player.chat("我南蛮呢");
				}
			}
		},
		subSkill: {
			cancel: {
				audio: "sbhuoshou",
				trigger: { target: "useCardToBefore" },
				forced: true,
				priority: 15,
				filter(event, player) {
					return event.card.name === "nanman";
				},
				async content(event, trigger, player) {
					trigger.cancel();
				},
			},
			source: {
				audio: "sbhuoshou",
				trigger: { global: "useCardToPlayered" },
				forced: true,
				filter(event, player) {
					return event.isFirstTarget && event.card && event.card.name === "nanman" && event.player !== player;
				},
				async content(event, trigger, player) {
					trigger.getParent().customArgs.default.customSource = player;
				},
				ai: {
					halfneg: true,
				},
			},
			nanmaned: {
				trigger: {
					player: "useCard1",
				},
				filter(event, player) {
					return event.card.name === "nanman";
				},
				forced: true,
				popup: false,
				charlotte: true,
				async content(event, trigger, player) {
					player.addTempSkill("sbhuoshou_ban", "phaseUseAfter");
				},
			},
			ban: {
				charlotte: true,
				intro: {
					content: "此阶段不能再使用【南蛮入侵】",
				},
			},
		},
		mod: {
			cardEnabled(card, player) {
				if (player.hasSkill("sbhuoshou_ban") && card.name === "nanman") {
					return false;
				}
			},
		},
		ai: {
			threaten: 1.9,
		},
	},
	sbzaiqi: {
		audio: 2,
		trigger: {
			player: "phaseDiscardEnd",
		},
		chargeSkill: 7,
		filter(event, player) {
			return player.countCharge() > 0;
		},
		group: "sbzaiqi_backflow",
		async cost(event, trigger, player) {
			event.result = await player
				.chooseTarget({
					prompt: get.prompt("sbzaiqi"),
					prompt2: "选择任意名角色并消耗等量蓄力值，令这些角色选择一项：1.令你摸一张牌；2.弃置一张牌，然后你回复1点体力",
					selectTarget: [1, player.countMark("charge")],
					ai: target => {
						const player = _status.event.player;
						const att = get.attitude(player, target);
						return 3 - get.sgn(att) + Math.abs(att / 1000);
					},
				})
				.forResult();
		},
		async content(event, trigger, player) {
			const targets = event.targets.sortBySeat();
			player.removeCharge(targets.length);
			for (const target of targets) {
				let discarded = false;
				if (target.hasCards("he")) {
					const result = await target
						.chooseToDiscard({
							prompt: `${get.translation(player)}对你发动了【再起】`,
							prompt2: "是否弃置一张牌令其回复1点体力？或者点击“取消”，令该角色摸一张牌。",
							position: "he",
							ai: card => {
								const eff = _status.event.eff;
								const att = _status.event.att;
								if ((eff > 0 && att > 0) || (eff <= 0 && att < 0)) {
									return 5.5 - get.value(card);
								}
								return 0;
							},
						})
						.set("eff", get.recoverEffect(player, player, target))
						.set("att", get.attitude(target, player))
						.forResult();
					discarded = result.bool;
				}
				target.line(player);
				if (discarded) {
					await player.recover({ source: target });
				} else {
					await player.draw();
				}
				await game.delayex();
			}
		},
		subSkill: {
			backflow: {
				audio: "sbzaiqi",
				trigger: {
					source: "damageSource",
				},
				usable: 1,
				filter(event, player) {
					if (!player.countCharge(true)) {
						return false;
					}
					if (event.name === "damage") {
						return true;
					}
					return event.name !== "phase" || game.phaseNumber === 0;
				},
				forced: true,
				locked: false,
				async content(event, trigger, player) {
					player.addCharge(trigger.name === "damage" ? 1 : 3);
				},
			},
		},
	},
};

export const translate = {
	sb_menghuo_prefix: "谋",
	sb_menghuo: "谋孟获",
	sbhuoshou: "祸首",
	sbhuoshou_info: "锁定技。①【南蛮入侵】对你无效。②当其他角色使用【南蛮入侵】指定第一个目标后，你代替其成为此牌的伤害来源。③出牌阶段开始时，你随机获得弃牌堆中的一张【南蛮入侵】。④出牌阶段，若你于此阶段使用过【南蛮入侵】，你不能使用【南蛮入侵】。",
	sbzaiqi: "再起",
	sbzaiqi_info: "蓄力技（0/7）。①弃牌阶段结束时，你可以消耗任意点蓄力值并选择等量名角色，然后令这些角色选择一项：1.令你摸一张牌；2.弃置一张牌，然后你回复1点体力。②每回合限一次。当你造成伤害后，你获得1点蓄力值。",
	"#sbhuoshou1": "我才是南中之主！",
	"#sbhuoshou2": "整个南中都要听我的！",
	"#sbzaiqi1": "且败且战，愈战愈勇！",
	"#sbzaiqi2": "若有来日，必将汝等拿下！",
	"#sb_menghuo:die": "吾等谨遵丞相教诲，永不复叛……",
};

export const characterTitle = {
	sb_menghuo: "南蛮王",
};

export const rank = "c";

export const rarity = "junk";
