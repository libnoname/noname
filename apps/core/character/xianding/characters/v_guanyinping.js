import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	v_guanyinping: {
		sex: "female",
		group: "shu",
		hp: 4,
		skills: ["dcshaowei", "dcdichou"],
	},
};

export const skill = {
	//威关银屏
	dcshaowei: {
		audio: 2,
		audioname: ["v_guanyinping_shadow"],
		trigger: {
			player: "loseAfter",
			global: ["equipAfter", "addJudgeAfter", "gainAfter", "loseAsyncAfter", "addToExpansionAfter"],
		},
		usable: 1,
		filter(event, player) {
			if (event.name === "gain" && event.player === player) {
				return false;
			}
			const evt = event.getl?.(player);
			if (!evt?.cards2?.length) {
				return false;
			}
			const suits = evt.cards2
				.map(card => get.suit(card, player))
				.filter(suit => ["diamond", "heart"].includes(suit))
				.unique();
			if (!player.isDamaged() && !player.hasDisabledSlot()) {
				suits.remove("heart");
			}
			return suits.length;
		},
		getIndex(event, player) {
			const evt = event.getl?.(player);
			const suits = evt.cards2
				.map(card => get.suit(card, player))
				.filter(suit => ["diamond", "heart"].includes(suit))
				.unique();
			if (!player.isDamaged() && !player.hasDisabledSlot()) {
				suits.remove("heart");
			}
			// 同时失去♦️与♥️时只触发一次，由技能拥有者选择其中一项
			if (suits.length > 1) {
				return ["diamond+heart"];
			}
			return suits;
		},
		prompt2(event, player, name, suit) {
			if (suit == "diamond+heart") return "你同时失去了♦️和♥️牌：选择一项（摸两张牌；或回复1点体力并恢复一个装备栏）";
			if (suit == "diamond") return "你失去♦️牌后，你可以摸两张牌";
			return "你失去♥️牌后，你可以回复1点体力并恢复一个装备栏";
		},
		async content(event, trigger, player) {
			let suit = event.indexedData;
			if (suit == "diamond+heart") {
				const result = await player
					.chooseControl("摸两张牌", "回复1点体力并恢复一个装备栏")
					.set("prompt", "绍威：请选择一项")
					.set("ai", () => {
						const player = get.player();
						return player.isDamaged() || player.hasDisabledSlot() ? 1 : 0;
					})
					.forResult();
				suit = result.control === "摸两张牌" ? "diamond" : "heart";
			}
			if (suit == "diamond") {
				await player.draw(2);
			} else {
				await player.recover();
				if (player.hasDisabledSlot()) {
					await player.chooseToEnable();
					player.changeSkin({ characterName: "v_guanyinping" }, "v_guanyinping_shadow");
				}
			}
		},
	},
	dcdichou: {
		audio: 2,
		audioname: ["v_guanyinping_shadow"],
		forced: true,
		intro: {
			content: "mark",
			name2: "仇",
		},
		marktext: "仇",
		trigger: { global: "useCard" },
		filter(event, player) {
			if (player != event.player) {
				return event.targets?.includes(player);
			}
			return event.targets?.some(target => target.hasMark("dcdichou") && target != player);
		},
		logTarget: (event, player) => (event.player != player ? event.player : event.targets.filter(target => target.hasMark("dcdichou") && target != player)),
		async content(event, trigger, player) {
			const targets = event.targets;
			if (player !== trigger.player) {
				targets[0].addMark(event.name);
			} else {
				await game.doAsyncInOrder(targets, async target => {
					await player.draw();
					target.removeMark(event.name);
					target.getHistory("custom").push({ dcdichou: true });
				});
			}
		},
		group: ["dcdichou_discard", "dcdichou_damage"],
		subSkill: {
			discard: {
				audio: "dcdichou",
				audioname: ["v_guanyinping_shadow"],
				forced: true,
				trigger: { player: "phaseBegin" },
				filter(event, player) {
					return player.hasEnabledSlot();
				},
				async content(event, trigger, player) {
					if (player.hasEnabledSlot()) {
						await player.chooseToDisable();
					}
					player.changeSkin({ characterName: "v_guanyinping" }, "v_guanyinping");
					if (game.countPlayer(current => current != player && current.hasCards("he"))) {
						let result = await player
							.chooseTarget({
								prompt: "涤仇：获得一名其他角色一张牌",
								filterTarget(card, player, target) {
									return target != player && target.hasCards("he");
								},
								forced: true,
								ai: target => {
									return get.effect(target, { name: "shunshou_copy2" }, get.player(), get.player());
								},
							})
							.forResult();
						if (result?.bool && result.targets?.length) {
							const target = result.targets[0];
							player.line(target);
							result = await player.gainPlayerCard({ target, forced: true, position: "he" }).forResult();
							if (result?.links?.length) {
								const card = result.links[0];
								const num = get.cardNameLength(card);
								player.addTempSkill("dcdichou_eff");
								player.addMark("dcdichou_eff", num, false);
							}
						}
					}
				},
			},
			eff: {
				charlotte: true,
				intro: { content: "本回合攻击范围与使用【杀】的次数上限均+#" },
				onremove: true,
				mod: {
					attackRange(player, num) {
						return num + player.countMark("dcdichou_eff");
					},
					cardUsable(card, player, num) {
						if (card.name === "sha") {
							return num + player.countMark("dcdichou_eff");
						}
					},
				},
			},
			damage: {
				audio: "dcdichou",
				audioname: ["v_guanyinping_shadow"],
				forced: true,
				trigger: { player: "phaseEnd" },
				filter(event, player) {
					return game.hasPlayer(current => current.hasHistory("custom", evt => evt.dcdichou)) || game.hasPlayer(current => current.hasMark("dcdichou"));
				},
				//logTarget: () => game.filterPlayer(i => i.hasMark("dcdichou")).sortBySeat(),
				async content(event, trigger, player) {
					for (const current of game.filterPlayer()) {
						if (current.hasMark("dcdichou")) {
							current.clearMark("dcdichou");
							current.getHistory("custom").push({ dcdichou: true });
						}
					}
					// 选择至少一名本回合失去过“仇”的角色各造成1点火焰伤害；
					// 选择面板异常返回空结果时兜底取一名，避免清理标记后不结算伤害
					const result = await player
						.chooseTarget({
							prompt: "涤仇：对至少一名本回合失去过“仇”的角色各造成1点火焰伤害",
							selectTarget: [1, Infinity],
							forced: true,
							filterTarget: (card, player, target) => {
								return target.hasHistory("custom", evt => evt.dcdichou);
							},
							ai: target => {
								const player = get.player();
								return get.damageEffect(target, player, player, "fire");
							},
						})
						.forResult();
					let targets = (result?.targets ?? []).sortBySeat();
					if (!targets.length) {
						targets = game.filterPlayer(current => current.hasHistory("custom", evt => evt.dcdichou)).slice(0, 1);
					}
					if (!targets.length) {
						return;
					}
					player.line(targets);
					for (const target of targets) {
						await target.damage("fire");
					}
				},
			},
		},
	},
};

export const translate = {
	v_guanyinping: "威关银屏",
	v_guanyinping_prefix: "威",
	dcshaowei: "绍威",
	dcshaowei_info: "每回合限一次：1.你失去♦️牌后，你可以摸两张牌；2.你失去♥️牌后，你可以回复1点体力并恢复一个装备栏。",
	dcdichou: "涤仇",
	dcdichou_info: "锁定技。①其他角色对你使用牌时，其获得1个“仇”标记；②你的回合开始时，你废除1个装备栏并获得一名其他角色一张牌，本回合你的攻击范围与使用【杀】的次数增加X（X为此牌名字数）；③你对有“仇”的角色使用牌时，你摸一张牌并移去其1个“仇”；④你的回合结束时，移去所有“仇”并对至少一名名本回合失去过“仇”的角色各造成1点火焰伤害。",
	"#dcshaowei1": "打得平兴索，拳下不饶人。",
	"#dcshaowei2": "哼哼，这天下英雄，唯我关氏父女耳。",
	"#dcdichou1": "不绣鸳鸯绣鹿布，一刀明月一刀秋。",
	"#dcdichou2": "枪作钗，甲为裳，何须对镜贴花黄。",
	"#v_guanyinping:die": "不听不听，我就不听！",
	"#dcshaowei_v_guanyinping_shadow1": "青锋照月轮，且看刀光映父魂！",
	"#dcshaowei_v_guanyinping_shadow2": "长刀承父志，巾帼何曾让须眉？",
	"#dcdichou_v_guanyinping_shadow1": "荆襄旧仇，当须新血祭！",
	"#dcdichou_v_guanyinping_shadow2": "铁铸女儿心，此身敢教天地凄！",
	"#v_guanyinping_shadow:die": "父仇未报，我何瞑目？",
};

export const characterTitle = {
	v_guanyinping: "凋棠醒春薄",
};

export const rank = "bm";

export const rarity = "rare";
