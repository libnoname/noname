import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	mb_wutugu: {
		sex: "male",
		group: "qun",
		hp: 15,
		skills: ["mbranshang", "mbhanyong"],
		names: "null|null",
		dieAudios: ["wutugu"],
	},
};

export const skill = {
	//兀突骨
	mbranshang: {
		audio: "ranshang",
		trigger: { player: "damageEnd" },
		filter(event, player) {
			return event.hasNature("fire");
		},
		forced: true,
		async content(event, trigger, player) {
			player.addMark(event.name, trigger.num);
		},
		intro: {
			name2: "燃",
			content: "mark",
		},
		ai: {
			neg: true,
			effect: {
				target(card, player, target, current) {
					if (card.name == "sha") {
						if (game.hasNature(card, "fire") || player.hasSkill("zhuque_skill")) {
							return 2;
						}
					}
					if (get.tag(card, "fireDamage") && current < 0) {
						return 2;
					}
				},
			},
		},
		group: "mbranshang_loseHp",
		subSkill: {
			loseHp: {
				audio: "ranshang",
				trigger: { player: "phaseJieshuBegin" },
				forced: true,
				filter(event, player) {
					return player.hasMark("mbranshang");
				},
				async content(event, trigger, player) {
					await player.loseHp(player.countMark("mbranshang"));
					if (player.countMark("mbranshang") > 1) {
						await player.loseMaxHp(2);
						await player.draw(2);
					}
				},
			},
		},
	},
	mbhanyong: {
		audio: "hanyong",
		trigger: {
			player: "useCard",
		},
		filter(event, player) {
			return event.targets?.length > 1 && player.isDamaged();
		},
		async cost(event, trigger, player) {
			const { card, targets } = trigger;
			const result = await player
				.chooseControl({
					prompt: get.prompt2(event.skill),
					choiceList: [`摸两张牌`, `令${get.translation(card)}造成的伤害+1`, `背水！获得一个“燃”`],
					controls: ["选项一", "选项二", "背水！", "cancel2"],
					choice: (() => {
						if (!get.is.damageCard(card)) {
							return 0;
						}
						if (targets.reduce((sum, target) => sum + get.effect(target, card, player, player), 0) > 0) {
							return 1;
						}
						return 0;
					})(),
				})
				.forResult();
			if (result.control !== "cancel2") {
				event.result = {
					bool: true,
					cost_data: { index: result.index },
				};
			}
		},
		async content(event, trigger, player) {
			const {
				cost_data: { index },
			} = event;
			if (index % 2 == 0) {
				await player.draw(2);
			}
			if (index > 0 && !trigger.mbhanyong) {
				game.log(trigger.card, "造成的伤害+1");
				trigger.mbhanyong = true;
				_status.mbhanyongCount = (_status.mbhanyongCount || 0) + 1;
				game.addGlobalSkill("mbhanyong_damage");
				// 取消用牌会跳过 useCardAfter，交给事件的 after 队列回收。
				trigger.insertAfter(async (event, trigger, player) => {
					const evt = event.getParent();
					if (!evt.mbhanyong) {
						return;
					}
					delete evt.mbhanyong;
					_status.mbhanyongCount--;
					if (!_status.mbhanyongCount) {
						game.removeGlobalSkill("mbhanyong_damage");
					}
				}, {});
			}
			if (index == 2) {
				player.addMark("mbranshang");
			}
		},
		subSkill: {
			damage: {
				charlotte: true,
				trigger: { player: "damageBegin1" },
				forced: true,
				firstDo: true,
				popup: false,
				filter(event, player) {
					const evt = event.getParent("useCard", true);
					return evt?.mbhanyong && event.card === evt.card && event.getParent().type === "card";
				},
				async content(event, trigger, player) {
					trigger.num++;
				},
			},
		},
	},
};

export const translate = {
	mb_wutugu: "手杀兀突骨",
	mb_wutugu_prefix: "手杀",
	mbranshang: "燃殇",
	mbranshang_info: "锁定技。①当你受到1点火焰伤害后，你获得1枚“燃”标记。②结束阶段，你失去X点体力（X为你的“燃”标记数）；然后若你的“燃”数量大于1，你减少2点体力上限并摸两张牌。",
	mbhanyong: "悍勇",
	mbhanyong_info: "当你使用牌指定的目标数大于1时，若你已受伤，你可以选择一项：1.摸两张牌；2.令此牌造成的伤害+1。背水：获得一个“燃”。",
};

export const characterTitle = {
	mb_wutugu: "霸体金刚",
};

export const rank = "bm";

export const rarity = "rare";
