import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	mb_mengda: {
		sex: "male",
		group: "qun",
		hp: 4,
		skills: ["mbjili", "mbshishu"],
	},
};

export const skill = {
	//手杀孟达
	mbjili: {
		audio: 9,
		logAudio: () => ["mbjili1.mp3", "mbjili2.mp3"],
		trigger: {
			global: "phaseBegin",
		},
		filter(event, player) {
			return player.inRange(event.player) && player.getStorage("mbjili").length < 3;
		},
		async cost(event, trigger, player) {
			const list = [0, 1, 2].filter(num => !player.getStorage("mbjili").includes(num));
			list.add("cancel2");
			const result = await player
				.chooseControl(list)
				.set("prompt", get.prompt2(event.skill, trigger.player))
				.set("ai", () => {
					const player = get.player(),
						target = get.event().getTrigger().player;
					if (get.attitude(player, target) > 0) {
						return "cancel2";
					}
					return [0, 1, 2].filter(num => !player.getStorage("mbjili").includes(num)).randomGet();
				})
				.forResult();
			event.result = {
				bool: result.control != "cancel2",
				cost_data: result.control,
				targets: [trigger.player],
			};
		},
		async content(event, trigger, player) {
			const num = event.cost_data;
			player.markAuto(event.name, num);
			player.addTempSkill("mbjili_used", "roundStart");
			if (!trigger.mbjili) {
				trigger.set("mbjili", {});
			}
			//trigger.mbjili[player.playerid] = num;
			player.addTempSkill("mbjili_effect");
			player.setStorage("mbjili_effect", [num, event.targets[0]]);
		},
		subSkill: {
			effect: {
				audio: "mbjili",
				trigger: {
					global: "phaseJieshuBegin",
				},
				charlotte: true,
				onremove: true,
				forced: true,
				locked: false,
				filter(event, player) {
					/*const evt = event.getParent("phase", true);
					return typeof evt?.mbjili?.[player.playerid] == "number";*/
					const storage = player.getStorage("mbjili_effect");
					return typeof storage[0] == "number" && storage[1] == event.player;
				},
				logAudio(event, player) {
					//logAudio客机自己跑没法获取history的
					/*const evt = event.getParent("phase", true),
						num = evt.mbjili[player.playerid],*/
					const storage = player.getStorage("mbjili_effect");
					const target = storage[1],
						num = storage[0],
						count = target.getHistory("useCard", evt => evt?.targets?.includes(player))?.length;
					if (count < num) {
						return ["mbjili7.mp3", "mbjili8.mp3", "mbjili9.mp3"];
					}
					if (count > num) {
						return ["mbjili5.mp3", "mbjili6.mp3"];
					}
					return ["mbjili3.mp3", "mbjili4.mp3"];
				},
				logTarget: "player",
				async content(event, trigger, player) {
					/*const evt = trigger.getParent("phase", true),
						num = evt.mbjili[player.playerid],*/
					const storage = player.getStorage(event.name);
					const target = storage[1],
						num = storage[0],
						count = target.getHistory("useCard", evt => evt?.targets?.includes(player)).length;
					if (count < num) {
						if (num < 4) {
							await player.draw(4 - num);
						}
					} else if (count == num) {
						if (num > 0 && player.countCards("he")) {
							await player.chooseToGive(target, num, true, "he");
						}
					} else {
						const card = { name: "sha", isCard: true };
						if (player.canUse(card, target, false)) {
							const { bool } = await player
								.chooseBool("积戾", `是否对${get.translation(target)}视为使用一张杀？`)
								.set("choice", get.effect(target, card, player, player) > 0)
								.forResult();
							if (bool) {
								await player.useCard(card, target, false);
							}
						}
					}
				},
			},
			used: {
				charlotte: true,
				onremove(player) {
					player.setStorage("mbjili", []);
				},
			},
		},
	},
	mbshishu: {
		audio: 2,
		trigger: {
			global: ["gainAfter", "loseAsyncAfter"],
		},
		filter(event, player) {
			if (event.name != "gain" && event.type != "gain") {
				return false;
			}
			const cards = event.getl(player)?.cards2;
			if (!cards.length) {
				return false;
			}
			return game.hasPlayer(current => {
				if (current == player || current != _status.currentPhase) {
					return false;
				}
				const cardsx = event.getg(current);
				return cardsx.some(card => cards.includes(card));
			});
		},
		logTarget(event, player) {
			const cards = event.getl(player)?.cards2;
			return game.filterPlayer(current => {
				if (current == player || current != _status.currentPhase) {
					return false;
				}
				const cardsx = event.getg(current);
				return cardsx.some(card => cards.includes(card));
			});
		},
		forced: true,
		async content(event, trigger, player) {
			for (const target of event.targets) {
				const cards = trigger.getg(target).filter(card => trigger.getl(player).cards2.includes(card));
				const result = await target
					.chooseToGive(player, "he")
					.set("prompt", "恃术")
					.set("prompt2", `交给${get.translation(player)}一张与${get.translation(cards)}类型均不同的牌，或点取消弃置这些牌`)
					.set(
						"types",
						cards.map(i => get.type2(i, target))
					)
					.set("filterCard", card => {
						const { player, types } = get.event();
						return !types.includes(get.type2(card, player));
					})
					.forResult();
				if (!result.bool) {
					await target.modedDiscard(cards);
				}
			}
		},
	},
};

export const translate = {
	mb_mengda: "手杀孟达",
	mb_mengda_prefix: "手杀",
	mbjili: "积戾",
	mbjili_info: "一名其他角色的回合开始时，若其在你的攻击范围内，你可以从0~2中秘密选择一个本轮未选择过的数字X。若如此做，本回合结束阶段，若其本回合使用牌指定你为目标的次数：小于X，你摸4-X张牌；等于X，你交给其X张牌；大于X，你可以视为对其使用一张无距离限制的【杀】。",
	mbshishu: "恃术",
	mbshishu_info: "锁定技，一名其他角色于其回合内获得你的牌后，你令其选择一项：1.弃置这些牌；2.交给你一张与这些牌类型均不同的牌。",
	"#mb_mengda:die": "啊？司马公何以如此神速……",
	"#mbjili1": "势利所加，改亲为雠，况非亲亲乎！",
	"#mbjili2": "臣委质以来，愆戾山积，臣犹自知，况于君乎？",
	"#mbjili3": "陛下思贤若渴，虚心侧席，智者莫不归命。",
	"#mbjili4": "臣窃慕陛下圣资，远来委质，岂为刘备刺客乎？",
	"#mbjili5": "臣固未可始终，然实为封欺人太甚！",
	"#mbjili6": "沧溟纵容百川，尚有平波之激荡。",
	"#mbjili7": "臣但镇疆御土，安有别图？",
	"#mbjili8": "臣之心也，陛下素有所知，今何可疑乎？",
	"#mbjili9": "臣虽卑鄙，亦知礼义二字。",
	"#mbshishu1": "达为形势所迫，实乃不得不行也。",
	"#mbshishu2": "臣过奉教于君子，愿君王勉之也。",
};

export const characterTitle = {
	mb_mengda: "怠军反复",
};

export const rank = "bp";

export const rarity = "rare";
