import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	tw_dm_zhangliang: {
		sex: "male",
		group: "qun",
		hp: 4,
		skills: ["twrenfang", "twjuemie", "twjianming", "relonghun"],
	},
};

export const skill = {
	// TW魔张梁
	twrenfang: {
		mod: {
			maxHandcard(player, num) {
				return num + player.countMark("twrenfang");
			},
			cardUsable(card, player, num) {
				if (card.name === "sha") {
					return num + Math.floor(player.countMark("twrenfang") / 5);
				}
			},
		},
		audio: 2,
		trigger: { global: "cardsDiscardAfter" },
		filter(event, player) {
			if (!event.cards.filterInD("d").length) {
				return false;
			}
			const evt = event.getParent();
			if (evt.name != "orderingDiscard") {
				return false;
			}
			const evtx = evt.relatedEvent || evt.getParent();
			if (player != evtx.player) {
				return false;
			}
			return ["useCard", "respond"].some(key =>
				player.hasHistory(key, evtxx => {
					return evtx.getParent() == (evtxx.relatedEvent || evtxx.getParent());
				})
			);
		},
		forced: true,
		async content(event, trigger, player) {
			player.addMark(event.name, trigger.cards.filterInD("d").length);
		},
		onremove: true,
		marktext: "方",
		intro: { name: "人方(人方/绝灭)", name2: "人方", content: "mark" },
	},
	twjuemie: {
		audio: 2,
		mahouSkill: true,
		enable: "phaseUse",
		usable: 1,
		filter(event, player) {
			return !player.hasSkill("twjuemie_mahou") && player.countMark("twrenfang") >= 36;
		},
		manualConfirm: true,
		async content(event, trigger, player) {
			player.removeMark("twrenfang", 36);
			const result = await player
				.chooseControl("1回合", "2回合", "3回合", "cancel2")
				.set("prompt", "是否施法：对X名角色造成36点雷电伤害，并选择施法时长？")
				.set("ai", () => {
					const player = get.player();
					let safe = 1;
					if (safe < Math.min(3, game.countPlayer(), player.getDamagedHp())) {
						let next = player.next;
						while (next != player && get.attitude(next, player) > 0) {
							safe++;
							next = next?.next;
						}
					}
					return Math.max(1, Math.min(safe, 3, game.countPlayer(), player.getDamagedHp())) - 1;
				})
				.forResult();
			if (!result || result.control === "cancel2") return;
			player.setStorage("twjuemie_mahou", [result.index + 1, result.index + 1]);
			player.addTempSkill("twjuemie_mahou", { player: "die" });
		},
		ai: {
			combo: "twrenfang",
			order: 9,
			result: { player: 1 },
		},
		subSkill: {
			mahou: {
				trigger: { global: "phaseEnd" },
				direct: true,
				charlotte: true,
				async content(event, trigger, player) {
					const list = player.getStorage("twjuemie_mahou");
					player.setStorage("twjuemie_mahou", [list[0], list[1] - 1]);
					if (list[1] - 1 === 0) {
						game.log(player, "的“人方”魔法生效");
						player.markSkill("twjuemie_mahou");
					} else {
						game.log(player, "的“人方”魔法剩余", "#g" + (list[1] - 1) + "回合");
						player.markSkill("twjuemie_mahou");
						return;
					}
					let count = list[0];
					const result =
						game.countPlayer() <= count
							? { targets: game.filterPlayer() }
							: await player
									.chooseTarget(true, count, `对${get.cnNumber(count)}名角色造成36点雷电伤害`)
									.set("ai", target => {
										const player = get.player();
										return get.damageEffect(target, player, player, "thunder");
									})
									.forResult();
					if (result?.targets?.length) {
						const targets = result.targets;
						player.line(targets, "thunder");
						game.doAsyncInOrder(targets, async target => {
							await target.damage(36, "thunder");
						});
					}
					player.removeSkill("twjuemie_mahou");
				},
				mark: true,
				onremove: true,
				marktext: "⚡️",
				intro: {
					name: "施法：人方",
					markcount(storage) {
						if (storage) return storage[0] + "-" + storage[1];
						return 0;
					},
					content(storage) {
						if (storage) {
							return "经过" + storage[1] + "个“回合结束时”后，依次选择" + storage[0] + "名角色，对其各造成36点雷电伤害";
						}
						return "未指定施法效果";
					},
				},
			},
		},
	},
};

export const translate = {
	tw_dm_zhangliang: "TW魔张梁",
	tw_dm_zhangliang_prefix: "TW|魔",
	twrenfang: "人方",
	twrenfang_info: "锁定技，当一张你使用或打出的牌进入弃牌堆后，你获得1枚“人方”标记，你每有1枚/5枚“人方”标记，你的手牌上限/使用【杀】的次数上限便+1。",
	twjuemie: "绝灭",
	twjuemie_info: `出牌阶段限一次，你可移去36枚“人方”标记，然后你可${get.poptip("rule_shifa")}：对X名角色（不足则所有）造成36点雷电伤害。`,
};

export const characterTitle = {
	tw_dm_zhangliang: "鏖战广宗",
};

export const rank = "b";

export const rarity = "epic";
