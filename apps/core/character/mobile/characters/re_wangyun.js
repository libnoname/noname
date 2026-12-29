import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	re_wangyun: {
		sex: "male",
		group: "qun",
		hp: 3,
		skills: ["relianji", "remoucheng"],
		clans: ["太原王氏"],
		dieAudios: ["wangyun"],
	},
};

export const skill = {
	relianji: {
		audio: "wylianji",
		enable: "phaseUse",
		usable: 1,
		filter(event, player) {
			return game.countPlayer(current => current != player) > 1;
		},
		filterTarget: lib.filter.notMe,
		targetprompt: ["打人", "被打"],
		selectTarget: 2,
		multitarget: true,
		async content(event, trigger, player) {
			await game.delay(0.5);
			const [target1, target2] = event.targets;
			if (target1.hasEquipableSlot(1)) {
				let equip1 = get.cardPile2(card => card.name == "qinggang");
				if (!equip1 || Math.random() > 0.5) {
					equip1 = get.cardPile2(card => get.subtype(card) == "equip1" && target1.hasUseTarget(card), "random");
				}
				if (equip1) {
					if (equip1.name == "qinggang" && !lib.inpile.includes("qibaodao")) {
						game.broadcastAll(card => {
							card.init([card.suit, card.number, "qibaodao"]);
						}, equip1);
					}
					target1.$draw(equip1);
					await target1.chooseUseTarget(equip1, "noanimate", "nopopup", true);
				}
			}
			const list = ["nanman", "wanjian", "huogong", "juedou", "sha"].filter(name => target1.canUse({ name, isCard: true }, target2, false));
			if (!list.length) {
				return;
			}
			let list2;
			const name = list.randomGet();
			if (["nanman", "wanjian"].includes(name)) {
				list2 = game.filterPlayer(current => target1.canUse({ name, isCard: true }, current, false));
			} else {
				list2 = target2;
			}
			if (list2) {
				player.addTempSkill(event.name + "_mark");
				await target1.useCard({ name, isCard: true }, list2, "noai");
				await game.delay(0.5);
			}
		},
		onremove: true,
		marktext: "计",
		intro: {
			name: "连计(连计/谋逞)",
			name2: "连计",
			content: "mark",
		},
		ai: {
			order: 8,
			result: {
				target(player, target) {
					if (ui.selected.targets.length == 0) {
						return 1;
					} else {
						return -1;
					}
				},
			},
			expose: 0.4,
			threaten: 3,
		},
		subSkill: {
			mark: {
				charlotte: true,
				trigger: { global: "changeHpAfter" },
				filter(event, player) {
					const evt = event.getParent(4);
					if (!evt || evt.name !== "relianji" || evt.player !== player) {
						return false;
					}
					const source = evt.targets[0];
					return event.changedHp < 0 && event.getParent().source == source && event.getParent(3).player == source;
				},
				forced: true,
				popup: false,
				silent: true,
				async content(event, trigger, player) {
					player.addMark("relianji", Math.abs(trigger.changedHp));
				},
			},
		},
	},
	remoucheng: {
		derivation: ["jingong", "relianji"],
		trigger: { global: "damageSource" },
		forced: true,
		filter(event, player) {
			return player.countMark("relianji") > 2;
		},
		audio: "moucheng",
		juexingji: true,
		skillAnimation: true,
		animationColor: "thunder",
		async content(event, trigger, player) {
			player.awakenSkill(event.name);
			await player.gainMaxHp();
			await player.recover();
			await player.changeSkills(["jingong"], ["relianji"]);
		},
		ai: { combo: "relianji" },
	},
};

export const translate = {
	re_wangyun: "手杀王允",
	re_wangyun_prefix: "手杀",
	relianji: "连计",
	relianji_info: "出牌阶段限一次，你可以选择两名其他角色A和B。第一名角色A随机使用牌堆中的一张武器牌，然后A视为对另一名角色B随机使用一张下列的牌名的牌：【决斗】、【火攻】、【南蛮入侵】、【万箭齐发】或普【杀】。然后若此牌造成伤害且A为伤害来源，你获得X枚“连计”（X为此次扣减的体力值点数）。",
	remoucheng: "谋逞",
	remoucheng_info: `觉醒技，当一名角色造成伤害后，若你拥有的“连计”数大于2，你增加1点体力上限，回复1点体力，失去${get.poptip("relianji")}，获得${get.poptip("jingong")}。`,
};

export const characterTitle = {
	re_wangyun: "忠魂不泯",
};

export const rank = "bm";

export const rarity = "rare";
