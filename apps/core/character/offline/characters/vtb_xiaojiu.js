import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	vtb_xiaojiu: {
		sex: "female",
		group: "qun",
		hp: 4,
		skills: ["vtbmeiniang", "vtbyaoli"],
		names: "null|酒",
	},
};

export const skill = {
	vtbmeiniang: {
		audio: 1,
		trigger: { global: "phaseUseBegin" },
		filter(event, player) {
			return event.player !== player;
		},
		check(event, player) {
			return get.attitude(player, event.player) > 0 && event.player.getUseValue("jiu") >= 0;
		},
		logTarget: "player",
		async content(event, trigger, player) {
			await trigger.player.chooseUseTarget({
				card: { name: "jiu", isCard: true },
				forced: true,
				addCount: false,
			});
		},
	},
	vtbyaoli: {
		audio: 1,
		trigger: { global: "useCardAfter" },
		filter(event, player) {
			return event.card.name === "jiu" && event.player !== player && event.player.isPhaseUsing();
		},
		logTarget: "player",
		check(event, player) {
			return get.attitude(player, event.player) > 0;
		},
		async content(event, trigger, player) {
			trigger.player.addTempSkill(`${event.name}_effect`);
			trigger.player.addMark(`${event.name}_effect`, 1, false);
		},
		ai: { expose: 0.15 },
		subSkill: {
			effect: {
				audio: "vtbyaoli",
				charlotte: true,
				trigger: { player: "useCard2" },
				forced: true,
				onremove: true,
				direct: true,
				filter(event, player) {
					return event.card.name === "sha" && player.countMark("vtbyaoli_effect") > 0;
				},
				async content(event, trigger, player) {
					trigger.directHit.addArray(game.filterPlayer());
					const num = player.countMark(event.name);
					player.removeSkill(event.name);
					const targets = game.filterPlayer(current => !trigger.targets.includes(current) && lib.filter.targetEnabled2(trigger.card, player, current));
					if (!targets.length) {
						return;
					}
					const result = await player
						.chooseTarget({
							prompt: `媱丽：是否为${get.translation(trigger.card)}额外指定${num > 1 ? "至多" : ""}${get.cnNumber(num)}个目标？`,
							selectTarget: num === 1 ? 1 : [1, num],
							filterTarget: (_card, player, target) => !get.event().sourcex.includes(target) && player.canUse(get.event().card, target),
							ai: target => {
								const { player, card } = get.event();
								return get.effect(target, card, player, player);
							},
						})
						.set("sourcex", trigger.targets)
						.set("card", trigger.card)
						.forResult();
					if (!result.targets?.length) {
						return;
					}
					if (!event.isMine() && !event.isOnline()) {
						await game.delayx();
					}
					player.logSkill(event.name, result.targets);
					trigger.targets.addArray(result.targets);
				},
				marktext: "媱",
				intro: { content: "下一张【杀】不可被响应且可以额外指定&个目标" },
				ai: {
					directHit_ai: true,
					skillTagFilter(player, tag, arg) {
						return arg?.card?.name === "sha";
					},
				},
			},
		},
	},
};

export const translate = {
	vtb_xiaojiu: "小酒",
	vtbmeiniang: "美酿",
	vtbmeiniang_info: "其他角色的出牌阶段开始时，你可以令其视为使用一张无次数限制且不计入次数的【酒】。",
	vtbyaoli: "媱丽",
	vtbyaoli_info: "其他角色于其出牌阶段内使用【酒】后，你可以令其于本回合内使用的下一张【杀】不能被响应且可以额外指定一个目标。",
	"#vtbmeiniang1": "桨醇轻启，酒香富裕。",
	"#vtbyaoli1": "酾酒临江,慷慨而旋。",
	"#vtb_xiaojiu:die": "呜呜……你欺负人家！",
};

export const characterTitle = {
	vtb_xiaojiu: "虚拟偶像",
};

export const rank = "a";

export const rarity = "legend";
