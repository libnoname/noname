import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	clan_xuncan: {
		sex: "male",
		group: "wei",
		hp: 3,
		skills: ["clanyunshen", "clanshangshen", "clanfenchai", "clandaojie"],
		clans: ["颍川荀氏"],
	},
};

export const skill = {
	//族荀粲
	clanyunshen: {
		audio: 2,
		enable: "phaseUse",
		usable: 1,
		filterTarget(card, player, target) {
			return player != target && target.isDamaged();
		},
		async content(event, trigger, player) {
			const { target } = event;

			await target.recover();

			const name = get.translation(target);
			const card = new lib.element.VCard({ name: "sha", nature: "ice", isCard: true });
			const result = await player
				.chooseControl()
				.set("choiceList", [`${name}视为对你使用一张冰【杀】`, `你视为对${name}使用一张冰【杀】`])
				.set("prompt", "熨身：请选择一项")
				.set("ai", () => _status.event.choice)
				.set(
					"choice",
					(() => {
						const eff = get.effect(player, card, target, player);
						const eff2 = get.effect(target, card, player, player);
						return eff > eff2 ? "选项一" : "选项二";
					})()
				)
				.forResult();

			const players = result.control == "选项二" ? [player, target] : [target, player];
			if (players[0].canUse(card, players[1], false)) {
				await players[0].useCard(card, players[1], false, "noai");
			}
		},
		ai: {
			order: 10,
			expose: 0.2,
			result: {
				player(player, target) {
					const card = new lib.element.VCard({ name: "sha", nature: "ice", isCard: true });
					let list = [];
					if (player.canUse(card, target, false)) {
						list.push(get.effect(target, card, player, player));
					}
					if (target.canUse(card, player, false)) {
						list.push(get.effect(player, card, target, player));
					}
					if (!list.length) {
						list.push(0);
					}
					return get.recoverEffect(target, player, player) + Math.max(...list);
				},
			},
		},
	},
	clanshangshen: {
		audio: 2,
		trigger: { global: "damageEnd" },
		filter(event, player) {
			if (!event.hasNature() || !event.player.isIn()) {
				return false;
			}
			return (
				game.countPlayer2(current => {
					return current.hasHistory("damage", evt => {
						return evt.hasNature() && evt != event;
					});
				}) == 0
			);
		},
		logTarget: "player",
		check(event, player) {
			if (get.attitude(player, event.player) <= 2) {
				return false;
			}
			if (event.player.countCards("h") >= 4) {
				return false;
			}
			return true;
		},
		async content(event, trigger, player) {
			await player.executeDelayCardEffect("shandian");
			await trigger.player.drawTo(4);
		},
		ai: { expose: 0.25 },
	},
	clanfenchai: {
		audio: 2,
		init(player) {
			if (player.getStorage("clanfenchai").length > 0) {
				return;
			}
			var history = player.getHistory("useSkill", evt => {
				if (evt.type != "player") {
					return false;
				}
				var skill = get.sourceSkillFor(evt),
					targets = evt.targets;
				var info = get.info(skill);
				if (!info || info.charlotte) {
					return false;
				}
				if (targets && targets.length) {
					if (targets.filter(i => player.differentSexFrom(i)).length > 0) {
						return true;
					}
				}
				return false;
			});
			if (history.length) {
				var evt = history[0],
					targets = evt.targets;
				player.markAuto(
					"clanfenchai",
					targets.filter(i => player.differentSexFrom(i))
				);
			}
		},
		trigger: {
			player: ["logSkillBegin", "useSkill"],
		},
		forced: true,
		silent: true,
		onremove: true,
		marktext: "钗",
		intro: {
			content: (storage, player) => "对象：" + get.translation(storage),
		},
		group: "clanfenchai_audio",
		filter(event, player) {
			if (event.type != "player") {
				return false;
			}
			var targets = event.targets;
			if (!targets || !targets.length) {
				return false;
			}
			var info = get.info(get.sourceSkillFor(event));
			if (!info || info.charlotte) {
				return false;
			}
			if (player.getStorage("clanfenchai").length != 0) {
				return false;
			}
			return targets.filter(i => player.differentSexFrom(i)).length > 0;
		},
		async content(event, trigger, player) {
			player.markAuto(
				"clanfenchai",
				trigger.targets.filter(i => player.differentSexFrom(i))
			);
		},
		subSkill: {
			audio: {
				audio: "clanfenchai",
				forced: true,
				trigger: { player: "judge" },
				filter(event, player) {
					return player.getStorage("clanfenchai").length;
				},
				async content(event, trigger, player) {},
			},
		},
		mod: {
			suit(card, suit) {
				var player = get.owner(card) || _status.event.player;
				if (!player || !player.judging || player.judging[0] != card) {
					return;
				}
				var storage = player.getStorage("clanfenchai");
				if (!storage.length) {
					return;
				}
				return storage.filter(i => i.isIn()).length > 0 ? "heart" : "spade";
			},
		},
	},
};

export const translate = {
	clan_xuncan_prefix: "族",
	clan_xuncan: "族荀粲",
	clanyunshen: "熨身",
	clanyunshen_info: "出牌阶段限一次。你可以令一名其他角色回复1点体力，然后选择一项：1.你视为对其使用一张冰【杀】；2.其视为对你使用一张冰【杀】。",
	clanshangshen: "伤神",
	clanshangshen_info: "当一名角色受到属性伤害后，若本回合此前没有角色或已死亡的角色受到过属性伤害，你可以执行目标角色为你的【闪电】效果，然后其将手牌摸至四张。",
	clanfenchai: "分钗",
	clanfenchai_info: "锁定技，若你首次发动技能指定的异性目标角色中：存在存活角色，你的判定牌视为♥；不存在存活角色，你的判定牌视为♠。",
	"#clanyunshen1": "此心恋卿，尽融三九之冰。",
	"#clanyunshen2": "寒梅傲雪，馥郁三尺之香。",
	"#clanshangshen1": "识字数万，此痛无字可言。",
	"#clanshangshen2": "吾妻已逝，吾心悲怆。",
	"#clanfenchai1": "钗同我心，奈何分之？",
	"#clanfenchai2": "夫妻分钗，天涯陌路。",
	"#clan_xuncan:die": "此钗，今日可合乎？",
	"#clandaojie_clan_xuncan1": "君子持节，何移情乎？",
	"#clandaojie_clan_xuncan2": "我心慕鸳，从一而终。",
};

export const characterTitle = {
	clan_xuncan: "分钗断带",
};

export const rank = "c";

export const rarity = "rare";
