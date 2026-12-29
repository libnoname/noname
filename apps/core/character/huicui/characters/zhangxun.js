import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	zhangxun: {
		sex: "male",
		group: "qun",
		hp: 4,
		skills: ["suizheng"],
	},
};

export const skill = {
	//张勋
	suizheng: {
		audio: 2,
		trigger: { player: "phaseJieshuBegin" },
		async cost(event, trigger, player) {
			event.result = await player
				.chooseTarget(get.prompt(event.skill), "令一名角色下回合内获得〖随征〗效果")
				.set("ai", target => {
					const player = get.player();
					const attitude = get.attitude(player, target);
					if (target.hasJudge("lebu")) {
						return attitude / 2;
					}
					return attitude * get.threaten(target) * Math.sqrt(2 + (player === target ? player.countCards("h", "sha") * 2 : target.countCards("h")));
				})
				.forResult();
		},
		async content(event, trigger, player) {
			const target = event.targets[0];
			target.addMark("suizheng_effect", 2, false);
			target.markAuto("suizheng_source", [player]);
			target.addTempSkill("suizheng_effect", {
				player: player === target ? "phaseJieshuBefore" : "phaseAfter",
			});
		},
		subSkill: {
			effect: {
				audio: "suizheng",
				charlotte: true,
				mod: {
					targetInRange(card) {
						if (card.name == "sha") {
							return true;
						}
					},
					cardUsable(card, player, num) {
						if (card.name == "sha") {
							return num + player.countMark("suizheng_effect");
						}
					},
				},
				trigger: { player: "phaseUseEnd" },
				forced: true,
				popup: false,
				filter(event, player) {
					const list = player.getStorage("suizheng_source");
					if (!list.some(current => current.isIn())) {
						return false;
					}
					return player.hasHistory("sourceDamage", evt => {
						return evt.player.isIn() && evt.getParent("phaseUse") == event;
					});
				},
				async content(event, trigger, player) {
					const targets = player.getStorage("suizheng_source").slice(0).sortBySeat();
					event.targets = targets;
					for (const target of targets) {
						if (!target.isIn()) {
							continue;
						}
						const list = player
							.getHistory("sourceDamage", evt => {
								return evt.player.isIn() && evt.getParent("phaseUse") == trigger && target.canUse({ name: "sha", isCard: true }, evt.player, false);
							})
							.map(evt => evt.player)
							.toUniqued();
						if (!list.length) {
							continue;
						}
						const result = await target
							.chooseTarget("随征：是否对一名角色使用【杀】？", (card, player, target) => {
								return get.event().targets.includes(target);
							})
							.set("targets", list)
							.set("ai", target => {
								const player = get.player();
								return get.effect(target, { name: "sha" }, player, player);
							})
							.forResult();
						if (result?.bool) {
							await target.useCard({ name: "sha", isCard: true }, result.targets[0], false);
						}
					}
				},
				onremove(player) {
					delete player.storage.suizheng_effect;
					delete player.storage.suizheng_source;
				},
				intro: { content: `使用【杀】无距离限制且次数上限+#` },
			},
		},
	},
};

export const translate = {
	zhangxun: "张勋",
	suizheng: "随征",
	suizheng_info: "结束阶段，你可以选择一名角色Ａ，获得如下效果直到其下回合结束：①Ａ于下回合出牌阶段内使用【杀】的次数上限+2且无距离限制；②Ａ下回合的出牌阶段结束时，你可以选择一名此阶段内受到过Ａ造成的伤害的角色Ｂ，视为对Ｂ使用一张【杀】。",
	"#suizheng1": "屡屡随征，战皆告捷。",
	"#suizheng2": "将勇兵强，大举出征！",
	"#zhangxun:die": "此役，死伤甚重……",
};

export const characterTitle = {
	zhangxun: "仲家将军",
};

export const characterIntro = {
	zhangxun: "张勋，东汉末年军阀袁术帐下大将，袁术称帝后受封大将军。初平四年（公元193年），袁术引兵入陈留，被曹操、袁绍合力击败，逃至雍丘。后入九江，杀死扬州刺史陈温而自领之，并任命张勋、桥蕤为大将。时孙策依附于袁术，被表为怀义校尉，张勋对其倾心敬服。袁术称帝后，任命张勋为大将军，攻打吕布，大败而还。其后曹操又以袁术称帝为名南下进攻，袁术闻之大惊，即走度淮，留张勋、桥蕤守蕲阳以拒曹。曹操破其军，斩桥蕤，张勋退走。建安四年（公元199年），袁术病死，张勋率残军欲南投孙策，途中被袁术旧部刘勋俘虏，其后下落不明。",
};

export const rank = "b";

export const rarity = "rare";
