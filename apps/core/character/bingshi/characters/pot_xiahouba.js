import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	pot_xiahouba: {
		sex: "male",
		group: "shu",
		hp: 4,
		skills: ["potlibing", "potpoxi"],
		names: "夏侯|霸",
	},
};

export const skill = {
	//势夏侯霸
	potlibing: {
		audio: 2,
		forced: true,
		trigger: { player: "useCardAfter" },
		mark: true,
		intro: {
			markcount(storage, player) {
				if (!storage) {
					return 1;
				}
				return 1 + storage;
			},
			content(storage, player) {
				const num = player.countMark("potlibing_attack");
				let str = "<li>攻击范围+" + num;
				str += "<li>使用非伤害牌结算后：<br>";
				if (!storage) {
					str += "攻击范围+1";
				} else if (typeof storage == "number" && storage == 1) {
					const num = 1 + player.countMark("potlibing_draw");
					str += "摸" + num + "张牌";
				} else if (typeof storage == "number" && storage == 2) {
					str += "使用下一张伤害牌伤害+1";
				}
				return str;
			},
		},
		filter(event, player) {
			return !get.is.damageCard(event.card) || player.storage.potlibing || player.hasMark("potlibing_attack") || player.hasMark("potlibing_draw");
		},
		onremove(player, skill) {
			player.removeSkill(skill + "_attack");
			player.removeSkill(skill + "_draw");
			delete player.storage[skill];
		},
		async content(event, trigger, player) {
			if (get.is.damageCard(trigger.card)) {
				get.info(event.name).onremove(player, event.name);
				game.log(player, "重置了技能", `#g${get.translation(event.name)}`);
			} else {
				if (!player.storage[event.name]) {
					player.addSkill(event.name + "_attack");
					player.addMark(event.name + "_attack", 1, false);
					player.setStorage(event.name, 1, true);
				} else if (typeof player.storage[event.name] == "number" && player.storage[event.name] == 1) {
					const num = 1 + player.countMark(event.name + "_draw");
					await player.draw({ num: num });
					player.addSkill(event.name + "_draw");
					player.addMark(event.name + "_draw", 1, false);
					player.setStorage(event.name, 2, true);
				} else {
					delete player.storage[event.name];
					player.addSkill(event.name + "_dam");
					player.addMark(event.name + "_dam", 1, false);
				}
			}
			player.markSkill(event.name);
		},
		subSkill: {
			draw: { charlotte: true, onremove: true },
			attack: {
				onremove: true,
				charlotte: true,
				mod: {
					attackRange(player, num) {
						return num + player.countMark("potlibing_attack");
					},
				},
			},
			dam: {
				charlotte: true,
				mark: true,
				intro: {
					content: "下一张伤害牌伤害+#",
				},
				forced: true,
				onremove: true,
				audio: "potlibing",
				trigger: { player: "useCard" },
				filter(event, player) {
					return get.is.damageCard(event.card) && player.hasMark("potlibing_dam");
				},
				async content(event, trigger, player) {
					if (typeof trigger.baseDamage != "number") {
						trigger.baseDamage = 1;
					}
					trigger.baseDamage += player.countMark(event.name);
					player.removeSkill(event.name);
				},
			},
		},
	},
	potpoxi: {
		audio: 2,
		locked: true,
		trigger: {
			player: "loseAfter",
			global: "loseAsyncAfter",
		},
		filter(event, player) {
			if (event.type != "discard") {
				return false;
			}
			const evt = event.getl?.(player);
			return evt?.cards2?.some(card => card.name == "sha");
		},
		getIndex(event, player) {
			const evt = event.getl(player),
				cards = evt.cards2.filter(card => card.name == "sha" && player.hasUseTarget(card, false, false));
			return cards;
		},
		direct: true,
		async content(event, trigger, player) {
			const card = event.indexedData;
			if (player.hasUseTarget(card, false, false)) {
				await player
					.chooseUseTarget({
						card,
						forced: true,
						addCount: false,
						nodistance: true,
					})
					.set("oncard", () => {
						const event = get.event();
						const targets = game.filterPlayer(current => current.countCards("h") <= player.countCards("h"));
						event.directHit.addArray(targets);
					})
					.set("logSkill", event.name);
			}
		},
	},
};

export const translate = {
	pot_xiahouba: "势夏侯霸",
	pot_xiahouba_prefix: "势",
	potlibing: "厉兵",
	potlibing_info: "锁定技，你使用非伤害牌结算后，执行上次执行项的下一项：1.攻击范围+1；2.摸X张牌（X为执行此选项次数+1）；3.使用的下一张伤害牌伤害+1。你使用伤害牌结算后，重置此技能。",
	potpoxi: "迫袭",
	potpoxi_info: "锁定技，你的牌因弃置而进入弃牌堆时，若此牌为【杀】，你使用之（无次数与距离限制）。以此法使用的【杀】不能被手牌数小于等于你的角色响应。",
};

export const rank = "bp";

export const rarity = "rare";
