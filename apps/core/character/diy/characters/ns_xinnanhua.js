import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	ns_xinnanhua: {
		sex: "male",
		group: "qun",
		hp: 3,
		skills: ["ns_xiandao", "ns_xiuzheng", "ns_chuanshu"],
		names: "庄|周",
	},
};

export const skill = {
	ns_xiandao: {
		audio: ["huashen", 2],
		forced: true,
		noRemove: true,
		trigger: {
			player: "damageBefore",
		},
		filter(event, player) {
			return event.nature != null;
		},
		async content(event, trigger, player) {
			trigger.cancel();
		},
		ai: {
			nofire: true,
			nothunder: true,
			effect: {
				target(card, player, target) {
					if (get.tag(card, "natureDamage")) {
						return "zeroplayertarget";
					}
				},
			},
		},
		group: "ns_xiandao_add",
		subSkill: {
			add: {
				audio: ["huashen", 2],
				forced: true,
				priority: 10,
				trigger: {
					global: "gameStart",
					player: ["phaseEnd", "enterGame"],
				},
				async content(event, trigger, player) {
					const n = [1, 2].randomGet();
					if (n === 1) {
						player.addTempSkill("releiji", { player: "phaseUseBegin" });
						player.markSkill("releiji", { player: "phaseUseBegin" });
					} else {
						player.addTempSkill("guidao", { player: "phaseUseBegin" });
						player.markSkill("guidao", { player: "phaseUseBegin" });
					}
				},
			},
		},
	},
	ns_chuanshu: {
		audio: ["xingshuai", 2],
		trigger: { global: "dying" },
		limited: true,
		skillAnimation: true,
		animationColor: "water",
		filter(event, player) {
			return event.player.hp <= 0 && event.player != player;
		},
		check(event, player) {
			return get.attitude(player, event.player) > 0;
		},
		logTarget: "player",
		async content(event, trigger, player) {
			const result = await trigger.player
				.chooseControl("releiji", "guidao")
				.set("prompt", "" + get.translation(trigger.player) + "获得一项技能")
				.forResult();
			trigger.player.addSkills(result.control);
			await trigger.player.recover(1 - trigger.player.hp);
			await trigger.player.draw(2);
			trigger.player.storage.ns_chuanshu2 = player;
			trigger.player.addSkill("ns_chuanshu2");
			player.awakenSkill(event.name);
		},
	},
	ns_chuanshu2: {
		audio: ["songwei", 2],
		mark: "character",
		intro: {
			content: "当你造成或受到一次伤害后，$摸一张牌",
		},
		nopop: true,
		trigger: {
			source: "damageEnd",
			player: "damageEnd",
		},
		forced: true,
		popup: false,
		sourceSkill: "ns_chuanshu",
		filter(event, player) {
			return player.storage.ns_chuanshu2 && player.storage.ns_chuanshu2.isIn() && event.num > 0;
		},
		async content(event, trigger, player) {
			await game.delayx();
			const target = player.storage.ns_chuanshu2;
			player.line(target, "green");
			await target.draw();
			await game.delay();
		},
		onremove: true,
		group: "ns_chuanshu3",
	},
	ns_chuanshu3: {
		audio: 1,
		trigger: {
			player: "dieBegin",
		},
		silent: true,
		onremove: true,
		sourceSkill: "ns_chuanshu",
		filter(event, player) {
			return player.storage.ns_chuanshu2 && player.storage.ns_chuanshu2.isIn();
		},
		async content(event, trigger, player) {
			await game.delayx();
			const target = player.storage.ns_chuanshu2;
			player.line(target, "green");
			target.restoreSkill("ns_chuanshu");
			target.update();
		},
		forced: true,
		popup: false,
	},
	ns_xiuzheng: {
		audio: ["xinsheng", 2],
		enable: "phaseUse",
		usable: 1,
		priority: 10,
		filter(event, player) {
			return ui.cardPile.childElementCount + ui.discardPile.childElementCount >= 2;
		},
		filterTarget(card, player, target) {
			return player != target;
		},
		async content(event, trigger, player) {
			const { target } = event;
			const cards = get.cards(2);
			await player.showCards(cards);

			const color1 = get.color(cards[0]);
			const color2 = get.color(cards[1]);

			if (color1 == "red" && color2 == "red") {
				await target.damage({ nature: "fire" });
			}
			if (color1 != color2) {
				await player.discardPlayerCard({
					target,
					position: "he",
					forced: true,
				});
			}
			if (color1 == "black" && color2 == "black") {
				await target.damage({ nature: "thunder" });
			}

			if (cards.length) {
				await player.gain({
					cards,
					animate: "gain2",
				});
				await game.delay();
			}

			await player.chooseToDiscard({
				selectCard: 2,
				position: "he",
				prompt: "请弃置两张牌",
				forced: true,
			});
		},
		ai: {
			threaten: 0.5,
			order: 13,
			result: {
				target(player, target) {
					return get.damageEffect(target, player);
				},
			},
		},
	},
};

export const translate = {
	ns_xinnanhua: "南华老仙",
	ns_chuanshu: "传术",
	ns_chuanshu_info: `<span class=yellowtext>限定技</span> 当一名其他角色进入濒死状态时，你可以令其选择获得技能${get.poptip("releiji")}或${get.poptip("guidao")}，其回复体力至1并摸两张牌。当其造成或受到伤害后，你摸一张牌。其阵亡后，你重置此技能。`,
	ns_xiandao: "仙道",
	ns_xiandao_info: `<font color=#f00>锁定技</font> 游戏开始、你进入游戏时和回合结束阶段，你随机获得技能${get.poptip("releiji")}或${get.poptip("guidao")}，直到下个出牌阶段阶段开始。你防止受到任何属性伤害。`,
	ns_xiuzheng: "修真",
	ns_xiuzheng_info: "出牌阶段限一次，你可选择一名其他角色，然后亮出牌堆顶的两张牌，若同为红色，则其受到1点火焰伤害；若同为黑色，其受到1点雷电伤害；若颜色不相同，你弃置其一张牌。然后你获得这两张展示的牌后再弃置两张牌。",
};

export const characterTitle = {
	ns_xinnanhua: "#rSukincen",
};

export const rank = "b";

export const rarity = "rare";
