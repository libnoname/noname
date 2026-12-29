import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	mengyou: {
		sex: "male",
		group: "qun",
		hp: 5,
		skills: ["manyi", "dcmanzhi"],
	},
};

export const skill = {
	//孟优
	dcmanzhi: {
		audio: 2,
		trigger: { player: ["phaseZhunbeiBegin", "phaseJieshuBegin"] },
		filter(event, player) {
			if (event.name == "phaseJieshu") {
				var del = 0;
				game.getGlobalHistory("changeHp", evt => {
					if (evt.player != player) {
						return;
					}
					for (var phase of lib.phaseName) {
						var evtx = evt.getParent(phase);
						if (evtx && evtx.name == phase) {
							del += evt.changedHp;
							break;
						}
					}
				});
				if (del != 0) {
					return false;
				}
			}
			return game.hasPlayer(current => {
				if (current == player) {
					return false;
				}
				return (!player.hasSkill("dcmanzhi_1") && current.countCards("he") >= 1) || (!player.hasSkill("dcmanzhi_2") && current.countCards("hej"));
			});
		},
		async cost(event, trigger, player) {
			const result = await player
				.chooseButtonTarget({
					createDialog: [
						`###${get.prompt(event.skill)}###<div class='text center'>你可以选择一项并选择一名其他角色…</div>`,
						[
							[
								["give", "令其交给你两张牌，然后其视为使用一张无距离限制的【杀】"],
								["gain", "你获得其区域内的至多两张牌，然后交给其等量的牌并摸一张牌"],
							],
							"textbutton",
						],
					],
					filterButton(button) {
						const player = get.player();
						const trigger = get.event().getTrigger();
						const chosen = [player.hasSkill("dcmanzhi_1"), player.hasSkill("dcmanzhi_2")];
						if (button.link === "give") {
							return game.hasPlayer(current => current != player && current.countCards("he") >= 2 && (!chosen[0] || trigger.name == "phaseZhunbei"));
						}
						return game.hasPlayer(current => current != player && current.hasCards("hej") && (!chosen[1] || trigger.name == "phaseZhunbei"));
					},
					filterTarget(card, player, target) {
						if (!ui.selected.buttons.length || player == target) {
							return false;
						}
						const trigger = get.event().getTrigger();
						const chosen = [player.hasSkill("dcmanzhi_1"), player.hasSkill("dcmanzhi_2")];
						const link = ui.selected.buttons[0].link;
						if (link === "give") {
							return target.countCards("he") >= 2 && (!chosen[0] || trigger.name == "phaseZhunbei");
						}
						return target.hasCards("hej") && (!chosen[1] || trigger.name == "phaseZhunbei");
					},
					ai1(button) {
						const player = get.player();
						const link = button.link;
						const trigger = get.event().getTrigger();
						if (link == "gain") {
							if (trigger.name == "phaseZhunbei" && !player.hasShan() && !game.hasPlayer(current => current != player && current.countCards("he") >= 2 && get.attitude(player, current) > 0)) {
								return 2.5;
							}
							return 1.5;
						} else {
							if (
								game.hasPlayer(current => {
									const att = get.attitude(player, current);
									return att > 0 && current.getUseValue({ name: "sha" }, false) > 5 && current.countCards("he") >= 4;
								})
							) {
								return 2;
							}
							if (player.hasShan() || player.getHp() >= 2) {
								return 1;
							}
							return 0;
						}
					},
					ai2(target) {
						const player = get.player();
						const trigger = get.event().getTrigger();
						const link = ui.selected.buttons[0].link;
						const att = get.attitude(player, target);
						if (link == "give") {
							if (att > 0 && target.getUseValue({ name: "sha" }, false) > 5 && target.countCards("he") >= 4) {
								return 2;
							}
							if (att < 0 && (target.getUseValue({ name: "jiu" }, false) <= 5 || player.getHp() >= 2)) {
								return 1;
							}
						}
						return 1 - att;
					},
				})
				.forResult();
			event.result = {
				bool: result.bool,
				targets: result.targets,
				cost_data: result.links,
			};
		},
		async content(event, trigger, player) {
			const target = event.targets[0];
			if (event.cost_data[0] == "give") {
				player.addTempSkill("dcmanzhi_1");
				const num = Math.min(2, target.countCards("he"));
				if (!num) {
					return;
				}
				const result = await target.chooseToGive(player, "he", true, num, `蛮智：请交给${get.translation(player)}${get.cnNumber(num)}张牌`).forResult();
				if (!result?.bool) {
					return;
				}
				await target.chooseUseTarget("sha", true, "nodistance");
			} else {
				player.addTempSkill("dcmanzhi_2");
				let result = await player.gainPlayerCard(target, "hej", [1, 2], true).forResult();
				if (!result?.bool || !target.isIn()) {
					return;
				}
				const num = result.cards.length;
				const hs = player.getCards("he");
				if (!hs.length) {
					return;
				}
				result = await player.chooseToGive(target, "he", true, num, `交给${get.translation(target)}${get.cnNumber(num)}张牌`).forResult();
				if (result?.bool) {
					await player.draw();
				}
			}
		},
		subSkill: {
			1: { charlotte: true },
			2: { charlotte: true },
		},
	},
};

export const translate = {
	mengyou: "孟优",
	dcmanzhi: "蛮智",
	dcmanzhi_info: "①准备阶段，你可以选择一名其他角色并选择一项：1.令其交给你两张牌，然后其视为使用一张无距离限制的【杀】；2.获得其区域内至多两张牌，然后交给其等量的牌并摸一张牌。②结束阶段，若你的体力值与本回合准备阶段时的体力值相等，你可以执行你未于本回合执行过的〖蛮智①〗的分支。",
	"#dcmanzhi1": "吾有蛮勇可攻，亦有蛮智可御。",
	"#dcmanzhi2": "远交近攻之法，怎可不为我所用。",
	"#mengyou:die": "大哥，诸葛亮又打来了……",
	"#manyi_mengyou1": "我辈蛮夷久居荒野，岂为兽虫所伤。",
	"#manyi_mengyou2": "我乃蛮王孟获之弟，谁敢伤我！",
};

export const characterTitle = {
	mengyou: "蛮杰陷谋",
};

export const characterIntro = {
	mengyou: "孟优，《三国演义》里的人物，南蛮王孟获之弟。与诸葛亮的南征军交战，向败战的兄长推荐朵思大王，劝兄长借助朵思之力与蜀汉军对抗。后来与兄长一起发誓归顺蜀汉。",
};

export const rank = "am";

export const rarity = "epic";
