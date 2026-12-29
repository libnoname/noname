import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	dc_sb_caohong: {
		sex: "male",
		group: "wei",
		hp: 4,
		skills: ["dcsbyingjia", "dcsbxianju"],
	},
};

export const skill = {
	//谋曹洪
	dcsbyingjia: {
		audio: 2,
		trigger: { player: "useCardAfter" },
		forced: true,
		filter(event, player) {
			return lib.skill.dcsbyingjia.logTarget(event, player).length;
		},
		logTarget(event, player) {
			return event.targets?.filter(target => target !== player);
		},
		async content(event, trigger, player) {
			const targets = event.targets.filter(target => get.distance(player, target) !== 1).sortBySeat();
			player.addTempSkill("dcsbyingjia_distance");
			player.markAuto("dcsbyingjia_distance", targets);
			if (!game.hasPlayer(target => target !== player && get.distance(player, target) !== 1)) {
				if (
					!game.hasPlayer(target => {
						return target !== player && target.countCards("h") && !player.getStorage("dcsbyingjia_used").includes(target);
					})
				) {
					return;
				}
				const result = await player
					.chooseTarget(`迎驾：你可以获得一名其他角色所有手牌，然后交给其等量张牌`, (card, player, target) => {
						return player !== target && target.countCards("h") && !player.getStorage("dcsbyingjia_used").includes(target);
					})
					.set("ai", target => -get.attitude(get.player(), target) * target.countCards("h"))
					.forResult();
				if (result?.bool && result?.targets?.length) {
					const target = result.targets[0];
					player.line(target);
					player.addTempSkill("dcsbyingjia_used");
					player.markAuto("dcsbyingjia_used", target);
					const cards = target.getGainableCards(player, "h");
					if (!cards.length) {
						return;
					}
					await player.gain(cards, target, "giveAuto", "bySelf");
					if (player.countCards("he")) {
						await player.chooseToGive(target, cards.length, true, "he");
					}
				}
			}
		},
		subSkill: {
			used: {
				onremove: true,
				charlotte: true,
			},
			distance: {
				onremove: true,
				charlotte: true,
				mark: true,
				intro: { content: "本回合你计算与 $ 的距离为1" },
				mod: {
					globalFrom(from, to) {
						if (from.getStorage("dcsbyingjia_distance").includes(to)) {
							return -Infinity;
						}
					},
				},
			},
		},
	},
	dcsbxianju: {
		audio: 2,
		enable: "phaseUse",
		usable: 1,
		manualConfirm: true,
		filter(event, player) {
			return game.hasPlayer(target => target !== player && target.inRangeOf(player) && target.countGainableCards(player, "he"));
		},
		filterTarget(card, player, target) {
			return target !== player && target.inRangeOf(player);
		},
		selectTarget: -1,
		multiline: true,
		multitarget: true,
		async content(event, trigger, player) {
			await player.gainMultiple(event.targets, "he");
			player
				.when("phaseUseEnd")
				.filter(evt => evt === event.getParent("phaseUse"))
				.step(async (event, trigger, player) => {
					const num = game.countPlayer(target => target !== player && !target.inRangeOf(player));
					if (!num) {
						return;
					}
					if (player.countDiscardableCards(player, "he")) {
						await player.chooseToDiscard(num, "he", true);
					}
				});
		},
		ai: {
			order: 2,
			result: {
				player: 1,
				target: -1,
			},
		},
	},
};

export const translate = {
	dc_sb_caohong: "新杀谋曹洪",
	dc_sb_caohong_prefix: "新杀谋",
	dcsbyingjia: "迎驾",
	dcsbyingjia_info: "锁定技，你对其他角色使用牌后，本回合你计算与其距离为1，然后若你与所有其他角色距离均为1，可获得一名其他角色所有手牌，然后交给其等量的牌（每名角色每回合限一次）。",
	dcsbxianju: "险拒",
	dcsbxianju_info: "出牌阶段限一次，你可获得攻击范围内所有角色各一张牌，若如此做，出牌阶段结束时，你弃置等同于攻击范围外角色数的牌。",
	"#dcsbyingjia1": "洪奉兖州牧将令，迎陛下于许昌。",
	"#dcsbyingjia2": "吾兄不忍天子蒙尘，已扫榻相待。",
	"#dcsbxianju1": "董承、萇奴！尔等这是何意！",
	"#dcsbxianju2": "扶天子、却忠良，匹夫与李郭何异！",
	"#dc_sb_caohong:die": "董承，这仇便结下了！",
};

export const characterTitle = {
	dc_sb_caohong: "奉令西迎",
};
