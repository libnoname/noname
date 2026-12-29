import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	zhugeshang: {
		sex: "male",
		group: "shu",
		hp: 3,
		skills: ["sangu", "yizu"],
		names: "诸葛|尚",
		clans: ["琅琊诸葛氏"],
	},
};

export const skill = {
	//诸葛尚
	sangu: {
		audio: 2,
		trigger: { player: "phaseJieshuBegin" },
		direct: true,
		getEffect(player, target, event, list1, list2) {
			const att = get.attitude(player, target);
			if (att === 0) {
				return 0;
			}
			const getv = (name, player, arg) => {
				let v = event.getTempCache("sangu", `${player.playerid}${name}`);
				if (typeof v === "number") {
					return v;
				}
				v = player.getUseValue({ name, storage: { sangu: true } }, arg);
				event.putTempCache("sangu", `${player.playerid}${name}`, v);
				return v;
			};
			if (att < 0) {
				for (const name of list1) {
					if (getv(name, target) <= 0) {
						return -att * Math.sqrt(get.threaten(target)) * 2;
					}
				}
				return 0;
			}
			let list = list1.concat(player.hp > 1 ? list2 : []);
			let eff = 0;
			list.sort((a, b) => getv(b, target) - getv(a, target));
			list = list.slice(3);
			for (const name of list) {
				const res = getv(name, target);
				if (res <= 5) {
					break;
				}
				eff += res;
			}
			return Math.sqrt(eff / 1.5) * att;
		},
		async content(event, trigger, player) {
			const list1 = [];
			const list2 = [];
			const used = player
				.iterHistory("useCard")
				.map(evt => evt.card.name)
				.toArray();
			for (const name of lib.inpile) {
				if (name !== "sha") {
					const type = get.type(name);
					if (type !== "trick") {
						continue;
					}
					const info = lib.card[name];
					if (!info || info.singleCard || info.notarget) {
						continue;
					}
				}
				if (used.includes(name)) {
					list1.push(name);
				} else {
					list2.push(name);
				}
			}
			if (!list1.length && !list2.length) {
				return;
			}
			const targetResult = await player
				.chooseTarget({
					prompt: get.prompt2("sangu"),
					filterTarget: lib.filter.notMe,
					ai(target) {
						return lib.skill.sangu.getEffect(_status.event.player, target, _status.event.getTrigger(), _status.event.list1, _status.event.list2);
					},
				})
				.set("list1", list1)
				.set("list2", list2)
				.forResult();
			if (!targetResult.bool || !targetResult.targets?.length) {
				return;
			}
			const target = targetResult.targets[0];
			player.logSkill("sangu", target);
			event.target = target;
			/** @type { any[] } */
			const dialog = [`为${get.translation(target)}选择至多三个牌名`];
			if (list1.length) {
				dialog.push('<div class="text center">本回合已使用过的牌</div>');
				dialog.push([list1.map(i => [get.type(i), "", i]), "vcard"]);
			}
			if (list2.length) {
				dialog.push('<div class="text center">本回合未使用过的牌</div>');
				dialog.push([list2.map(i => [get.type(i), "", i]), "vcard"]);
			}
			const buttonResult = await player
				.chooseButton({
					createDialog: dialog,
					selectButton: [1, 3],
					forced: true,
					ai(button) {
						const name = button.link[2];
						const list = _status.event.list;
						const player = _status.event.player;
						const target = _status.event.getParent()?.target;
						const triggerEvent = _status.event.getTrigger();
						const getv = (name, player) => {
							let v = triggerEvent.getTempCache("sangu", `${player.playerid}${name}`);
							if (typeof v === "number") {
								return v;
							}
							v = player.getUseValue({ name, storage: { sangu: true } });
							triggerEvent.putTempCache("sangu", `${player.playerid}${name}`, v);
							return v;
						};
						if (get.attitude(player, target) < 0) {
							if (!list.includes(name)) {
								return 0;
							}
							return -getv(name, target);
						}
						if (player.hp < 2 && !list.includes(name)) {
							return 0;
						}
						let val = getv(name, target);
						const base = 5;
						val = Math.min(15, val - base);
						if (name === "wuzhong" || name === "dongzhuxianji") {
							val += 15;
						} else if (name === "shunshou") {
							val += 6;
						}
						return val;
					},
				})
				.set("list", list1)
				.forResult();
			if (!buttonResult.bool || !buttonResult.links?.length) {
				return;
			}
			const names = buttonResult.links.map(i => i[2]);
			if (!target.storage.sangu_effect) {
				target.storage.sangu_effect = [];
			}
			target.storage.sangu_effect = target.storage.sangu_effect.concat(names);
			game.log(player, "为", target, "选择了", `#y${get.translation(names)}`);
			target.addTempSkill("sangu_effect", { player: "phaseUseAfter" });
			target.markSkill("sangu_effect");
			const allUsed = names.every(name => used.includes(name));
			if (allUsed) {
				target.addTempSkill("sangu_prevent", { player: "phaseUseAfter" });
				target.markAuto("sangu_prevent", [player]);
			}
		},
		ai: {
			effect: {
				target(card, player, target, current) {
					if (get.tag(card, "damage") && card.storage && card.storage.sangu) {
						return "zeroplayertarget";
					}
				},
			},
		},
		subSkill: {
			effect: {
				trigger: { player: "phaseUseBegin" },
				charlotte: true,
				forced: true,
				popup: false,
				async content(event, trigger, player) {
					player.addTempSkill("sangu_viewas");
				},
				onremove: true,
				intro: {
					mark(dialog, storage, player) {
						if (!storage || !storage.length) {
							return "当前无可用牌";
						}
						dialog.add([[storage[0]], "vcard"]);
						if (storage.length > 1) {
							dialog.addSmall([storage.slice(1), "vcard"]);
						}
					},
					content: "$",
				},
			},
			viewas: {
				hiddenCard(player, name) {
					const storage = player.getStorage("sangu_effect");
					if (!storage.length) {
						return;
					}
					return name === storage[0];
				},
				mod: {
					cardname(card, player) {
						if (_status.event.name !== "chooseToUse" || _status.event.skill) {
							return;
						}
						const storage = player.getStorage("sangu_effect");
						if (!storage.length) {
							return;
						}
						return storage[0];
					},
					cardnature(card, player) {
						if (_status.event.name !== "chooseToUse" || _status.event.skill) {
							return;
						}
						const storage = player.getStorage("sangu_effect");
						if (!storage.length) {
							return;
						}
						return false;
					},
				},
				trigger: { player: ["useCard", "respond"] },
				forced: true,
				charlotte: true,
				filter(event, player) {
					return event.cards.length > 0 && player.getStorage("sangu_effect").length > 0;
				},
				async content(event, trigger, player) {
					if (!trigger.card.storage) {
						trigger.card.storage = {};
					}
					trigger.card.storage.sangu = true;
					player.unmarkAuto("sangu_effect", [player.getStorage("sangu_effect")[0]]);
				},
			},
			prevent: {
				trigger: { source: "damageBegin2" },
				forced: true,
				charlotte: true,
				onremove: true,
				filter(event, player) {
					return event.card && event.card.storage && event.card.storage.sangu && player.getStorage("sangu_prevent").includes(event.player);
				},
				async content(event, trigger, player) {
					trigger.cancel();
				},
			},
		},
	},
	yizu: {
		audio: 2,
		trigger: { target: "useCardToTargeted" },
		forced: true,
		usable: 1,
		filter(event, player) {
			return player.isDamaged() && player.hp <= event.player.hp && (event.card.name == "sha" || event.card.name == "juedou");
		},
		async content(event, trigger, player) {
			await player.recover();
		},
		ai: {
			effect: {
				target_use(card, player, target, current) {
					if (target.isHealthy() || (card.name != "sha" && card.name != "juedou")) {
						return;
					}
					if (target.storage.counttrigger && target.storage.counttrigger.yizu && current < 0) {
						return 5;
					}
					if (player.hp < target.hp) {
						return;
					}
					if (current > 0) {
						return 1.2;
					}
					if (get.attitude(player, target) >= 0) {
						return;
					}
					var copy = get.effect(target, { name: "shacopy" }, player, player);
					if (
						copy > 0 &&
						player.isPhaseUsing() &&
						Math.min(
							player.getCardUsable("sha"),
							player.countCards("hs", function (card) {
								return get.name(card) == "sha" && player.canUse(card, target, null, true);
							})
						) >= 2
					) {
						return;
					}
					return [0, 2];
				},
			},
		},
	},
};

export const translate = {
	zhugeshang: "诸葛尚",
	sangu: "三顾",
	sangu_info: "结束阶段，你可以选择至多三个{【杀】或不为notarget或singleCard的普通锦囊牌}中的牌名，然后令一名其他角色记录这些牌名。该角色的下个出牌阶段开始时，其的手牌于其需要使用牌时均视为其记录中的第一张牌直到此阶段结束，且当其使用或打出有对应实体牌的牌时，移除这些牌中的第一张牌。若你以此法选择过的牌名均为你本回合内使用过的牌名，则防止你因其以此法使用牌造成的伤害。",
	yizu: "轶祖",
	yizu_info: "锁定技，每回合限一次，当你成为【杀】或【决斗】的目标后，若你的体力值不大于使用者的体力值，则你回复1点体力。",
	"#sangu1": "思报君恩，尽父子之忠。",
	"#sangu2": "欲酬三顾，竭三代之力。",
	"#yizu1": "仿祖父行事，可阻敌袭。",
	"#yizu2": "习先人故智，可御寇侵。",
	"#zhugeshang:die": "父子荷国重恩，当尽忠以报！",
};

export const characterTitle = {
	zhugeshang: "尚节殉义",
};

export const characterIntro = {
	zhugeshang: "诸葛尚（244年2月－263年11月），琅琊阳都（今山东沂南）人，诸葛瞻长子，诸葛亮之孙。诸葛尚博览兵书且精通武艺。炎兴元年（公元263年），出任先锋，抗拒魏国大将邓艾，与其父诸葛瞻同战死于绵竹，时年十九岁。",
};

export const rank = "bp";

export const rarity = "rare";
