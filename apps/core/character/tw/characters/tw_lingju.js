import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	tw_lingju: {
		sex: "female",
		group: "qun",
		hp: 3,
		skills: ["twjieyuan", "twfenxin", "twfucheng"],
		names: "吕|null",
		dieAudios: ["lingju"],
	},
};

export const skill = {
	//灵雎
	twjieyuan: {
		audio: ["jieyuan_more.mp3", "jieyuan_less.mp3"],
		logAudio: (event, player, name) => (name == "damageBegin2" ? "jieyuan_more.mp3" : "jieyuan_less.mp3"),
		trigger: {
			source: "damageBegin2",
			player: "damageBegin4",
		},
		filter(event, player, name) {
			const target = name == "damageBegin4" ? event.source : event.player;
			if (target == player || !target?.isIn() || target.hp < player.hp) return false;
			const position = player.storage.twfenxin_achieve ? "he" : "h";
			if (event.isOnline() || player.storage.twfenxin_achieve) return player.hasCards(position);
			if (name == "damageBegin2")
				return player.hasCards(position, card => {
					return get.color(card) == "black" && lib.filter.canBeDiscarded(card, player, player);
				});
			return player.hasCards(position, card => {
				return get.color(card) == "red" && lib.filter.canBeDiscarded(card, player, player);
			});
		},
		async cost(event, trigger, player) {
			const target = event.triggername == "damageBegin4" ? trigger.source : trigger.player;
			event.result = await player
				.chooseCard({
					prompt: get.prompt(event.skill, target),
					prompt2: lib.dynamicTranslate[event.skill](player, event.skill),
					filterCard(card, player) {
						const color = event.triggername == "damageBegin2" ? "black" : "red";
						if (player.storage.twfenxin_achieve) return player.canRecast(card);
						if (get.color(card, player) != color) return false;
						return lib.filter.canBeDiscarded(card, player, player);
					},
					ai(card) {
						return 6 - get.value(card);
					},
				})
				.set("position", player.storage.twfenxin_achieve ? "he" : "h")
				.forResult();
			if (event.result?.bool) {
				event.result.targets = [target];
			}
		},
		async content(event, trigger, player) {
			const { cards } = event;
			await player[player.storage.twfenxin_achieve ? "recast" : "discard"](cards);
			if (event.triggername == "damageBegin2") {
				trigger.num++;
			} else {
				trigger.num--;
			}
		},
		ai: {
			expose: 0.2,
			threaten: 1.5,
		},
	},
	twfenxin: {
		audio: "fenxin",
		derivation: "twjieyuan2",
		dutySkill: true,
		locked: false,
		forced: true,
		mod: {
			globalFrom(from, to) {
				if (to.hasMark("twfenxin_mark")) {
					return -Infinity;
				}
			},
		},
		trigger: { global: "damageEnd" },
		filter(event, player) {
			return [player].concat(game.findPlayer(current => current.hasMark("twfenxin_mark"))).includes(event.player);
		},
		async content(event, trigger, player) {
			player.draw({ num: 1 });
		},
		group: ["twfenxin_achieve", "twfenxin_fail", "twfenxin_init"],
		subSkill: {
			fail: {
				audio: "fenxin",
				forced: true,
				trigger: { player: "dying" },
				async content(event, trigger, player) {
					player.awakenSkill("twfenxin");
					game.log(player, "使命失败");
					game.countPlayer(current => current.removeSkill("twfenxin_mark"));
					await player.recoverTo(1);
				},
			},
			achieve: {
				audio: "fenxin",
				forced: true,
				trigger: { global: ["damageAfter", "dieAfter"] },
				skillAnimation: true,
				animationColor: "metal",
				filter(event, player) {
					if (event.name == "die") {
						return event.player.hasMark("twfenxin_mark");
					}
					let num = 0;
					[player].concat(game.findPlayer(current => current.hasMark("twfenxin_mark"))).forEach(target => {
						target.checkAllHistory("damage", evt => (num += evt.num));
					});
					return num > 3;
				},
				async content(event, trigger, player) {
					player.awakenSkill("twfenxin");
					game.log(player, "使命成功");
					player.setStorage("twfenxin_achieve", true, true);
				},
			},
			mark: {
				charlotte: true,
				mark: true,
				marktext: "缘",
				onremove: true,
				intro: {
					name: "焚心",
					content: "道友我看你和我血婆娑有缘啊",
				},
				mod: {
					globalFrom(from, to) {
						if (to.hasSkill("twfenxin")) {
							return -Infinity;
						}
					},
				},
			},
			init: {
				audio: "fenxin",
				trigger: {
					global: "phaseBefore",
					player: "enterGame",
				},
				filter(event, player) {
					return game.hasPlayer(current => current != player && !current.hasMark("twfenxin_mark")) && (event.name != "phase" || game.phaseNumber == 0);
				},
				async cost(event, trigger, player) {
					event.result = await player
						.chooseTarget({
							forced: true,
							prompt: "选择一名其他角色为“结缘”角色",
							filterTarget(card, player, target) {
								return player != target && !target.hasMark("twfenxin_mark");
							},
							ai(target) {
								return get.attitude(get.player(), target);
							},
						})
						.forResult();
				},
				async content(event, trigger, player) {
					const target = event.targets[0];
					target.addSkill("twfenxin_mark");
					target.addMark("twfenxin_mark", 1);
					await game.delayx();
				},
			},
		},
	},
	twfucheng: {
		audio: 2,
		trigger: { player: "phaseBegin" },
		forced: true,
		derivation: ["sbwushuang", "sbbiyue"],
		filter(event, player) {
			if (player.hasSkill("sbwushuang") && player.getCards("h").every(card => get.color(card) == "black")) return false;
			if (player.hasSkill("sbbiyue") && player.getCards("h").every(card => get.color(card) == "red")) return false;
			return ["red", "black"].some(i => player.getCards("h").every(card => get.color(card) == i));
		},
		async content(event, trigger, player) {
			if (player.getCards("h").every(card => get.color(card) == "red")) player.addSkills("sbbiyue");
			if (player.getCards("h").every(card => get.color(card) == "black")) player.addSkills("sbwushuang");
		},
	},
};

export const translate = {
	tw_lingju: "TW灵雎",
	tw_lingju_prefix: "TW",
	twjieyuan: "竭缘",
	twjieyuan_info: "当你对体力值大于等于你的其他角色造成伤害时，你可以弃置一张黑色手牌，令此伤害+1。当你受到体力值大于等于你的其他角色造成的伤害时，你可以弃置一张红色手牌，令此伤害-1。",
	twfenxin: "焚心",
	twfenxin_info: `使命技。①游戏开始时，你选择一名其他角色，你与其互相计算距离视为1。②当你或其受到伤害后，你摸一张牌。③成功：当你与其累计受到4点以上伤害或其死亡后，你修改${get.poptip("twjieyuan")}为${get.poptip("twjieyuan2")}。④失败：当你进入濒死状态时，你将体力回复至1点。`,
	twfucheng: "浮沉",
	twfucheng_info: `锁定技，回合开始时，若你的手牌均为：黑色，你获得${get.poptip("sbwushuang")}；红色，你获得${get.poptip("sbbiyue")}。`,
};

export const dynamicTranslate = {
	twjieyuan(player, skill) {
		if (!player.storage.twfenxin_achieve) {
			return lib.translate[skill + "_info"];
		}
		return lib.translate[skill + "2_info"];
	},
};

export const characterTitle = {
	tw_lingju: "情随梦逝",
};

export const rank = "a";

export const rarity = "legend";
