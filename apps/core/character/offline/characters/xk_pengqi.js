import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	xk_pengqi: {
		sex: "female",
		group: "qun",
		hp: 3,
		skills: ["xkjushou", "xkliaoluan", "xkhuaying", "xkjizhong"],
	},
};

export const skill = {
	//彭绮
	xkjushou: {
		trigger: {
			global: "phaseBefore",
			player: "enterGame",
		},
		forced: true,
		filter(event, player) {
			return event.name !== "phase" || game.phaseNumber === 0;
		},
		async content(event, trigger, player) {
			await lib.skill.xk_qiyijun.qiyi(player);
			if (game.hasPlayer(target => target.getSeatNum() !== 1 && !target.hasSkill("xk_qiyijun") && target !== player)) {
				const result = await player
					.chooseTarget("聚首：令至多两名其他角色选择是否成为起义军", [1, 2], true, (card, player, target) => target.getSeatNum() !== 1 && !target.hasSkill("xk_qiyijun") && target !== player)
					.set("ai", target => Math.random())
					.forResult();
				if (result.bool && result.targets) {
					for (const target of result.targets) {
						const result2 = await target.chooseBool(`是否响应${get.translation(player)}的号召，成为起义军？`).forResult();
						if (result2.bool) {
							await lib.skill.xk_qiyijun.qiyi(target);
						} else {
							player.line(target, "green");
							await player.gainPlayerCard(target, "h", true);
						}
					}
				}
			}
		},
	},
	xkliaoluan: {
		global: "xkliaoluan_global",
		subSkill: {
			global: {
				enable: "phaseUse",
				filter(event, player) {
					if (!game.hasPlayer(current => current.hasSkill("xkliaoluan"))) {
						return false;
					}
					if (!player.hasSkill("xk_qiyijun")) {
						return false;
					}
					if (player.hasSkill("xkliaoluan_used")) {
						return false;
					}
					return game.hasPlayer(current => !current.hasSkill("xk_qiyijun") && player.inRange(current));
				},
				filterTarget(card, player, target) {
					return !target.hasSkill("xk_qiyijun") && player.inRange(target);
				},
				async content(event, trigger, player) {
					player.addSkill("xkliaoluan_used");
					await player.turnOver();
					await event.target.damage();
				},
				ai: {
					order: 1,
					result: {
						target: -1,
						player(player, target) {
							if (player.isTurnedOver()) {
								return 1;
							}
							return -1;
						},
					},
				},
			},
			used: {
				charlotte: true,
			},
		},
	},
	xkhuaying: {
		trigger: {
			global: "dieAfter",
		},
		filter(event, player) {
			if (!event.player.hasSkill("xk_qiyijun")) {
				return false;
			}
			if (!event.source || event.source === event.player) {
				return false;
			}
			return game.hasPlayer(current => current.hasSkill("xk_qiyijun"));
		},
		async cost(event, trigger, player) {
			event.result = await player
				.chooseTarget(get.prompt2(event.skill), (card, player, target) => target.hasSkill("xk_qiyijun"))
				.set("ai", target => {
					const player = get.player();
					let eff = get.attitude(player, target);
					if (eff <= 0) {
						return 0;
					}
					if (target.isTurnedOver()) {
						eff *= 2;
					}
					if (target.isLinked()) {
						eff += 2;
					}
					if (target.hasSkill("xkliaoluan_used")) {
						eff += 2;
					}
					return eff;
				})
				.forResult();
		},
		async content(event, trigger, player) {
			const target = event.targets[0];
			if (target.isTurnedOver()) {
				await target.turnOver(false);
			}
			if (target.isLinked()) {
				await target.link(false);
			}
			if (target.hasSkill("xkliaoluan_used")) {
				target.removeSkill("xkliaoluan_used");
			}
		},
	},
	xkjizhong: {
		locked: true,
		global: "xkjizhong_global",
		subSkill: {
			global: {
				trigger: { player: "phaseDrawBegin2" },
				forced: true,
				filter(event, player) {
					if (!player.hasSkill("xk_qiyijun")) {
						return false;
					}
					if (!game.hasPlayer(current => current.hasSkill("xkjizhong"))) {
						return false;
					}
					return !event.numFixed;
				},
				async content(event, trigger, player) {
					trigger.num += game.countPlayer(current => current.hasSkill("xkjizhong"));
				},
				mod: {
					globalFrom(from, to, distance) {
						if (!from.hasSkill("xk_qiyijun")) {
							return;
						}
						const num = game.countPlayer(current => current.hasSkill("xkjizhong"));
						return distance - num;
					},
				},
			},
		},
	},
};

export const translate = {
	xk_pengqi: "彭绮",
	xkjushou: "聚首",
	xkjushou_info: "锁定技，①游戏开始时你获得“起义军”，然后你令至多两名不为1号位且没有“起义军”的其他角色依次选择一项：1.获得“起义军”；2.你获得其一张手牌。",
	xkliaoluan: "缭乱",
	xkliaoluan_info: "每名拥有“起义军”的角色限一次，其可以于出牌阶段翻面，然后视为对攻击范围内一名没有“起义军”的角色造成1点伤害。",
	xkhuaying: "花影",
	xkhuaying_info: `一名有“起义军”的角色因受到其以外的角色造成的伤害而死亡后，你可以令一名有“起义军”的角色重置武将牌且其视为未发动过${get.poptip("xkliaoluan")}。`,
	xkjizhong: "集众",
	xkjizhong_info: "锁定技，有“起义军”的角色摸牌阶段额外摸一张牌，其计算与其以外的角色距离-1。",
};

export const characterTitle = {
	xk_pengqi: "百花缭乱",
};

export const characterIntro = {
	xk_pengqi: "彭绮，是鄱阳郡宗贼大帅。吴黄武四年（225年）十二月，彭绮自称将军，攻破鄱阳诸县，其部众有数万人。东吴以周鲂为鄱阳太守，与胡综并力征讨彭绮。",
};

export const rank = "b";

export const rarity = "rare";
