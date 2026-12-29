import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	hefei_zhangliao: {
		sex: "male",
		group: "wei",
		hp: 4,
		skills: ["hefeichonglei", "hefeidangshi", "hefeiheyuzhangliao"],
	},
};

export const skill = {
	//老友记dlc-合肥
	hefeichonglei: {
		audio: 2,
		forced: true,
		trigger: {
			global: ["useCard", "respond"],
		},
		filter(event, player) {
			if (!player.isPhaseUsing()) {
				return false;
			}
			if (player.countMark("hefeichonglei_used") >= game.countPlayer(target => target != player)) {
				return false;
			}
			if (!event.respondTo || !Array.isArray(event.respondTo)) {
				return false;
			}
			if (player != event.player && player != event.respondTo[0]) {
				return false;
			}
			if (event.player == event.respondTo[0]) {
				return false;
			}
			const target = event.player == player ? event.respondTo[0] : event.player;
			return target.countGainableCards(player, "h");
		},
		logTarget(event, player) {
			if (event.player == player) {
				return event.respondTo[0];
			}
			return event.player;
		},
		async content(event, trigger, player) {
			player.addTempSkill(`${event.name}_used`, { global: ["phaseChange", "phaseBeforeStart", "phaseAfter"] });
			player.addMark(`${event.name}_used`, 1, false);
			const {
				targets: [target],
			} = event;
			await player.gainPlayerCard({ target, position: "h", forced: true });
		},
		global: "hefeichonglei_wansha",
		subSkill: {
			used: {
				charlotte: true,
				onremove: true,
			},
			wansha: {
				charlotte: true,
				onChooseToUse(event) {
					// 客机收到的父事件不包含完整的出牌阶段链，由主机确定本次选择的限制范围。
					if (game.online) return;
					const target = event.getParent("phaseUse", true)?.player;
					if (!target || target === event.player || !target.hasSkill("hefeichonglei")) return;
					const all = target.hasSkill("hefeiheyuzhangliao") && get.info("friendgongli").isFriendOf(target, "hefei_yuejin");
					event.set("hefeichonglei", all ? "all" : "nonbasic");
				},
				onChooseToRespond(event) {
					lib.skill.hefeichonglei_wansha.onChooseToUse(event);
				},
				isRestricted(card, player) {
					const event = get.event();
					if (!event?.hefeichonglei || event.player !== player || get.position(card) !== "h" || get.owner(card) !== player) return false;
					// 按实体材料的牌类判断，避免把冲垒改名后的【闪】再当成基本牌。
					return event.hefeichonglei === "all" || get.type(card, null, false) !== "basic";
				},
				mod: {
					cardname(card, player, name) {
						if (name !== "shan" && get.itemtype(card) === "card" && lib.skill.hefeichonglei_wansha.isRestricted(card, player)) {
							return "shan";
						}
					},
					cardEnabled(card, player) {
						if (card.name !== "shan" && card.cards?.some(material => lib.skill.hefeichonglei_wansha.isRestricted(material, player))) {
							return false;
						}
					},
					cardRespondable(card, player) {
						return lib.skill.hefeichonglei_wansha.mod.cardEnabled(card, player);
					},
					cardSavable(card, player) {
						return lib.skill.hefeichonglei_wansha.mod.cardEnabled(card, player);
					},
				},
			},
		},
	},
	hefeidangshi: {
		audio: 4,
		trigger: { player: "useCardAfter" },
		filter(event, player) {
			return get.is.damageCard(event.card) && event.targets?.some(target => target !== player && target.isIn());
		},
		async cost(event, trigger, player) {
			event.result = await player
				.chooseTarget({
					prompt: get.prompt2(event.skill),
					filterTarget(card, player, target) {
						return get.event().targets.includes(target);
					},
					ai(target) {
						const player = get.player();
						if (get.attitude(player, target) > 0) {
							return 0;
						}
						if (!target.countCards("he")) {
							return get.damageEffect(target, player, player);
						}
						return 10 / target.countCards("he");
					},
				})
				.set(
					"targets",
					trigger.targets.filter(target => target !== player && target.isIn())
				)
				.forResult();
		},
		async content(event, trigger, player) {
			const {
				targets: [target],
				name,
			} = event;
			const getNum = player => {
				let num = Math.max(1, player.countMark(`hefeidangshi_count`));
				if (player.hasSkill("hefeiheyuzhangliao") && get.info("friendgongli").isFriendOf(player, "hefei_lidian")) {
					num = 3;
				}
				return num;
			};
			const list = [
				["useCard", `对${get.translation(player)}使用一张非转化且非虚拟的【${get.translation(trigger.card.name)}】`],
				["discard", `弃置${get.cnNumber(getNum(player))}张牌`],
				["damage", `${get.translation(player)}对你造成1点伤害`],
			];
			const canChoose = list
				.map(info => info[0])
				.filter(info => {
					switch (info) {
						case "useCard": {
							return (
								target.countCards("hs", card => {
									if (get.name(card) != trigger.card.name) {
										return false;
									}
									return target.canUse(card, player);
								}) > 0
							);
						}
						case "discard": {
							const num = getNum(player);
							return target.countDiscardableCards(target, "he") >= num;
						}
						default: {
							return true;
						}
					}
				});
			const result =
				canChoose.length > 1
					? await target
							.chooseButton({
								createDialog: ["荡势：请选择一项", [list, "textbutton"]],
								forced: true,
								filterButton(button) {
									return get.event().canChoose?.includes(button.link);
								},
								ai(button) {
									const { player, getNum } = get.event(),
										trigger = get.event().getTrigger();
									if (button.link == "useCard") {
										const cards = player.getCards("hs", card => {
											if (get.name(card) != trigger.card.name) {
												return false;
											}
											return player.canUse(card, trigger.player);
										});
										const check = card => get.effect(trigger.player, card, player, player);
										return cards.length ? check(cards.maxBy(check)) : 0;
									}
									if (button.link == "discard") {
										return get.effect(player, { name: "guohe_copy2" }, player, player) / getNum;
									}
									return get.damageEffect(player, trigger.player, player);
								},
							})
							.set("getNum", getNum(player))
							.set("canChoose", canChoose)
							.forResult()
					: {
							bool: true,
							links: canChoose,
						};
			if (!result?.bool || !result.links?.length) {
				return;
			}
			const type = result.links[0];
			const index = ["useCard", "discard", "damage"].indexOf(type);
			game.log(player, "选择了", "#g【荡势】", "的", "#y选项" + get.cnNumber(index + 1, true));
			switch (type) {
				case "useCard": {
					await target
						.chooseToUse({
							filterCard(card, player, event) {
								if (get.itemtype(card) != "card" || get.name(card) != get.event().cardx) {
									return false;
								}
								return lib.filter.filterCard.apply(this, arguments);
							},
							prompt: `荡势：对${get.translation(player)}使用一张非转化且非虚拟的【${get.translation(trigger.card.name)}】`,
							addCount: false,
							forced: true,
							filterTarget(card, player, target) {
								if (target != get.event().sourcex) {
									return false;
								}
								return lib.filter.filterTarget.apply(this, arguments);
							},
						})
						.set("targetRequired", true)
						.set("complexTarget", true)
						.set("cardx", trigger.card.name)
						.set("sourcex", player);
					break;
				}
				case "discard": {
					const num = Math.min(target.countDiscardableCards(target, "he"), getNum(player));
					player.addMark(`${name}_count`, 1, false);
					player.addTempSkill(`${name}_count`, "roundStart");
					if (num > 0) {
						await target.chooseToDiscard({ position: "he", forced: true, selectCard: num, allowChooseAll: true });
					}
					break;
				}
				default: {
					await target.damage();
				}
			}
			const bool = !player.getStorage("hefeidangshi_choices").includes(type);
			if (bool) {
				for (const name of lib.phaseName) {
					const evt = event.getParent(name);
					if (!evt || evt.name != name) {
						continue;
					}
					player.addTempSkill("hefeidangshi_choices", name + "After");
					player.markAuto("hefeidangshi_choices", [type]);
					await player.draw();
					player.addTempSkill("hefeidangshi_effect", name + "After");
					player.addMark("hefeidangshi_effect", 1, false);
					break;
				}
			}
		},
		subSkill: {
			count: { charlotte: true, onremove: true },
			effect: {
				charlotte: true,
				onremove: true,
				intro: { content: "本阶段出杀次数+#" },
				mod: {
					cardUsable(card, player, num) {
						if (card.name == "sha") {
							return num + player.countMark("hefeidangshi_effect");
						}
					},
				},
			},
			choices: {
				charlotte: true,
				onremove: true,
				marktext: "势",
				intro: {
					content: (storage, player) =>
						`本阶段【荡势】已执行选项：${storage
							.map(item => {
								const index = ["useCard", "discard", "damage"].indexOf(item);
								return `选项${get.cnNumber(index + 1, true)}`;
							})
							.join("、")}`,
				},
			},
		},
	},
	hefeiheyuzhangliao: {
		audio: 2,
		locked: true,
		ai: {
			combo: ["hefeichonglei", "hefeidangshi"],
		},
	},
	//共励
	friendgongli: {
		audio: 2,
		isFriendOf(player, name) {
			return player.getFriends(true).some(target => {
				if (target.identityShown === false) {
					return false;
				}
				return get.nameList(target).some(namex => namex.endsWith(name));
			});
		},
	},
};

export const translate = {
	friendgongli: "共砺",
	friendgongli_info: "空技能，唯一作用是引用确认阵营一致判断时字符写少一些。",
	hefei_zhangliao: "骥张辽",
	hefei_zhangliao_prefix: "骥",
	hefeichonglei: "冲垒",
	hefeichonglei_info: "锁定技。①你的出牌阶段内，所有其他角色的非基本手牌均只能作为【闪】使用或打出。②出牌阶段限X次（X为其他角色数），当你使用的牌被其他角色响应后，或当你响应其他角色使用的牌后，你获得该角色一张手牌。",
	hefeidangshi: "荡势",
	hefeidangshi_info: "当你使用伤害牌结算结束后，你可令一名其他目标角色选择一项：1.对你使用一张非转化、非虚拟且与此牌牌名相同的伤害牌；2.弃置X张牌（X为所有角色本轮选择此项的次数且至少为1）；3.受到你造成的1点伤害。若其选择了本阶段未被执行过的选项，你摸一张牌且本阶段出【杀】次数+1。",
	hefeidangshi_append: `<span style="font-family:yuanli">该技能为海外版本</span>`,
	hefeiheyuzhangliao: "合御",
	hefeiheyuzhangliao_info: `锁定技，①若${get.poptip({
		id: "characterx_hefei_yuejin",
		name: "骥乐进",
		type: "character",
		dialog: "characterDialog",
	})}在场且与你阵营相同，修改${get.poptip("hefeichonglei")}中的“非基本手牌”为“手牌”。②若${get.poptip({
		id: "characterx_hefei_lidian",
		name: "骥李典",
		type: "character",
		dialog: "characterDialog",
	})}在场且与你阵营相同，将${get.poptip("hefeidangshi")}中的X固定为3。`,
	"#hefeichonglei1": "今日何须多言，不过一战而已！",
	"#hefeichonglei2": "纵对千峰万壑，亦当驱前踏破！",
	"#hefeidangshi1": "尔等退路已绝，还不下马受戮！",
	"#hefeidangshi2": "此皆吾敢死之士，尔等可有胆一战？",
	"#hefeidangshi3": "今承天威荡寇，贼子何不束手！",
	"#hefeidangshi4": "敌军已溃，急令追击！",
	"#hefei_zhangliao:die": "人生世间，谁无一死乎……",
};

export const characterTitle = {
	hefei_zhangliao: "气夺三军",
};

export const rank = "a";

export const rarity = "rare";
