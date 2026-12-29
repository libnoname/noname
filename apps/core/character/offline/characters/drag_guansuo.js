import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	drag_guansuo: {
		sex: "male",
		group: "shu",
		hp: 4,
		skills: ["dragqianfu", "dragchengyuan", "dragyuxian"],
	},
};

export const skill = {
	//龙关索
	dragqianfu: {
		enable: "chooseToUse",
		filter(event, player) {
			if (event.type === "wuxie") {
				return false;
			}
			return get.inpileVCardList(info => get.type(info[2]) === "basic").some(card => event.filterCard({ name: card[2], nature: card[3] }, player, event));
		},
		usable: 1,
		chooseButton: {
			dialog(event, player) {
				const list = get.inpileVCardList(info => get.type(info[2]) === "basic").filter(card => event.filterCard({ name: card[2], nature: card[3] }, player, event));
				return ui.create.dialog("搴芙", [list, "vcard"], "hidden");
			},
			check(button) {
				const event = get.event().getParent();
				if (event.type !== "phase") {
					return 1;
				}
				return get.player().getUseValue({ name: button.link[2], nature: button.link[3] });
			},
			prompt(links) {
				return `视为使用${get.translation(links[0][3]) || ""}${get.translation(links[0][2])}并摸三张牌`;
			},
			backup(links, player) {
				return {
					selectCard: -1,
					filterCard: () => false,
					viewAs: {
						name: links[0][2],
						nature: links[0][3],
						isCard: true,
						storage: {
							dragqianfu: true,
						},
					},
					async precontent(event, trigger, player) {
						player.logSkill("dragqianfu");
						player.addTempSkill("dragqianfu_effect");
					},
				};
			},
		},
		hiddenCard(player, name) {
			if (player.getStat("skill").dragqianfu) {
				return false;
			}
			return get.type(name) === "basic" && lib.inpile.includes(name);
		},
		ai: {
			order: 10,
			respondShan: true,
			respondSha: true,
			skillTagFilter(player, tag, arg) {
				if (arg === "respond") {
					return false;
				}
				return get.info("dragqianfu").hiddenCard(player, tag.slice("respond".length).toLowerCase());
			},
			result: {
				player(player) {
					if (_status.event.dying) {
						return get.attitude(player, _status.event.dying);
					}
					return 1;
				},
			},
		},
		subSkill: {
			effect: {
				charlotte: true,
				trigger: {
					player: ["useCardToPlayer", "useCardAfter"],
				},
				filter(event, player, name) {
					if (!event?.card?.storage?.dragqianfu) {
						return false;
					}
					return name === "useCardAfter" || event.target.hasSex("female");
				},
				forced: true,
				direct: true,
				async content(event, trigger, player) {
					if (event.triggername === "useCardAfter") {
						await player.draw(3);
					} else {
						await trigger.target.gainMaxHp();
					}
				},
			},
		},
	},
	dragchengyuan: {
		trigger: {
			global: "dying",
		},
		check(event, player) {
			if (get.attitude(player, event.player) < 4) {
				return false;
			}
			if (event.player === player || event.player === get.zhu(player)) {
				return true;
			}
			return !player.hasUnknown();
		},
		limited: true,
		filter(event, player) {
			if (event.player !== player && !event.player.hasSex("female")) {
				return false;
			}
			return event.player.hp <= 0;
		},
		skillAnimation: true,
		animationColor: "fire",
		logTarget: "player",
		async content(event, trigger, player) {
			player.awakenSkill(event.name);
			await trigger.player.recoverTo(trigger.player.maxHp);
		},
	},
	dragyuxian: {
		dutySkill: true,
		derivation: ["dragyinglong", "dragxiefang"],
		group: ["dragyuxian_phase", "dragyuxian_achieve", "dragyuxian_fail"],
		subSkill: {
			phase: {
				trigger: {
					global: "phaseAfter",
				},
				prompt2: "执行一个额外回合",
				filter(event, player) {
					if (player.hasSkill("dragyuxian_used")) {
						return false;
					}
					return game.hasGlobalHistory("changeHp", evt => evt.getParent().name === "recover" && [event.player, player].some(p => p === evt.player));
				},
				async content(event, trigger, player) {
					player.addTempSkill("dragyuxian_used", "roundStart");
					player.insertPhase();
				},
			},
			used: {
				charlotte: true,
			},
			achieve: {
				trigger: {
					player: "phaseZhunbeiBegin",
				},
				filter(event, player) {
					return player.actionHistory.filter(i => i.isMe && !i.isSkipped).length >= 4;
				},
				forced: true,
				locked: false,
				skillAnimation: true,
				animationColor: "fire",
				async content(event, trigger, player) {
					player.awakenSkill("dragyuxian");
					game.log(player, "成功完成使命");
					player.addSkills(["dragyinglong", "dragxiefang"]);
				},
			},
			fail: {
				trigger: {
					player: "dying",
				},
				forced: true,
				filter(event, player) {
					return event.source?.hasSex("female");
				},
				locked: false,
				async content(event, trigger, player) {
					player.awakenSkill("dragyuxian");
					game.log(player, "使命失败");
				},
			},
		},
	},
	dragyinglong: {
		trigger: {
			global: "useCard",
		},
		filter(event, player) {
			return get.is.convertedCard(event.card) || get.is.virtualCard(event.card);
		},
		usable: 1,
		async cost(event, trigger, player) {
			const target = trigger.player;
			const result = await player
				.chooseControl("cancel2")
				.set("prompt", get.prompt(event.skill, target))
				.set("choiceList", [`令${get.translation(target)}本回合使用${get.translation(get.type2(trigger.card))}牌不可被响应`, `令${get.translation(target)}本回合使用${get.translation(get.color(trigger.card))}牌无次数限制`])
				.set("ai", () => {
					const player = get.player();
					const trigger = get.event().getTrigger();
					if (get.attitude(player, trigger.player) <= 0) {
						return "cancel2";
					}
					if (get.color(trigger.card) === "none") {
						return "选项一";
					}
					return target.countCards("h") > Math.random() * 4 ? "选项二" : "选项一";
				})
				.forResult();
			event.result = {
				bool: result.control !== "cancel2",
				targets: [target],
				cost_data: result.control,
			};
		},
		async content(event, trigger, player) {
			const target = trigger.player;
			const result = event.cost_data === "选项一" ? "dragyinglong_directHit" : "dragyinglong_unlimit";
			target.addTempSkill(result);
			target.markAuto(result, trigger.card);
		},
		subSkill: {
			directHit: {
				onremove: true,
				trigger: {
					player: "useCard",
				},
				filter(event, player) {
					return player.getStorage("dragyinglong_directHit").some(card => get.type2(card) === get.type2(event.card));
				},
				marktext: "威",
				intro: {
					markcount: () => null,
					content(storage, player) {
						const list = player
							.getStorage("dragyinglong_directHit")
							.map(card => get.translation(get.type2(card)))
							.toUniqued();
						if (list.length) {
							return `本回合使用${list.join("、")}牌不可被响应`;
						}
						return "无效果";
					},
				},
				charlotte: true,
				forced: true,
				async content(event, trigger, player) {
					trigger.directHit.addArray(game.players);
					game.log(trigger.card, "不可被响应");
				},
				ai: {
					directHit_ai: true,
					skillTagFilter(player, tag, arg) {
						if (!player.getStorage("dragyinglong_directHit").some(card => get.type2(card) === get.type2(arg.card))) {
							return false;
						}
					},
				},
			},
			unlimit: {
				onremove: true,
				marktext: "武",
				intro: {
					markcount: () => null,
					content(storage, player) {
						const list = player
							.getStorage("dragyinglong_unlimit")
							.map(card => get.translation(get.color(card)))
							.toUniqued();
						if (list.length) {
							return `本回合使用${list.join("、")}牌无次数限制`;
						}
						return "无效果";
					},
				},
				charlotte: true,
				mod: {
					cardUsable(card, player) {
						const color = get.color(card);
						if (color === "unsure" || player.getStorage("dragyinglong_unlimit").some(cardx => get.color(cardx) === color)) {
							return Infinity;
						}
					},
				},
			},
		},
	},
	dragxiefang: {
		locked: false,
		trigger: {
			player: "useCard2",
		},
		filter(event, player) {
			if (!["basic", "trick"].includes(get.type(event.card))) {
				return false;
			}
			if (!event.targets) {
				return false;
			}
			const info = get.info(event.card);
			if (info.allowMultiple === false) {
				return false;
			}
			if (event.targets && !info.multitarget && game.hasPlayer(current => !event.targets.includes(current) && lib.filter.targetEnabled2(event.card, player, current) && lib.filter.targetInRange(event.card, player, current))) {
				return true;
			}
			return false;
		},
		async cost(event, trigger, player) {
			const num = Math.max(
				1,
				game.countPlayer(current => current.hasSex("female"))
			);
			event.result = await player
				.chooseTarget(
					get.prompt(event.skill),
					`为${get.translation(trigger.card)}额外指定至多${get.cnNumber(num)}个目标`,
					(card, player, target) => {
						const { targets, card: cardx } = get.event();
						if (targets.includes(target)) {
							return false;
						}
						return lib.filter.targetEnabled2(cardx, player, target) && lib.filter.targetInRange(cardx, player, target);
					},
					[1, num]
				)
				.set("autodelay", true)
				.set("ai", target => {
					const trigger = get.event().getTrigger();
					const player = get.player();
					return get.effect(target, trigger.card, player, player);
				})
				.set("targets", trigger.targets)
				.set("card", trigger.card)
				.forResult();
		},
		async content(event, trigger, player) {
			trigger.targets.addArray(event.targets);
		},
		mod: {
			globalFrom(from, to, distance) {
				const num = Math.max(
					1,
					game.countPlayer(current => current.hasSex("female"))
				);
				return distance - num;
			},
		},
	},
};

export const translate = {
	drag_guansuo: "龙关索",
	drag_guansuo_prefix: "龙",
	dragqianfu: "搴芙",
	dragqianfu_info: "每回合限一次，你可以视为使用一张基本牌，然后摸三张牌。若你以此法指定了女性角色，你令其增加1点体力上限。",
	dragchengyuan: "承缘",
	dragchengyuan_info: "限定技，你或一名女性角色进入濒死时，你可令其回复体力至体力上限。",
	dragyuxian: "羽现",
	dragyuxian_info: `使命技，①每轮限一次，一名角色的回合结束时，若本回合你或其回复过体力，你可以执行一个额外回合。②成功：准备阶段，若你已执行过四个回合，你获得${get.poptip("dragyinglong")}和${get.poptip("dragxiefang")}。③失败：一名女性角色令你进入濒死。`,
	dragyinglong: "应龙",
	dragyinglong_info: "每回合限一次，一名角色使用虚拟牌或转化牌时，你可以令其本回合：1.使用同类型牌不可被响应；2.使用同颜色牌无次数限制。",
	dragxiefang: "撷芳",
	dragxiefang_info: "你计算与其他角色的距离-X，你的基本牌或普通锦囊牌可以额外指定X名角色为目标（X为场上女性角色数且至少为1）。",
};

export const characterTitle = {
	drag_guansuo: "蜃龙傲骨",
};

export const rank = "bp";

export const rarity = "epic";
