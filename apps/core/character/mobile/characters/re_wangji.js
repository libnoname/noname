import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	re_wangji: {
		sex: "male",
		group: "wei",
		hp: 3,
		skills: ["reqizhi", "rejinqu"],
	},
};

export const skill = {
	//界王基
	reqizhi: {
		audio: 4,
		logAudio: () => 2,
		chargeSkill: 2,
		beginMarkCount: 1,
		init(player, skill) {
			const num = lib.skill[skill].beginMarkCount;
			player.addCharge(num, false);
		},
		enable: "phaseUse",
		filterTarget(card, player, target) {
			return !player.getStorage("reqizhi_effect").includes(target);
		},
		filter(event, player) {
			return player.countCharge() && game.hasPlayer(target => get.info("reqizhi").filterTarget(null, player, target));
		},
		async content(event, trigger, player) {
			const target = event.target;
			player.removeCharge(1);
			player.addTempSkill(event.name + "_effect", "phaseAnyAfter");
			player.markAuto(event.name + "_effect", [target]);
			await target.draw({ num: 2 });
		},
		ai: {
			order: 1,
			result: {
				player(player) {
					if (player.countCharge() > 1 || player.getCardUsable("sha", true)) {
						return 1;
					}
					return 0;
				},
				target: 1,
			},
		},
		subSkill: {
			effect: {
				audio: "reqizhi",
				logAudio: () => ["reqizhi3.mp3", "reqizhi4.mp3"],
				charlotte: true,
				onremove: true,
				forced: true,
				intro: {
					content: "本阶段使用基本牌或普通锦囊牌指定目标后，依次观看$的手牌并弃置其一张牌",
				},
				trigger: {
					player: "useCardToPlayered",
				},
				filter(event, player) {
					return event.isFirstTarget && event.targets?.length && ["basic", "trick"].includes(get.type(event.card)) && player.getStorage("reqizhi_effect").some(target => target.hasCards("he"));
				},
				logTarget(event, player) {
					return player
						.getStorage("reqizhi_effect")
						.filter(target => target.hasCards("he"))
						.sortBySeat();
				},
				async content(event, trigger, player) {
					const targets = event.targets;
					await game.doAsyncInOrder(targets, async target => player.discardPlayerCard({ target, forced: true, position: "he", visible: true }));
				},
			},
		},
	},
	rejinqu: {
		audio: 4,
		logAudio: event => (event.name == "useCard" ? 2 : ["rejinqu3.mp3", "rejinqu4.mp3"]),
		forced: true,
		trigger: {
			player: ["useCardAfter", "phaseJieshuBegin"],
		},
		filter(event, player) {
			const storage = player.getStorage("rejinqu", [0, 0]);
			return event.name == "useCard" ? storage[0] >= 2 && game.hasPlayer(target => target.countCharge(true)) && player == _status.currentPhase && ["basic", "trick"].includes(get.type(event.card)) : storage[1] > 0;
		},
		init(player, skill) {
			if (!player.storage[skill]) {
				player.setStorage(skill, [0, 0], true);
			}
			player.addSkill(skill + "_mark");
		},
		onremove(player, skill) {
			delete player.storage[skill];
			player.removeSkill(skill + "_mark");
		},
		marktext: "趋",
		intro: {
			name: "趋",
			markcount(storage = [0, 0]) {
				storage = storage ?? [0, 0];
				let str = storage[0].toString();
				if (storage[1] > 0) {
					str += `/${storage[1]}`;
				}
				return str;
			},
			content(storage = [0, 0]) {
				let str = `<li>使用牌数：${storage[0]}/2`;
				if (storage[1] > 0) {
					str += `<li>本回合蓄力值最大值：${storage[1]}`;
				}
				return str;
			},
		},
		async content(event, trigger, player) {
			const storage = player.getStorage(event.name, [0, 0]);
			if (trigger.name == "useCard") {
				player.setStorage(event.name, [0, storage[1]], true);
				const targets = game.filterPlayer(current => current.countCharge(true));
				if (targets.length) {
					const result =
						targets.length > 1
							? await player
									.chooseTarget({
										prompt: "进趋：令一名有蓄力技的角色获得1点蓄力值",
										forced: true,
										filterTarget(card, player, target) {
											return get.event().targets?.includes(target);
										},
										ai(target) {
											return get.attitude(get.player(), target);
										},
									})
									.set("targets", targets)
									.forResult()
							: { bool: true, targets: targets };
					if (result?.bool && result.targets?.length) {
						result.targets[0].addCharge(1);
					}
				}
			} else {
				const num = storage[1];
				await player.draw({ num: num });
			}
		},
		subSkill: {
			mark: {
				silent: true,
				trigger: {
					player: ["phaseBeforeStart", "addMark", "removeMark", "phaseAfter", "useCardAfter"],
				},
				filter(event, player) {
					if (event.name == "useCard") {
						return player == _status.currentPhase && ["basic", "trick"].includes(get.type(event.card));
					}
					return event.name == "phase" || (event.markName == "charge" && player == _status.currentPhase);
				},
				async content(event, trigger, player) {
					if (!player.storage.rejinqu) {
						player.setStorage("rejinqu", [0, 0], true);
					}
					const storage = player.getStorage("rejinqu");
					if (trigger.name == "useCard") {
						player.setStorage("rejinqu", [storage[0] + 1, storage[1]], true);
					} else if (event.triggername == "phaseAfter") {
						player.setStorage("rejinqu", [storage[0], 0], true);
					} else {
						const num = player.countCharge();
						if (num > storage[1]) {
							player.setStorage("rejinqu", [storage[0], num], true);
						}
					}
				},
			},
		},
	},
};

export const translate = {
	re_wangji: "手杀界王基",
	re_wangji_prefix: "手杀界",
	reqizhi: "奇制",
	reqizhi_info: "蓄力技（1/2），出牌阶段每名角色限一次，你可以消耗1点蓄力值令一名角色摸两张牌，然后本阶段你使用基本牌或普通锦囊牌指定目标后，你依次观看本阶段因此摸牌的角色的手牌并弃置其一张牌。",
	rejinqu: "进趋",
	rejinqu_info: "锁定技，你每于回合内使用两张基本牌或普通锦囊牌后，你令一名拥有蓄力技的角色获得1点蓄力值；结束阶段，你摸X张牌（X为本回合你蓄力值点数存在过的最高值）。",
	"#reqizhi1": "今非缓成之功，当先夺争城之利也。",
	"#reqizhi2": "先发有夺民之望，此用兵之势也！",
	"#reqizhi3": "将有专擅之权，方能临机制胜。",
	"#reqizhi4": "兵谋欲以奇胜，贵在临阵之判！",
	"#rejinqu1": "伐吴当有经年之备，岂争朝夕之间。",
	"#rejinqu2": "积蓄水陆之实，用时必有所为！",
	"#rejinqu3": "夫民逸则易虑，民苦则思难。",
	"#rejinqu4": "和远先和己身，定众当在己心。",
	"#re_wangji:die": "此生学行坚白，已无愧己身… ",
};

export const characterTitle = {
	re_wangji: "学行坚白",
};

export const rank = "bp";

export const rarity = "rare";
