import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	key_umi: {
		sex: "female",
		group: "key",
		hp: 3,
		skills: ["umi_chaofan", "umi_lunhui", "umi_qihuan"],
		names: "鹰原|羽未",
	},
};

export const skill = {
	//鹰原羽未
	umi_chaofan: {
		enable: "phaseUse",
		usable: 1,
		selectCard: 2,
		complexCard: true,
		filter(summer, umi) {
			return umi.countCards("h") > 1;
		},
		check(ingredient) {
			return 7 - get.value(ingredient);
		},
		filterCard(ingredient) {
			if (ui.selected.cards.length) {
				return get.suit(ingredient) != get.suit(ui.selected.cards[0]);
			}
			return true;
		},
		line: { color: [251, 193, 217] },
		filterTarget: lib.filter.notMe,
		async content(event, trigger, player) {
			const { target } = event;
			await player.draw();
			if (player.hp > 2) {
				await target.recover();
			} else if (player.hp == 2) {
				await target.draw(2);
			} else {
				await target.damage("fire", "nosource");
			}
		},
		ai: {
			order: 2,
			result: {
				target(umi, takahara) {
					if (umi.hp > 2 && takahara.isDamaged()) {
						return 2.2;
					}
					if (umi.hp == 2 && !takahara.hasSkillTag("nogain")) {
						return 2;
					}
					if (umi.hp < 2) {
						return get.damageEffect(takahara, umi, umi, "fire");
					}
				},
			},
		},
	},
	umi_lunhui: {
		trigger: { global: "phaseAfter" },
		filter(summer, umi) {
			if (get.itemtype(umi.getStorage("umi_shiroha")) === "player") {
				return false;
			}
			return summer.player != umi && umi.countCards("h") < umi.hp;
		},
		line: { color: [251, 193, 217] },
		logTarget: "player",
		charlotte: true,
		async content(event, trigger, player) {
			await player.loseHp();
			await player.draw(2);
			player.insertPhase();
			player.storage.umi_shiroha = trigger.player;
			player.addTempSkill("umi_shiroha", { player: "phaseAfter" });
		},
	},
	umi_shiroha: {
		mark: "character",
		intro: {
			content: "到$的距离视为1",
		},
		onremove: true,
		charlotte: true,
		mod: {
			globalFrom(umi, shiroha) {
				if (umi.storage.umi_shiroha == shiroha) {
					return -Infinity;
				}
			},
		},
	},
	umi_qihuan: {
		forceunique: true,
		enable: "chooseToUse",
		filter(summer, umi) {
			return summer.type == "dying" && umi.isDying() && [umi.name1, umi.name2].includes("key_umi");
		},
		limited: true,
		skillAnimation: true,
		charlotte: true,
		animationColor: "key",
		async content(event, trigger, player) {
			player.awakenSkill(event.name);
			player.reinitCharacter("key_umi", "key_umi2", false);
			player.recover(game.countGroup() || 1);
			if (!game.dead.length) {
				event.finish();
				return;
			}
			const chara = [];
			const skills = [];
			for (const dead of game.dead) {
				const skill = [];
				if (dead.name && lib.character[dead.name]) skill.addArray(lib.character[dead.name][3]);
				if (dead.name2 && lib.character[dead.name2]) skill.addArray(lib.character[dead.name2][3]);
				if (skill.length) {
					chara.push(dead);
					skills.push(skill);
				}
			}
			if (!chara.length) {
				event.finish();
				return;
			}
			const chosen = [];
			for (let i = 0; i < 2; i++) {
				const next = player.chooseTarget("是否获得一名已死亡角色的一个技能？");
				next.set("chara", chara);
				next.set("skills", skills);
				next.set("chosen", chosen);
				next.set("filterTarget", (card, player, target) => {
					if (target.isAlive()) return false;
					const evt = _status.event;
					if (!evt.chosen.length) return true;
					const skills = evt.skills[evt.chara.indexOf(target)];
					if (skills.length == 1 && skills[0] == evt.chosen[0]) return false;
					return true;
				});
				next.set("deadTarget", true);
				next.set("ai", () => Math.random());
				const charaResult = await next.forResult();
				if (!charaResult.bool) {
					event.finish();
					return;
				}
				const selectedChara = charaResult.targets[0];
				selectedChara.line(player, { color: [251, 193, 217] });
				const skillList = skills[chara.indexOf(selectedChara)];
				skillList.removeArray(chosen);
				const skillResult = await player.chooseControl(skillList).set("prompt", "选择获得一个技能").forResult();
				player.addSkills(skillResult.control);
				chosen.push(skillResult.control);
			}
		},
		ai: {
			order: 10,
			save: true,
			skillTagFilter(player, tag, target) {
				return player == target;
			},
			result: { player: 1 },
		},
	},
};

export const translate = {
	key_umi: "加藤うみ",
	umi_chaofan: "炒饭",
	umi_chaofan_info: "出牌阶段限一次，你可以弃置两张花色不同的手牌并选择一名其他角色。你摸一张牌，若你的体力值：大于2，目标角色回复1点体力；等于2，目标角色摸两张牌；小于2，目标角色受到1点无来源且对应渠道为这两张牌的火焰伤害。",
	umi_lunhui: "轮回",
	umi_lunhui_info: "异能技，一名其他角色的回合结束时，若你的手牌数小于体力值，则你可以失去1点体力。若如此做，你摸两张牌并进行一个额外回合，且你于此回合内计算与此角色的距离视为1。",
	umi_lunhui_append: `<span style="font-family:yuanli">异能技：带有Charlotte标签，带有该标签的技能不受【技能失效】效果以及【技能失去】效果的影响</span>`,
	umi_shiroha: "轮回 - 延时效果",
	umi_qihuan: "七幻",
	umi_qihuan_info: "异能技，限定技，当你处于濒死状态时，你可以移去此武将牌。若如此做，你回复X点体力（X为场上势力数）。然后，你可获得场上已死亡角色武将牌上的至多两个技能。",
	umi_qihuan_append: `<span style="font-family:yuanli">异能技：带有Charlotte标签，带有该标签的技能不受【技能失效】效果以及【技能失去】效果的影响</span>`,
};

export const rank = "a";

export const rarity = "legend";
