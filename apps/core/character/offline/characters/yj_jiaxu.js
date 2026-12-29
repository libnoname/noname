import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	yj_jiaxu: {
		sex: "male",
		group: "wei",
		hp: 3,
		skills: ["yjzhenlve", "yjjianshu", "yjyongdi"],
	},
};

export const skill = {
	//用间篇豪华版盒子贾诩
	yjzhenlve: {
		audio: "zhenlue",
		inherit: "zhenlue",
		async content(event, trigger, player) {
			trigger.directHit.addArray(game.players);
		},
	},
	yjjianshu: {
		audio: "jianshu",
		enable: "phaseUse",
		usable: 1,
		filter(event, player) {
			return player.hasCards("h");
		},
		filterTarget(card, player, target) {
			if (!ui.selected.targets.length) {
				return target !== player;
			}
			const firstTarget = ui.selected.targets[0];
			return target !== player && firstTarget !== target && !firstTarget.hasSkillTag("noCompareSource") && target.hasCards("h") && !target.hasSkillTag("noCompareTarget");
		},
		filterCard: true,
		discard: false,
		lose: false,
		delay: false,
		check(card) {
			if (_status.event.player.hp === 1) {
				return 8 - get.value(card);
			}
			return 6 - get.value(card);
		},
		selectTarget: 2,
		targetprompt: ["发起者", "拼点对象"],
		multitarget: true,
		async content(event, trigger, player) {
			const cards = event.cards;
			const firstTarget = event.targets[0];
			const secondTarget = event.targets[1];
			await player.give(cards, firstTarget, true);
			if (!firstTarget.canCompare(secondTarget)) {
				return;
			}
			const result = await firstTarget.chooseToCompare(secondTarget).forResult();
			if (result.tie) {
				await firstTarget.loseHp();
				await secondTarget.loseHp();
				return;
			}
			const loser = result.bool ? secondTarget : firstTarget;
			await loser.loseHp();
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
	yjyongdi: {
		audio: "yongdi",
		limited: true,
		trigger: { player: "phaseZhunbeiBegin" },
		animationColor: "thunder",
		skillAnimation: "legend",
		async cost(event, trigger, player) {
			event.result = await player
				.chooseTarget({
					prompt: get.prompt2(event.skill),
					filterTarget: (card, player, target) => target.hasSex("male") || target.name === "key_yuri",
					ai: target => {
						if (!_status.event.goon) {
							return 0;
						}
						const currentPlayer = _status.event.player;
						const attitude = get.attitude(currentPlayer, target);
						if (attitude <= 1) {
							return 0;
						}
						const mode = get.mode();
						if (mode === "identity" || (mode === "versus" && _status.mode === "four")) {
							const hasZhuSkill = target.getStockSkills(true, true).some(skill => {
								if (target.hasSkill(skill)) {
									return false;
								}
								const info = get.info(skill);
								return info && info.zhuSkill;
							});
							if (hasZhuSkill) {
								return attitude * 2;
							}
						}
						return attitude;
					},
				})
				.set("goon", !player.hasUnknown(Math.round(game.players.length / 4 - 0.2)))
				.forResult();
		},
		async content(event, trigger, player) {
			player.awakenSkill(event.name);
			const target = event.targets[0];
			const mode = get.mode();
			if (player !== target && (mode !== "identity" || player.identity !== "nei")) {
				player.addExpose(0.3);
			}
			await target.gainMaxHp({ forced: true });
			await target.recover();
			if (mode === "identity" || (mode === "versus" && _status.mode === "four") || mode === "doudizhu") {
				const skills = target.getStockSkills(true, true).filter(skill => {
					if (target.hasSkill(skill)) {
						return false;
					}
					const info = get.info(skill);
					return info && info.zhuSkill;
				});
				if (skills.length) {
					await target.addSkills(skills);
				}
			}
		},
	},
};

export const translate = {
	yj_jiaxu: "用间贾诩",
	yj_jiaxu_prefix: "用间",
	yjzhenlve: "缜略",
	yjzhenlve_info: "锁定技。①你使用的普通锦囊牌不能被响应。②你不能成为延时锦囊牌的目标。",
	yjjianshu: "间书",
	yjjianshu_info: "出牌阶段限一次。你可以将一张手牌交给一名其他角色，令其与你选择的另一名其他角色拼点，没赢的角色失去1点体力。",
	yjyongdi: "拥嫡",
	yjyongdi_info: "限定技，准备阶段，你可以令一名男性角色加1点体力上限并回复1点体力，然后若其武将牌上有主公技且其不为主公，其获得此主公技。",
};

export const characterTitle = {
	yj_jiaxu: "良平之才",
};

export const rank = "c";

export const rarity = "junk";
