import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	moqiongshu: {
		sex: "female",
		group: "wei",
		hp: 3,
		skills: ["dcwanchan", "dcjiangzhi"],
	},
};

export const skill = {
	//莫琼树
	dcwanchan: {
		audio: 2,
		enable: "phaseUse",
		usable: 1,
		filterTarget: true,
		async content(event, trigger, player) {
			const { target } = event;
			const num = Math.min(get.distance(player, target), 3);
			if (num > 0) {
				await target.draw(num);
			}
			target
				.when({ player: "useCard" })
				.filter(
					evt =>
						evt.getParent(2) === event &&
						game.hasPlayer(current => {
							if (evt.targets.includes(current) || !lib.filter.targetEnabled2(evt.card, evt.player, current)) {
								return false;
							}
							return evt.targets.some(target => [target.getPrevious(), target.getNext()].includes(current));
						})
				)
				.step(async (event, trigger, player) => {
					const targets = game.filterPlayer(current => {
						if (trigger.targets.includes(current) || !lib.filter.targetEnabled2(trigger.card, trigger.player, current)) {
							return false;
						}
						return trigger.targets.some(target => [target.getPrevious(), target.getNext()].includes(current));
					});
					if (targets.length) {
						trigger.player.line(targets, "green");
						trigger.targets.addArray(targets);
						game.log(targets, "也成为了", trigger.card, "的目标");
					}
				});
			await target
				.chooseToUse(function (card, player, event) {
					if (!["basic", "trick"].includes(get.type(card))) {
						return false;
					}
					return lib.filter.filterCard.apply(this, arguments);
				}, "宛蝉：是否使用一张基本牌或普通锦囊牌？")
				.set("targetRequired", true)
				.set("complexSelect", true)
				.set("filterTarget", function (card, player, target) {
					return lib.filter.targetEnabled.apply(this, arguments);
				})
				.set("addCount", false);
		},
		ai: {
			order(item, player) {
				if (game.hasPlayer(current => get.distance(player, current) && get.attitude(player, current) > 0) || player.hasCard(card => ["basic", "trick"].includes(get.type(card)) && player.hasValueTarget(card, false, false), "hs")) {
					return 10;
				}
				return 0.001;
			},
			result: {
				target(player, target) {
					const num = Math.min(get.distance(player, target), 3);
					const eff = get.effect(target, { name: "draw" }, player, player) * num;
					if (player === target && target.hasCard(card => ["basic", "trick"].includes(get.type(card)) && player.hasValueTarget(card, false, false), "hs")) {
						return 1;
					}
					return Math.max(0, eff) * Math.sqrt(target.countCards("h") + 1);
				},
			},
		},
	},
	dcjiangzhi: {
		audio: 2,
		trigger: { target: "useCardToTargeted" },
		filter(event, player) {
			const { card, targets } = event;
			if (!["basic", "trick"].includes(get.type(card))) {
				return false;
			}
			return targets?.length > 1;
		},
		frequent: true,
		async content(event, trigger, player) {
			const judgeEvent = player.judge(card => {
				if (["red", "black"].includes(get.color(card))) {
					return 1.5;
				}
				return -1.5;
			});
			judgeEvent.judge2 = result => result.bool;
			const { color, judge } = await judgeEvent.forResult();
			if (judge < 0) {
				return;
			}
			const targetsx = game.filterPlayer(current => current !== player && current.countDiscardableCards(player, "he"));
			if (color === "red") {
				await player.draw(3);
			} else if (color === "black" && targetsx.length) {
				const result = await player
					.chooseTarget(`选择一名角色弃置其至多两张牌`, (card, player, target) => {
						return get.event().targetsx.includes(target);
					})
					.set("ai", target => {
						const player = get.player();
						return get.effect(target, { name: "guohe_copy2" }, player, player);
					})
					.set("targetsx", targetsx)
					.forResult();
				if (result?.targets?.length) {
					await player.discardPlayerCard(result.targets[0], "he", true, [1, 2]);
				}
			}
		},
	},
};

export const translate = {
	moqiongshu: "莫琼树",
	dcwanchan: "宛蝉",
	dcwanchan_info: " 出牌阶段限一次。你可以选择一名角色，令其摸X张牌（X为你与其的距离且至多为3），然后其可以使用一张基本牌或普通锦囊牌（无距离和次数限制），且此牌目标的相邻角色也成为此牌目标。",
	dcjiangzhi: "绛脂",
	dcjiangzhi_info: "当你成为基本牌或普通锦囊牌的目标后，若你不是唯一目标，你可以判定。若结果为：红色，你摸三张牌；黑色，你弃置一名其他角色至多两张牌。",
	"#dcwanchan1": "发如蝉翼轻扬，君王如何不偏爱？",
	"#dcwanchan2": "轻挽云鬓，可栖玉蝉。",
	"#dcjiangzhi1": "肌如凝脂，宛若晨露微沾之蕊。",
	"#dcjiangzhi2": "镜中容颜，肤白胜雪，可胜瑶池仙子否？",
	"#moqiongshu:die": "昔日桃花面，今朝已泛黄。",
};

export const characterTitle = {
	moqiongshu: "琼黛鬓墨雪",
};

export const characterIntro = {
	moqiongshu: "莫琼树，是魏文帝曹丕宫人。莫琼树会梳理一种与众不同的“蝉鬓”发型，即将面颊两旁近耳头的头发梳成薄而翘起的形状。“望之缥缈如蝉翼”，如丝如缎，若天女下凡，令人遐想，宫中的其他女性争相仿效她的发型。",
};

export const rank = "bp";

export const rarity = "rare";
