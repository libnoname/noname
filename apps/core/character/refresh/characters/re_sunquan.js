import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	re_sunquan: {
		sex: "male",
		group: "wu",
		hp: 4,
		skills: ["rezhiheng", "rejiuyuan"],
		isZhugong: true,
	},
};

export const skill = {
	rejiuyuan: {
		audio: 2,
		zhuSkill: true,
		trigger: { global: "recoverBefore" },
		direct: true,
		filter(event, player) {
			return player != event.player && event.player.group == "wu" && player.hp <= event.player.hp && event.getParent().name != "rejiuyuan" && player.hasZhuSkill("rejiuyuan", event.player) && event.player === _status.currentPhase;
		},
		async content(event, trigger, player) {
			// step 0
			const result = await trigger.player
				.chooseBool("是否对" + get.translation(player) + "发动【救援】？", "改为令其回复1点体力，然后你摸一张牌")
				.set("ai", function () {
					const evt = _status.event;
					return get.attitude(evt.player, evt.getParent().player) > 0;
				})
				.forResult();

			// step 1
			if (result.bool) {
				player.logSkill("rejiuyuan");
				trigger.player.line(player, "green");
				trigger.cancel();
				await player.recover(trigger.player);
				await trigger.player.draw();
			}
		},
	},
	rezhiheng: {
		audio: 2,
		audioname2: { shen_caopi: "rezhiheng_shen_caopi", new_simayi: "rezhiheng_new_simayi" },
		mod: {
			aiOrder(player, card, num) {
				if (num <= 0 || get.itemtype(card) !== "card" || get.type(card) !== "equip") {
					return num;
				}
				let eq = player.getEquip(get.subtype(card));
				if (eq && get.equipValue(card) - get.equipValue(eq) < Math.max(1.2, 6 - player.hp)) {
					return 0;
				}
			},
		},
		locked: false,
		enable: "phaseUse",
		usable: 1,
		position: "he",
		filterCard: lib.filter.cardDiscardable,
		discard: false,
		lose: false,
		delay: false,
		selectCard: [1, Infinity],
		allowChooseAll: true,
		check(card) {
			let player = _status.event.player;
			if (
				get.position(card) == "h" &&
				!player.countCards("h", "du") &&
				(player.hp > 2 ||
					!player.countCards("h", i => {
						return get.value(i) >= 8;
					}))
			) {
				return 1;
			}
			if (get.position(card) == "e") {
				let subs = get.subtypes(card);
				if (subs.includes("equip2") || subs.includes("equip3")) {
					return player.getHp() - get.value(card);
				}
			}
			return 6 - get.value(card);
		},
		async content(event, trigger, player) {
			const { cards } = event;
			event.num = 1;
			const hs = player.getCards("h");
			if (!hs.length) {
				event.num = 0;
			}
			for (let i = 0; i < hs.length; i++) {
				if (!cards.includes(hs[i])) {
					event.num = 0;
					break;
				}
			}
			await player.discard(cards);
			await player.draw(event.num + cards.length);
		},
		//group:'rezhiheng_draw',
		subSkill: {
			draw: {
				trigger: { player: "loseEnd" },
				silent: true,
				filter(event, player) {
					if (event.getParent(2).skill != "rezhiheng" && event.getParent(2).skill != "jilue_zhiheng") {
						return false;
					}
					if (player.countCards("h")) {
						return false;
					}
					for (var i = 0; i < event.cards.length; i++) {
						if (event.cards[i].original == "h") {
							return true;
						}
					}
					return false;
				},
				async content(event, trigger, player) {
					player.addTempSkill("rezhiheng_delay", trigger.getParent(2).skill + "After");
				},
			},
			delay: {},
		},
		ai: {
			order(item, player) {
				if (player.hasCard(i => get.value(i) > Math.max(6, 9 - player.hp), "he")) {
					return 1;
				}
				return 10;
			},
			result: {
				player: 1,
			},
			nokeep: true,
			skillTagFilter(player, tag, arg) {
				if (tag === "nokeep") {
					return (!arg || (arg && arg.card && get.name(arg.card) === "tao")) && player.isPhaseUsing() && !player.getStat().skill.rezhiheng && player.hasCard(card => get.name(card) !== "tao", "h");
				}
			},
			threaten: 1.55,
		},
	},
	rezhiheng_new_simayi: { audio: 1 },
};

export const translate = {
	re_sunquan: "界孙权",
	re_sunquan_prefix: "界",
	rezhiheng: "制衡",
	rezhiheng_info: `出牌阶段限一次，你可以弃置任意张牌并摸等量的牌，若你在发动此技能时弃置了所有手牌，则你多摸一张牌。`,
	rejiuyuan: "救援",
	rejiuyuan_info: "主公技，其他吴势力角色于其回合内回复体力时，若其体力值大于等于你，则该角色可以改为令你回复1点体力，然后其摸一张牌。",
	"#rezhiheng1": "制衡互牵，大局可安。",
	"#rezhiheng2": "不急不躁，稳谋应对。",
	"#rejiuyuan1": "你们真是朕的得力干将。",
	"#rejiuyuan2": "有爱卿在，朕无烦忧。",
	"#re_sunquan:die": "锦绣江东，岂能失于我手……",
};

export const characterTitle = {
	re_sunquan: "东吴大帝",
};

export const rank = "b";

export const rarity = "rare";
