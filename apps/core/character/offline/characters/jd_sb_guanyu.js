import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	jd_sb_guanyu: {
		sex: "male",
		group: "shu",
		hp: 4,
		skills: ["jdsbwusheng", "jdsbyijue"],
		dieAudios: ["sb_guanyu"],
	},
};

export const skill = {
	//九鼎-关羽
	jdsbwusheng: {
		audio: "sbwusheng",
		trigger: {
			player: "phaseUseBegin",
		},
		filter(event, player) {
			return game.hasPlayer(target => target !== player && target.countCards("h"));
		},
		async cost(event, trigger, player) {
			event.result = await player
				.chooseTarget(get.prompt(event.name.slice(0, -5)), "令一名其他角色展示所有手牌，本阶段对其使用的前X张【杀】无距离和次数限制且结算后你摸一张牌（X为其以此法展示的红色手牌数）", (card, player, target) => target !== player && target.countCards("h"))
				.set("ai", target => {
					const player = get.player();
					return get.effect(target, { name: "sha" }, player, player) * (1 + target.countCards("h", { color: "red" }));
				})
				.forResult();
		},
		async content(event, trigger, player) {
			const target = event.targets[0];
			await target.showHandcards();
			if (get.mode() !== "identity" || player.identity !== "nei") {
				player.addExpose(0.25);
			}
			const num = target.countCards("h", { color: "red" });
			if (num > 0) {
				player.addTempSkill("jdsbwusheng_effect", { player: "phaseUseAfter" });
				player.storage.jdsbwusheng_effect[target.playerid] = num;
			}
		},
		group: "sbwusheng_wusheng",
		subSkill: {
			effect: {
				charlotte: true,
				onremove: true,
				init(player, skill) {
					if (!player.storage[skill]) {
						player.storage[skill] = {};
					}
				},
				mod: {
					targetInRange(card, player, target) {
						if (card.name !== "sha" || typeof player.storage.jdsbwusheng_effect[target.playerid] !== "number") {
							return;
						}
						if (player.storage.jdsbwusheng_effect[target.playerid] > 0) {
							return true;
						}
					},
					cardUsableTarget(card, player, target) {
						if (card.name !== "sha" || typeof player.storage.jdsbwusheng_effect[target.playerid] !== "number") {
							return;
						}
						if (player.storage.jdsbwusheng_effect[target.playerid] > 0) {
							return true;
						}
					},
				},
				audio: "sbwusheng",
				trigger: {
					player: ["useCardAfter", "useCard1"],
				},
				filter(event, player, name) {
					if (event.card.name !== "sha" || (name === "useCard1" && event.addCount === false)) {
						return false;
					}
					return event.targets.some(target => typeof player.storage.jdsbwusheng_effect[target.playerid] === "number" && player.storage.jdsbwusheng_effect[target.playerid] > 0);
				},
				forced: true,
				async content(event, trigger, player) {
					if (event.triggername === "useCard1") {
						trigger.addCount = false;
						const stat = player.getStat().card;
						const name = trigger.card.name;
						if (typeof stat[name] === "number") {
							stat[name]--;
						}
					} else {
						const targets = trigger.targets.filter(target => typeof player.storage.jdsbwusheng_effect[target.playerid] === "number" && player.storage.jdsbwusheng_effect[target.playerid] > 0);
						player.line(targets);
						await player.draw(targets.length);
						for (const target of targets) {
							player.storage.jdsbwusheng_effect[target.playerid]--;
						}
					}
				},
			},
		},
	},
	jdsbyijue: {
		audio: "sbyijue",
		trigger: {
			player: "phaseZhunbeiBegin",
		},
		filter(event, player) {
			return game.hasPlayer(current => current !== player);
		},
		forced: true,
		logTarget(event, player) {
			return game.filterPlayer(current => current !== player).sortBySeat();
		},
		async content(event, trigger, player) {
			const givers = [];
			for (const target of event.targets) {
				const bool = !target.countCards("he")
					? false
					: (
							await target
								.chooseToGive(player, "he", `交给${get.translation(player)}一张牌，本回合当你首次受到其的【杀】的造成的伤害时，防止之`)
								.set("ai", card => {
									const player = get.event().player;
									const target = get.event().getParent().player;
									const att = get.attitude(player, target);
									if (att >= 0) {
										return 0;
									}
									if (player.getHp() > 1 || !target.canUse({ name: "sha" }, player, true, true)) {
										return 0;
									}
									return 7.5 - get.value(card);
								})
								.forResult()
						).bool;
				if (bool) {
					givers.add(target);
				}
			}
			if (givers.length) {
				player.addTempSkill(`${event.name}_effect`);
				player.markAuto(`${event.name}_effect`, givers);
			}
		},
		subSkill: {
			effect: {
				charlotte: true,
				onremove: true,
				intro: {
					content: "本回合$首次受到你的【杀】的造成的伤害时，你防止之",
				},
				trigger: {
					global: "damageBegin4",
				},
				filter(event, player) {
					if (!player.getStorage("jdsbyijue_effect").includes(event.player)) {
						return false;
					}
					return event.card && event.card.name === "sha" && event.getParent().type === "card";
				},
				forced: true,
				popup: false,
				async content(event, trigger, player) {
					trigger.cancel();
					player.unmarkAuto(event.name, [trigger.player]);
				},
			},
		},
	},
};

export const translate = {
	jd_sb_guanyu: "九鼎关羽",
	jd_sb_guanyu_prefix: "九鼎",
	jdsbwusheng: "武圣",
	jdsbwusheng_info: "你可以将一张手牌当任意【杀】使用或打出。出牌阶段开始时，你可以令一名其他角色展示所有手牌，本阶段你对其使用的前X张【杀】无距离和次数限制且结算后你摸一张牌（X为其以此法展示的红色手牌数）。",
	jdsbyijue: "义绝",
	jdsbyijue_info: "锁定技，准备阶段，所有其他角色依次选择是否交给你一张牌，以此法交给你牌的角色本回合首次受到你的【杀】的造成的伤害时，你防止之。",
};

export const characterTitle = {
	jd_sb_guanyu: "以身正道",
};

export const rank = "bp";

export const rarity = "rare";
