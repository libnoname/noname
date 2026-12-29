import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	dc_sp_jiaxu: {
		sex: "male",
		group: "wei",
		hp: 3,
		skills: ["zhenlue", "dcjianshu", "dcyongdi"],
		dieAudios: ["sp_jiaxu"],
	},
};

export const skill = {
	//新服加强魏贾诩
	dcjianshu: {
		audio: "jianshu",
		enable: "phaseUse",
		usable: 1,
		filter(event, player) {
			return player.countCards("h", { color: "black" }) > 0;
		},
		filterTarget(card, player, target) {
			if (target == player) {
				return false;
			}
			if (ui.selected.targets.length) {
				return ui.selected.targets[0] != target && !ui.selected.targets[0].hasSkillTag("noCompareSource") && target.countCards("h") && !target.hasSkillTag("noCompareTarget");
			}
			return true;
		},
		targetprompt: ["发起者", "拼点目标"],
		filterCard: { color: "black" },
		discard: false,
		lose: false,
		delay: false,
		check(card) {
			if (_status.event.player.hp == 1) {
				return 8 - get.value(card);
			}
			return 6 - get.value(card);
		},
		selectTarget: 2,
		multitarget: true,
		async content(event, trigger, player) {
			const { cards, targets } = event;
			await player.give(cards, targets[0], "give");
			if (!targets[0].canCompare(targets[1])) {
				return;
			}
			const result = await targets[0].chooseToCompare(targets[1]).forResult();
			player.addTempSkill("dcjianshu_check", "phaseUseAfter");
			if (result.bool) {
				const cards1 = targets[0].getCards("he", function (card) {
					return lib.filter.cardDiscardable(card, targets[0], "dcjianshu");
				});
				if (cards1.length > 0) {
					await targets[0].discard(cards1.randomGet());
				}
				await targets[1].loseHp();
			} else if (result.tie) {
				await targets[0].loseHp();
				await targets[1].loseHp();
			} else {
				const cards2 = targets[1].getCards("he", function (card) {
					return lib.filter.cardDiscardable(card, targets[1], "dcjianshu");
				});
				if (cards2.length > 0) {
					await targets[1].discard(cards2.randomGet());
				}
				await targets[0].loseHp();
			}
		},
		subSkill: {
			check: {
				trigger: { global: "dieAfter" },
				charlotte: true,
				forced: true,
				popup: false,
				filter(event, player) {
					return event.getParent(3).name == "dcjianshu";
				},
				async content(event, trigger, player) {
					delete player.getStat("skill").dcjianshu;
				},
			},
		},
		ai: {
			expose: 0.4,
			order: 4,
			result: {
				target(player, target) {
					if (ui.selected.targets.length) {
						return -1;
					}
					return -0.5;
				},
			},
		},
	},
	dcyongdi: {
		audio: "yongdi",
		audioname: ["xinping"],
		limited: true,
		enable: "phaseUse",
		filterTarget(card, player, target) {
			return target.hasSex("male");
		},
		animationColor: "thunder",
		skillAnimation: "legend",
		async content(event, trigger, player) {
			player.awakenSkill(event.name);
			const target = event.target;
			if (target.isMinMaxHp() || target.isMinHp()) {
				await target.gainMaxHp();
				await target.recover();
			}
			if (target.isMinHandcard()) {
				await target.draw(Math.min(5, target.maxHp));
			}
			await game.delayx();
		},
		ai: {
			expose: 0.3,
			order: 1,
			result: {
				target(player, target) {
					var val = 0;
					var bool1 = !game.hasPlayer(current => current.maxHp < target.maxHp),
						bool2 = target.isMinHp(),
						bool3 = target.isMinHandcard();
					if (bool1) {
						val += 6.5;
					}
					if (bool2) {
						if (bool1) {
							target.maxHp++;
						}
						val += Math.max(0, get.recoverEffect(target, player, player));
						if (bool1) {
							target.maxHp--;
						}
					}
					if (bool3) {
						var num = Math.max(0, Math.min(5, target.maxHp + (bool1 ? 1 : 0)));
						val += 5 * num;
					}
					return val;
				},
			},
		},
	},
};

export const translate = {
	dc_sp_jiaxu: "新杀SP贾诩",
	dc_sp_jiaxu_prefix: "新杀SP",
	dcjianshu: "间书",
	dcjianshu_info: `出牌阶段限一次。你可以将一张黑色手牌交给一名其他角色，并选择另一名其他角色，你令前者与后者拼点。赢的角色随机弃置一张牌，没赢的角色失去1点体力。若有角色因此死亡，你令你此技能于此阶段发动的次数上限+1。`,
	dcyongdi: "拥嫡",
	dcyongdi_info: "限定技，出牌阶段，你可以选择一名男性角色，若其：体力上限或体力值最少，其加1点体力上限并回复1点体力；手牌数最少，其摸X张牌（X为其体力上限且至多为5）。",
};

export const characterTitle = {
	dc_sp_jiaxu: "料事如神",
};

export const rank = "bm";

export const rarity = "junk";
