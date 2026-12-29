import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	gaogan: {
		sex: "male",
		group: "qun",
		hp: 4,
		skills: ["juguan"],
	},
};

export const skill = {
	//高干
	juguan: {
		audio: 2,
		enable: "phaseUse",
		usable: 1,
		filter(event, player) {
			return (
				event.filterCard(
					{
						name: "sha",
					},
					player,
					event
				) ||
				event.filterCard(
					{
						name: "juedou",
					},
					player,
					event
				)
			);
		},
		chooseButton: {
			dialog() {
				return ui.create.dialog("拒关", [["sha", "juedou"], "vcard"]);
			},
			filter(button, player) {
				var evt = _status.event.getParent();
				return evt.filterCard(
					{
						name: button.link[2],
					},
					player,
					evt
				);
			},
			check(button) {
				return (
					_status.event.player.getUseValue({
						name: button.link[2],
					}) * (button.link[2] == "juedou" ? 3 : 1)
				);
			},
			backup(links) {
				return {
					audio: "juguan",
					viewAs: { name: links[0][2] },
					filterCard: true,
					check(card) {
						return 6 - get.value(card);
					},
					position: "hs",
					onuse(result, player) {
						player.addTempSkill("juguan_effect");
					},
				};
			},
			prompt(links) {
				return "将一张手牌当做" + get.translation(links[0][2]) + "使用";
			},
		},
		ai: {
			order(item, player) {
				return Math.max(get.order({ name: "sha" }), get.order({ name: "juedou" })) + 0.2;
			},
			result: { player: 1 },
		},
		subSkill: {
			effect: {
				trigger: { global: "damage" },
				forced: true,
				charlotte: true,
				firstDo: true,
				silent: true,
				popup: false,
				filter(event, player) {
					var evt = event.getParent("useCard");
					return event.card && evt && event.card == evt.card && evt.skill == "juguan_backup" && evt.player == player;
				},
				async content(event, trigger, player) {
					player.addSkill("juguan_draw");
					player.markAuto("juguan_draw", [trigger.player]);
				},
			},
			draw: {
				audio: "juguan",
				trigger: { player: "phaseDrawBegin" },
				forced: true,
				charlotte: true,
				onremove: true,
				async content(event, trigger, player) {
					player.removeSkill("juguan_draw");
					if (!trigger.numFixed) {
						trigger.num += 2;
					}
				},
				group: "juguan_clear",
				intro: {
					content: "若没有受到$的伤害，则下个摸牌阶段多摸两张牌",
				},
			},
			clear: {
				trigger: { player: "damage" },
				forced: true,
				charlotte: true,
				firstDo: true,
				silent: true,
				popup: false,
				filter(event, player) {
					return player.storage.juguan_draw && player.storage.juguan_draw.includes(event.source);
				},
				async content(event, trigger, player) {
					player.unmarkAuto("juguan_draw", [trigger.source]);
					if (!player.storage.juguan_draw || !player.storage.juguan_draw.length) {
						player.removeSkill("juguan_draw");
					}
				},
			},
		},
	},
	//OL鲍三娘
	olwuniang: {
		audio: "xinfu_wuniang",
		trigger: { player: "useCardAfter" },
		usable: 1,
		filter(event, player) {
			return event.card.name == "sha" && event.targets.length == 1 && event.targets[0].isIn();
		},
		logTarget: "targets",
		async content(event, trigger, player) {
			const target = trigger.targets[0];
			await target
				.chooseToUse(
					function (card, player, event) {
						if (get.name(card) != "sha") {
							return false;
						}
						return lib.filter.filterCard.apply(this, arguments);
					},
					"武娘：是否对" + get.translation(player) + "使用一张杀？"
				)
				.set("targetRequired", true)
				.set("complexSelect", true)
				.set("complexTarget", true)
				.set("filterTarget", function (card, player, target) {
					if (target != _status.event.sourcex && !ui.selected.targets.includes(_status.event.sourcex)) {
						return false;
					}
					return lib.filter.filterTarget.apply(this, arguments);
				})
				.set("sourcex", player);
			player.addTempSkill("olwuniang2");
			player.addMark("olwuniang2", 1, false);
			await player.draw();
		},
	},
	olwuniang2: {
		onremove: true,
		charlotte: true,
		mod: {
			cardUsable(card, player, num) {
				if (card.name == "sha") {
					return num + player.countMark("olwuniang2");
				}
			},
		},
	},
	olxushen: {
		derivation: "olzhennan",
		audio: "xinfu_xushen",
		trigger: { player: "dying" },
		limited: true,
		skillAnimation: true,
		animationColor: "fire",
		filter(event, player) {
			return player.hp < 1;
		},
		async content(event, trigger, player) {
			player.awakenSkill(event.name);
			player.addSkills("olzhennan");
			await player.recover(1 - player.hp);
			if (
				!player.isDying() &&
				!game.hasPlayer(function (current) {
					return current.name1 == "guansuo" || current.name2 == "guansuo";
				})
			) {
				const result = await player
					.chooseTarget(function (card, player, current) {
						return current != player && current.hasSex("male");
					}, "许身：是否令一名其他男性角色选择是否将其武将牌替换为“关索”？")
					.set("ai", function (target) {
						return get.attitude(_status.event.player, target) - 4;
					})
					.forResult();
				if (!result.bool) {
					event.finish();
					return;
				}
				const target = result.targets[0];
				event.target = target;
				player.line(target, "fire");
				const result2 = await target.chooseBool("许身：是否将自己的一张武将牌替换为“关索”？").forResult();
				if (result2.bool) {
					if (target.name2 != undefined) {
						event._result = await target.chooseControl(target.name1, target.name2).set("prompt", "请选择要更换的武将牌").forResult();
					} else {
						event._result = { control: target.name1 };
					}
					await target.reinitCharacter(event._result.control, "guansuo");
				} else {
					event.finish();
					return;
				}
			} else {
				event.finish();
				return;
			}
		},
	},
	olzhennan: {
		audio: "xinfu_zhennan",
		enable: "phaseUse",
		usable: 1,
		viewAs: { name: "nanman" },
		filterCard: true,
		selectCard() {
			if (ui.selected.targets.length) {
				return [ui.selected.targets.length, Math.min(ui.selected.targets.length + 1, game.players.length - 1)];
			}
			return [1, Infinity];
		},
		check(card) {
			var player = _status.event.player;
			if (
				game.countPlayer(function (current) {
					return current != player && player.canUse("nanman", current) && get.effect(current, { name: "nanman" }, player, player) > 0;
				}) <= ui.selected.cards.length
			) {
				return 0;
			}
			return 6 - get.value(card);
		},
		selectTarget() {
			return ui.selected.cards.length;
		},
		allowChooseAll: true,
		ai: {
			order: 2,
		},
		group: "olzhennan2",
	},
	olzhennan2: {
		trigger: { target: "useCardToBefore" },
		forced: true,
		locked: false,
		audio: "olzhennan",
		sourceSkill: "olzhennan",
		filter(event, player) {
			return event.card.name == "nanman";
		},
		async content(event, trigger, player) {
			trigger.cancel();
		},
	},
};

export const translate = {
	olwuniang: "武娘",
	olwuniang_info: "每回合限一次，当你于回合内使用的【杀】结算完成后，若此【杀】对应的目标数为1，则你可以令目标角色选择是否对你使用【杀】。你于其选择结算完成后摸一张牌，且本回合内使用【杀】的次数上限+1。",
	olxushen: "许身",
	olxushen_info: `限定技，当你进入濒死状态时，你可将体力回复至1点并获得技能${get.poptip("olzhennan")}。然后若场上没有存活的${get.poptip({
		id: "character_guansuo",
		name: "关索",
		type: "character",
		dialog: "characterDialog",
	})}，则你可以令一名其他男性角色选择是否将一张武将牌替换为${get.poptip("character_guansuo")}。`,
	olzhennan: "镇南",
	olzhennan2: "镇南",
	olzhennan_info: "【南蛮入侵】对你无效。出牌阶段限一次，你可以将任意张手牌当做【南蛮入侵】对等量的角色使用。",
	gaogan: "高干",
	juguan: "拒关",
	juguan_backup: "拒关",
	juguan_info: "出牌阶段限一次，你可将一张手牌当【杀】或【决斗】使用。若受到此牌伤害的角色未在你的下回合开始前对你造成过伤害，你的下个摸牌阶段摸牌数+2。",
	"#juguan1": "吾欲自立，举兵拒关。",
	"#juguan2": "自立门户，拒关不开。",
	"#gaogan:die": "天不助我！",
};

export const characterTitle = {
	gaogan: "才志宏邈",
};

export const characterIntro = {
	gaogan: "高干（？~206年），字元才，陈留郡圉县（今河南杞县圉镇）人。东汉末年并州割据将领，蜀郡太守高躬之子、大将军袁绍外甥。出身陈留高氏，才志弘邈，文武秀出。早年联合荀谌游说韩馥让出冀州牧。袁绍平定河北后，以为并州牧。官渡之战时，在西线配合作战。因曹操早有准备，没有实质进展。袁绍死后，袁谭、袁尚与曹操大战于黎阳郡时，联合郭援攻打平阳郡，为马腾为首关中将领所败，郭援为庞德所斩。袁尚败走中山郡后，出降于曹操，仍为并州刺史。建安十年，兴兵反曹，固守壶关，成功抵挡乐进进攻。得知曹操亲征后，留下别将守城，亲往匈奴呼厨泉求救，没有成功。引兵攻略河东郡，屡为钟繇、张既所败。建安十一年，投奔荆州刘表。途经上洛时，为上洛都尉捕斩之。",
};

export const rank = "b";

export const rarity = "rare";
