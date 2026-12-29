import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	mark_shen_machao: {
		sex: "male",
		group: "shen",
		hp: 4,
		skills: ["mark_shouli", "mark_hengwu"],
		groupInGuozhan: "shu",
		dieAudios: ["shen_machao"],
	},
};

export const skill = {
	//线下标记神马
	mark_shouli: {
		audio: "shouli",
		addMark(player, name) {
			const next = game.createEvent("gainShouli", false);
			next.player = player;
			next.num = 1;
			next.mark = name;
			next.setContent("emptyEvent");
			if (player.countMark(name)) {
				next.hasMark = true;
			}
			player.addMark(name, 1);
			return next;
		},
		changeMark(player, target, name) {
			const num = player.countMark(name);
			const next = game.createEvent("gainShouli", false);
			next.player = target;
			next.num = num;
			next.mark = name;
			next.setContent("emptyEvent");
			if (target.countMark(name)) {
				next.hasMark = true;
			}
			player.removeMark(name, num, false);
			target.addMark(name, num, false);
			game.log(player, "的", `#g“${get.translation(name)}”`, "被移动给了", target);
			return next;
		},
		enable: ["chooseToUse", "chooseToRespond"],
		hiddenCard(player, name) {
			if (name !== "sha" && name !== "shan") {
				return false;
			}
			return !player.getStorage("mark_shouli_used").includes(name) && game.hasPlayer(current => current !== player && current.hasMark(`mark_shouli_${name === "sha" ? "jun" : "li"}`));
		},
		filter(event, player) {
			if (event.responded || event.mark_shouli || event.type === "wuxie") {
				return false;
			}
			return ["sha", "shan"].some(name => {
				if (!game.hasPlayer(current => current !== player && current.hasMark(`mark_shouli_${name === "sha" ? "jun" : "li"}`))) {
					return false;
				}
				if (player.getStorage("mark_shouli_used").includes(name)) {
					return false;
				}
				return event.filterCard(get.autoViewAs({ name: name, storage: { mark_shouli: true }, isCard: true }, "unsure"), player, event);
			});
		},
		filterTarget(card, player, target) {
			if (ui.selected.targets?.length) {
				const owner = ui.selected.targets[0];
				return target === owner.getNext() || target === owner.getPrevious();
			}
			if (target === player) {
				return false;
			}
			const event = _status.event;
			let evt = event;
			if (event._backup) {
				evt = event._backup;
			}
			return ["sha", "shan"].some(name => {
				const card = get.autoViewAs({ name: name, storage: { mark_shouli: true }, isCard: true }, "unsure");
				const mark = `mark_shouli_${name === "sha" ? "jun" : "li"}`;
				if (!target.hasMark(mark) || player.getStorage("mark_shouli_used").includes(name)) {
					return false;
				}
				if (!evt.filterCard(card, player, event)) {
					return false;
				}
				if (name === "sha") {
					return !evt.filterTarget || game.hasPlayer(current => evt.filterTarget(card, player, current));
				}
				return true;
			});
		},
		selectTarget: 2,
		complexTarget: true,
		multitarget: true,
		delay: false,
		locked: false,
		prompt: "将一名其他角色的所有“骏”/“骊”移动至其上家或下家，视为使用或打出一张【杀】/【闪】",
		async content(event, trigger, player) {
			const evt = event.getParent(2);
			evt.set("mark_shouli", true);
			const list = [];
			const backupx = _status.event;
			_status.event = evt;
			["sha", "shan"].forEach(name => {
				const card = get.autoViewAs({ name: name, storage: { mark_shouli: true }, isCard: true }, "unsure");
				const mark = `mark_shouli_${name === "sha" ? "jun" : "li"}`;
				if (!event.targets[0].hasMark(mark) || player.getStorage("mark_shouli_used").includes(name)) {
					return false;
				}
				if (name === "sha") {
					if (!evt.filterCard(card, player, evt)) {
						return false;
					}
					if (evt.filterTarget && !game.hasPlayer(current => evt.filterTarget(card, player, current))) {
						return false;
					}
				} else if (!evt.filterCard(card, player, event)) {
					return false;
				}
				list.push(["", "", name]);
			});
			_status.event = backupx;
			const result =
				list.length > 1
					? await player
							.chooseButton(["狩骊：选择你要视为使用的牌", [list, "vcard"]], true)
							.set("ai", button => Math.random())
							.forResult()
					: {
							bool: true,
							links: list,
						};
			if (!result?.bool) {
				return;
			}
			const name = result.links[0][2];
			const mark = `mark_shouli_${name === "sha" ? "jun" : "li"}`;
			get.info(event.name).changeMark(...event.targets, mark);
			player.addTempSkill("mark_shouli_used");
			player.markAuto("mark_shouli_used", name);
			if (evt.name === "chooseToUse") {
				game.broadcastAll(name => {
					lib.skill.mark_shouli_backup.viewAs = {
						name: name,
						storage: { mark_shouli: true },
						isCard: true,
					};
					lib.skill.mark_shouli_backup.prompt = `选择${get.translation(name)}的目标`;
				}, name);
				evt.set("_backupevent", "mark_shouli_backup");
				evt.backup("mark_shouli_backup");
				evt.set("openskilldialog", `选择${get.translation(name)}的目标`);
				evt.set("norestore", true);
				evt.set("custom", {
					add: {},
					replace: { window() {} },
				});
			} else {
				delete evt.result.used;
				delete evt.result.skill;
				evt.result.card = get.autoViewAs({
					name: name,
					storage: { mark_shouli: true },
					isCard: true,
				});
				evt.result.cards = [];
				evt.redo();
				return;
			}
			evt.goto(0);
		},
		mod: {
			targetInRange(card, player) {
				if (card?.storage?.mark_shouli) {
					return true;
				}
			},
			cardUsable(card, player) {
				if (card?.storage?.mark_shouli) {
					return Infinity;
				}
			},
		},
		ai: {
			respondSha: true,
			respondShan: true,
			skillTagFilter(player, tag) {
				return get.info("mark_shouli").hiddenCard(player, tag === "respondSha" ? "sha" : "shan");
			},
			order: 2,
			result: {
				player(player, target) {
					const att = Math.max(8, get.attitude(player, target));
					if (ui.selected.targets?.length) {
						return 10 + att;
					}
					if (_status.event.type !== "phase") {
						return 9 - att;
					}
					if (!player.hasValueTarget({ name: "sha" }, false)) {
						return 0;
					}
					return 9 - att;
				},
			},
		},
		derivation: ["mark_shouli_jun", "mark_shouli_li"],
		group: "mark_shouli_init",
		global: "mark_shouli_effect",
		subSkill: {
			effect: {
				trigger: {
					player: ["phaseDrawBegin2", "useCardToPlayer", "damageBegin3", "damageBegin4"],
					source: "damageBegin1",
				},
				filter(event, player, name) {
					const target = name === "damageBegin1" ? event.source : event.player;
					if (!target?.isIn() || !game.hasPlayer(current => current.hasSkill("mark_shouli"))) {
						return false;
					}
					const jun = target.countMark("mark_shouli_jun");
					const li = target.countMark("mark_shouli_li");
					if (name === "damageBegin4") {
						if (jun + li <= 0) {
							return false;
						}
						if (event.hasNature()) {
							return true;
						}
						return event.card?.name && ["wanjian", "nanman"].includes(event.card.name);
					}
					if (name === "useCardToPlayer") {
						return event.card?.name === "sha" && jun > 2;
					}
					if (event.name === "damage") {
						return li > 2;
					}
					return (jun > 1 || li > 1) && !event.numFixed;
				},
				async cost(event, trigger, player) {
					event.result = {
						bool: true,
						skill_popup: false,
					};
				},
				async content(event, trigger, player) {
					const name = event.triggername;
					const target = trigger[name === "damageBegin1" ? "source" : "player"];
					const jun = target.countMark("mark_shouli_jun");
					const li = target.countMark("mark_shouli_li");
					const num = game.countPlayer(current => current.hasSkill("mark_shouli"));
					switch (name) {
						case "phaseDrawBegin2": {
							if (jun > 1) {
								trigger.num += num;
							}
							if (li > 1) {
								trigger.num += num;
							}
							break;
						}
						case "useCardToPlayer": {
							trigger.target.addTempSkill("fengyin");
							break;
						}
						case "damageBegin1": {
							if (li > 2) {
								game.setNature(trigger, "thunder");
							}
							if (li > 3) {
								trigger.num += num;
							}
							break;
						}
						case "damageBegin3": {
							if (li > 2) {
								game.setNature(trigger, "thunder");
							}
							if (li > 3) {
								trigger.num += num;
							}
							break;
						}
						default: {
							if (jun > 0 && target.getPrevious()?.isIn() && target.getPrevious() !== target) {
								get.info("mark_shouli").changeMark(target, target.getPrevious(), "mark_shouli_jun");
							}
							if (li > 0 && target.getNext()?.isIn() && target.getNext() !== target) {
								get.info("mark_shouli").changeMark(target, target.getNext(), "mark_shouli_li");
							}
							break;
						}
					}
				},
				locked: false,
				mod: {
					globalFrom(from, to, distance) {
						if (!from.countMark("mark_shouli_jun")) {
							return;
						}
						const num = game.countPlayer(current => current.hasSkill("mark_shouli"));
						return distance - num;
					},
					globalTo(from, to, distance) {
						if (!to.countMark("mark_shouli_li")) {
							return;
						}
						const num = game.countPlayer(current => current.hasSkill("mark_shouli"));
						return distance + num;
					},
				},
			},
			used: {
				charlotte: true,
				onremove: true,
			},
			backup: {
				async precontent(event, trigger, player) {
					event.result._apply_args = { addSkillCount: false };
					player.popup(event.result.card.name, "metal");
					await game.delayx();
					event.getParent().addCount = false;
				},
				filterCard: () => false,
				prompt: "请选择【杀】的目标",
				selectCard: -1,
				log: false,
			},
			init: {
				audio: "mark_shouli",
				trigger: {
					player: "enterGame",
					global: "phaseBefore",
				},
				filter(event, player) {
					if (!game.hasPlayer(current => current !== player)) {
						return false;
					}
					return event.name !== "phase" || game.phaseNumber === 0;
				},
				async cost(event, trigger, player) {
					event.result = {
						bool: true,
						targets: game.filterPlayer(current => current !== player),
					};
				},
				async content(event, trigger, player) {
					const marks = [];
					for (let i = 0; i < 4; i++) {
						marks.push("mark_shouli_li");
						if (i < 3) {
							marks.push("mark_shouli_jun");
						}
					}
					for (const target of event.targets) {
						if (!marks.length) {
							break;
						}
						const mark = marks.randomRemove();
						await get.info("mark_shouli").addMark(target, mark);
					}
				},
			},
			jun: {
				markimage2: "image/card/chitu.png",
				nopop: true,
				intro: {
					name: "骏",
					content(storage, player) {
						const list = ["⚡你计算与其他角色的距离-1", "⚡摸牌阶段你额外摸一张牌", "⚡你使用【杀】指定目标时，令其本回合非锁定技失效"];
						const str = "⚡当你受到属性伤害或【南蛮入侵】、【万箭齐发】造成的伤害时，你将所有“骏”移动至你上家";
						if (typeof storage !== "number" || storage <= 0) {
							return str;
						}
						return `${str}<br>${list.slice(0, storage).join("<br>")}`;
					},
				},
			},
			li: {
				markimage2: "image/card/dilu.png",
				nopop: true,
				intro: {
					name: "骊",
					content(storage, player) {
						const list = ["⚡其他角色计算与你的距离+1", "⚡摸牌阶段你额外摸一张牌", "⚡你造成或受到的伤害视为雷电伤害", "⚡你造成或受到的伤害+1"];
						const str = "⚡当你受到属性伤害或【南蛮入侵】、【万箭齐发】造成的伤害时，你将所有“骊”移动至你下家";
						if (typeof storage !== "number" || storage <= 0) {
							return str;
						}
						return `${str}<br>${list.slice(0, storage).join("<br>")}`;
					},
				},
			},
		},
	},
	mark_hengwu: {
		audio: "hengwu",
		trigger: {
			global: "gainShouli",
		},
		filter(event, player) {
			const mark = event.mark;
			return event.hasMark && event.player.countMark(mark);
		},
		forced: true,
		logTarget: "player",
		async content(event, trigger, player) {
			await player.draw(trigger.player.countMark(trigger.mark));
		},
		ai: {
			combo: "mark_shouli",
		},
	},
};

export const translate = {
	mark_shen_machao: "骏骊神马超",
	mark_shen_machao_prefix: "骏骊|神",
	mark_shouli: "狩骊",
	mark_shouli_info: `①游戏开始时，所有其他角色随机获得1枚“狩骊”（包含3枚“${get.poptip({
		id: "shouli_jun",
		name: "骏",
		type: "character",
		info: `①若你持有的“骏”数量大于：
			<br><li>0，你计算与其他角色的距离-1；
			<br><li>1，摸牌阶段你额外摸一张牌；
			<br><li>2，你使用【杀】指定目标时，令其本回合非锁定技失效。
			<br>②当你受到属性伤害或【南蛮入侵】、【万箭齐发】造成的伤害时，你将所有“骏”移动至你上家。
			`,
	})}”和4枚“${get.poptip({
		id: "shouli_li",
		name: "骊",
		type: "character",
		info: `①若你持有的“骊”数量大于：
			<br><li>0，其他角色计算与你的距离+1；
			<br><li>1，摸牌阶段你额外摸一张牌；
			<br><li>2，你造成或受到的伤害视为雷电伤害；
			<br><li>3，你造成或受到的伤害+1。
			<br>②当你受到属性伤害或【南蛮入侵】、【万箭齐发】造成的伤害时，你将所有“骊”移动至你下家。
			`,
	})}”）②每回合各限一次，你可以选择一项：1.移动一名其他角色的所有“${get.poptip("shouli_li")}”至其的上家或下家，视为使用或打出一张【闪】；2.移动一名其他角色的所有“${get.poptip("shouli_jun")}”至其的上家或下家，视为使用或打出一张无距离次数限制的【杀】。`,
	mark_shouli_append: "<span style='font-family: yuanli'>狩猎开始……</span>",
	mark_shouli_jun: "骏",
	mark_shouli_li: "骊",
	mark_hengwu: "横骛",
	mark_hengwu_info: "锁定技，有“骏”/“骊”的角色获得“骏”/“骊”后，你摸X张牌（X为其拥有的“骏”/“骊”数）。",
};

export const characterTitle = {
	mark_shen_machao: "迅鹭惊雷",
};

export const rank = "a";

export const rarity = "epic";
