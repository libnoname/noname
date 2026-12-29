import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	bailingyun: {
		sex: "female",
		group: "wei",
		hp: 3,
		skills: ["dclinghui", "dcxiace", "dcyuxin"],
	},
};

export const skill = {
	//柏灵筠
	dclinghui: {
		audio: 2,
		trigger: { global: "phaseJieshuBegin" },
		filter(event, player) {
			if (_status.currentPhase === player) {
				return true;
			}
			return game.getGlobalHistory("everything", evt => evt.name === "dying").length;
		},
		frequent: true,
		async content(event, trigger, player) {
			let cards = get.cards(3);
			await game.cardsGotoOrdering(cards);
			const { bool, links } = await player
				.chooseButton(["灵慧：是否使用其中的一张牌并随机获得其中一张剩余牌？", cards])
				.set("filterButton", button => {
					return get.player().hasUseTarget(button.link);
				})
				.set("ai", button => {
					return get.event().player.getUseValue(button.link);
				})
				.forResult();
			if (bool) {
				const card = links[0];
				cards.remove(card);
				player.$gain2(card, false);
				await game.delayx();
				await player.chooseUseTarget(true, card, false);
				cards = cards.filterInD();
				if (cards.length) {
					const cardx = cards.randomRemove();
					await player.gain(cardx, "gain2");
				}
			}
			if (cards.length) {
				cards.reverse();
				game.cardsGotoPile(cards.filterInD(), "insert");
				game.log(player, "将", get.cnNumber(cards.length), "张牌置于了牌堆顶");
			}
		},
	},
	dcxiace: {
		audio: 2,
		trigger: {
			player: "damageEnd",
			source: "damageSource",
		},
		filter(event, player) {
			const bool1 = event.player === player && !player.getStorage("dcxiace_used").includes("player") && game.hasPlayer(target => target !== player && !target.hasSkill("fengyin"));
			const bool2 =
				event.source &&
				event.source === player &&
				!player.getStorage("dcxiace_used").includes("source") &&
				player.isDamaged() &&
				player.countCards("he", card => {
					if (_status.connectMode && get.position(card) === "h") {
						return true;
					}
					return lib.filter.cardDiscardable(card, player);
				});
			return bool1 || bool2;
		},
		direct: true,
		async content(event, trigger, player) {
			if (trigger.player === player && !player.getStorage("dcxiace_used").includes("player") && game.hasPlayer(target => target !== player && !target.hasSkill("fengyin"))) {
				const { bool, targets } = await player
					.chooseTarget((card, player, target) => {
						return target !== player && !target.hasSkill("fengyin");
					})
					.set("prompt", get.prompt("dcxiace"))
					.set("prompt2", "令一名其他角色的非锁定技于本回合失效")
					.set("ai", target => {
						const player = get.event().player;
						return (
							-get.sgn(get.attitude(player, target)) *
							(target.getSkills(null, false, false).filter(skill => {
								return !get.is.locked(skill);
							}).length +
								1) *
							(target === _status.currentPhase ? 10 : 1)
						);
					})
					.forResult();
				if (bool) {
					const target = targets[0];
					player.logSkill("dcxiace", target);
					player.addTempSkill("dcxiace_used");
					player.markAuto("dcxiace_used", "player");
					target.addTempSkill("fengyin");
				}
			}
			if (
				trigger.source &&
				trigger.source === player &&
				!player.getStorage("dcxiace_used").includes("source") &&
				player.isDamaged() &&
				player.countCards("he", card => {
					if (_status.connectMode && get.position(card) === "h") {
						return true;
					}
					return lib.filter.cardDiscardable(card, player);
				}) &&
				player.hasSkill("dcxiace")
			) {
				const { bool } = await player
					.chooseToDiscard("he", get.prompt("dcxiace"), "弃置一张牌并回复1点体力")
					.set("ai", card => {
						const player = get.event().player;
						if (get.recoverEffect(player, player, player) <= 0) {
							return 0;
						}
						return 7 - get.value(card);
					})
					.set("logSkill", "dcxiace")
					.forResult();
				if (bool) {
					player.addTempSkill("dcxiace_used");
					player.markAuto("dcxiace_used", "source");
					await player.recover();
				}
			}
		},
		subSkill: {
			used: {
				charlotte: true,
				onremove: true,
			},
		},
	},
	dcyuxin: {
		limited: true,
		audio: 2,
		trigger: { global: "dying" },
		filter(event, player) {
			return event.player.hp < (event.player === player ? 1 : player.getHp());
		},
		prompt2(event, player) {
			return `令其将体力值回复至${event.player === player ? 1 : player.getHp()}点`;
		},
		check(event, player) {
			if (get.recoverEffect(event.player, player, player) <= 0) {
				return false;
			}
			return lib.skill.luanfeng.check(event, player);
		},
		logTarget: "player",
		skillAnimation: true,
		animationColor: "thunder",
		async content(event, trigger, player) {
			player.awakenSkill(event.name);
			trigger.player.recover((trigger.player === player ? 1 : player.getHp()) - trigger.player.hp);
		},
	},
};

export const translate = {
	bailingyun: "柏灵筠",
	dclinghui: "灵慧",
	dclinghui_info: "一名角色的结束阶段，若当前回合角色为你或本回合有角色进入过濒死状态，则你可以观看牌堆顶的三张牌，然后你可以使用其中一张牌并随机获得其中一张剩余牌。",
	dcxiace: "黠策",
	dcxiace_info: "每回合每项各限一次。当你造成/受到伤害后，你可以弃置一张牌并回复1点体力/令一名其他角色的非锁定技于本回合失效。",
	dcyuxin: "御心",
	dcyuxin_info: "限定技，一名角色进入濒死状态时，你可以令其将体力回复至X点（X为1，若该角色不为你则X为你的体力值）。",
	"#dclinghui1": "福兮祸所依，祸兮福所伏。",
	"#dclinghui2": "枯桑知风，沧海知寒。",
	"#dcxiace1": "风之积非厚，其负大翼也无力。",
	"#dcxiace2": "人情同于抔土，岂穷达而异心。",
	"#dcyuxin1": "得一人知情识趣，何妨同甘共苦。",
	"#dcyuxin2": "临千军而不改其静，御心无波尔。",
	"#bailingyun:die": "世人皆惧司马，独我痴情仲达……",
};

export const characterTitle = {
	bailingyun: "玲珑心窍",
};

export const characterIntro = {
	bailingyun: "柏灵筠，女，是电视剧《大军师司马懿之军师联盟》、《虎啸龙吟》中的主要角色之一，由张钧甯饰演。20岁，是曹丕赏赐司马懿的美人，也是曹丕的眼线，被送入司马府中为妾室。柔弱美貌、心机极深。",
};

export const rank = "bm";

export const rarity = "rare";
