import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	dm_sunquan: {
		sex: "male",
		group: "wu",
		hp: 4,
		skills: ["olquanyu", "oltianen", "olqiangang"],
	},
};

export const skill = {
	//魔孙权
	olquanyu: {
		init(player, skill) {
			player.storage[skill] ??= new Map([]);
		},
		audio: 2,
		trigger: {
			global: "roundStart",
			player: "useCardToPlayer",
		},
		filter(event, player) {
			if (event.name === "useCardToPlayer") {
				if (event.card.name !== "sha" || !event.isFirstTarget || event.targets.length > 1) return false;
				const storage = player.getStorage("olquanyu", new Map([])).get(player) ?? [[], undefined];
				const choice = storage[1],
					filter = lib.skill[choice]?.filter;
				if (!choice) return false;
				return filter ? filter(event, player) : true;
			}
			return game.hasPlayer(target => (player.getStorage("olquanyu", new Map([])).get(target) ?? [[], undefined])[0].length < 6);
		},
		forced: true,
		logTarget(event, player) {
			if (event.name === "useCardToPlayer") return event.target;
			return game.filterPlayer(target => (player.getStorage("olquanyu", new Map([])).get(target) ?? [[], undefined])[0].length < 6).sortBySeat(player);
		},
		async content(event, trigger, player) {
			if (trigger.name === "useCardToPlayer") {
				const choice = player.getStorage("olquanyu", new Map([])).get(player)?.[1];
				if (choice) await lib.skill[choice].contentx(trigger, player);
				return;
			}
			const result = await game
				.chooseAnyOL(
					event.targets,
					(target, player) => {
						const choosed = (player.getStorage("olquanyu", new Map([])).get(target) ?? [[], undefined])[0];
						const choices = ["baihong", "qingming", "bixie", "zidian", "baili", "liuxing"].map(i => `olquanyu_${i}`);
						return target
							.chooseButton(
								[
									'###权御###<div class="text center">请选择一项“权御”效果</div>',
									[choices.slice(0, 3).map(i => [i, lib.skill[i].description]), "tdnodes"],
									[choices.slice(3).map(i => [i, lib.skill[i].description]), "tdnodes"],
									[
										dialog => {
											dialog.buttons.forEach(i => {
												i.style.setProperty("width", "120px", "important");
												i.style.setProperty("text-align", "center", "important");
											});
										},
										"handle",
									],
								],
								true
							)
							.set("choosed", choosed)
							.set("filterButton", button => {
								return !get.event().choosed?.includes(button.link);
							})
							.set("ai", () => 1 + Math.random())
							.set("_global_waiting", true);
					},
					[player]
				)
				.forResult();
			if (result) {
				player.addTempSkill("olquanyu_clear", "roundStart");
				let num = 0,
					choice = result.get(player)?.links?.[0];
				for (const [target, result2] of result.entries()) {
					const choice2 = result2.links?.[0];
					if (!choice2) continue;
					player.storage.olquanyu ??= new Map([]);
					const choosed = (player.storage.olquanyu.get(target) ?? [[], undefined])[0];
					const choices = [...choosed, choice2];
					player.storage.olquanyu.set(target, [choices, choice2]);
					game.broadcast((player, storage) => (player.storage.olquanyu = storage), player, player.storage.olquanyu);
					const rumo = player.hasSkill("olqiangang_effect") && target !== player;
					for (const i of choices) {
						if (!rumo) target.removeTip(i);
						target.unmarkSkill(i);
					}
					const func = (target, choices, choice) => {
						for (const i of choices) target.addTip(i, lib.skill[i].description, false, { width: "fit-content" }, true);
						target.markSkill(choice, null, null, true);
						if (target.marks[choice]?.firstChild.innerHTML) {
							target.marks[choice].firstChild.innerHTML = lib.skill[choice].intro.name.slice(0, target.marks[choice].firstChild.innerHTML.length);
						}
					};
					if (player === game.me) func(target, rumo ? choices : [choice2], choice2);
					else if (player.isOnline2()) player.send(func, target, rumo ? choices : [choice2], choice2);
					if (target === game.me) func(target, rumo ? choices : [choice2], choice2);
					else if (target.isOnline2()) target.send(func, target, rumo ? choices : [choice2], choice2);
					if (choice2 === (choice || player.getStorage("olquanyu", new Map([])).get(player)?.[1]) && num < 3) num++;
				}
				if (num > 0) await player.draw(num);
			}
		},
		mod: {
			cardUsableTarget(card, player, target) {
				const storage = player.getStorage("olquanyu", new Map([])).get(player) ?? [[], undefined];
				if (storage[1] === "olquanyu_liuxing" && card.name === "sha" && ![...ui.selected.targets].remove(target).length) return true;
			},
		},
		ai: {
			unequip_ai: true,
			skillTagFilter(player, tag, arg) {
				if (!arg?.card || !arg.target || arg.card.name !== "sha" || !![...ui.selected.targets].remove(arg.target).length) return false;
				const storage = player.getStorage("olquanyu", new Map([])).get(player) ?? [[], undefined];
				return storage[1] === "olquanyu_bixie";
			},
		},
		subSkill: {
			clear: {
				charlotte: true,
				onremove(player) {
					for (const target of game.filterPlayer()) {
						if (!player.getStorage("olquanyu", new Map([])).has(target)) return;
						const [choices, choice] = player.storage.olquanyu.get(target);
						if (!player.hasSkill("olqiangang_effect") || target === player) target.removeTip(choice);
						target.unmarkSkill(choice);
						player.storage.olquanyu.set(target, [choices, undefined]);
						game.broadcast((player, storage) => (player.storage.olquanyu = storage), player, player.storage.olquanyu);
					}
				},
			},
			baihong: {
				description: "伤害+1",
				intro: {
					name: "白虹",
					content: ["伤害+1", '<span style="font-family:yuanli">“白虹贯苍穹，挥刃血溅宫”</span>'].join("<br><br>"),
				},
				async contentx(trigger, player) {
					trigger.getParent().baseDamage++;
					game.log(trigger.card, "造成的伤害+1");
				},
			},
			qingming: {
				description: "目标+1",
				intro: {
					name: "青冥",
					content: ["目标+1", '<span style="font-family:yuanli">“刃似寒潭水，剑出搠空明”</span>'].join("<br><br>"),
				},
				filter(evt, player) {
					const event = evt.getParent();
					return game.hasPlayer(target => {
						if (event.targets.includes(target)) return false;
						return lib.filter.targetEnabled2(event.card, player, target) && lib.filter.targetInRange(event.card, player, target);
					});
				},
				async contentx(evt, player) {
					const trigger = evt.getParent();
					const targets = game.filterPlayer(target => {
						if (trigger.targets.includes(target)) return false;
						return lib.filter.targetEnabled2(trigger.card, player, target) && lib.filter.targetInRange(trigger.card, player, target);
					});
					if (!targets.length) return;
					const result =
						targets.length > 1
							? await player
									.chooseTarget(
										`权御：为${get.translation(trigger.card)}额外选择一个目标`,
										(card, player, target) => {
											const trigger = get.event().triggerx;
											if (trigger.targets?.includes(target)) return false;
											return lib.filter.targetEnabled2(trigger.card, player, target) && lib.filter.targetInRange(trigger.card, player, target);
										},
										true
									)
									.set("triggerx", trigger)
									.set("ai", target => {
										const { player, triggerx: trigger } = get.event();
										return get.effect(target, trigger.card, player, player);
									})
									.forResult()
							: { bool: true, targets };
					if (result?.bool && result.targets?.length) {
						const targets = result.targets.sortBySeat();
						player.line(targets);
						trigger.targets.addArray(targets);
						game.log(targets, "成为了", trigger.card, "的额外目标");
					}
				},
			},
			bixie: {
				description: "无视防具",
				intro: {
					name: "辟邪",
					content: ["无视防具", '<span style="font-family:yuanli">“神锋所向诛邪恶，利刃飞出鬼魅惊”</span>'].join("<br><br>"),
				},
				async contentx(trigger, player) {
					trigger.target.addTempSkill("qinggang2");
					trigger.target.storage.qinggang2.add(trigger.card);
					trigger.target.markSkill("qinggang2");
				},
			},
			zidian: {
				description: "不可响应",
				intro: {
					name: "紫电",
					content: ["不可响应", '<span style="font-family:yuanli">“恰似明空紫电生，神兵舞起快如风”</span>'].join("<br><br>"),
				},
				filter(event, player) {
					return !event.getParent().directHit.includes(event.target);
				},
				async contentx(trigger, player) {
					trigger.getParent().directHit.add(trigger.target);
					game.log(trigger.target, "不可响应", trigger.card);
				},
			},
			baili: {
				description: "额外结算",
				intro: {
					name: "百里",
					content: ["额外结算", '<span style="font-family:yuanli">“锋芒震四方，可息天下兵”</span>'].join("<br><br>"),
				},
				async contentx(trigger, player) {
					trigger.getParent().effectCount++;
					game.log(trigger.card, "额外结算一次");
				},
			},
			liuxing: {
				description: "无次数",
				intro: {
					name: "流星",
					content: ["无次数限制", '<span style="font-family:yuanli">“流行飞玉弹，破阵清边尘”</span>'].join("<br><br>"),
				},
				filter(event, player) {
					return event.getParent().addCount !== false;
				},
				async contentx(trigger, player) {
					trigger.getParent().addCount = false;
					const stat = player.getStat().card,
						name = trigger.card.name;
					if (typeof stat[name] === "number") stat[name]--;
					game.log(trigger.card, "不计入次数");
				},
			},
		},
	},
	oltianen: {
		audio: 3,
		trigger: { player: "useCardToPlayered" },
		filter(event, player) {
			if (!event.isFirstTarget || event.targets.length > 1) return false;
			const playerChoice = (player.getStorage("olquanyu", new Map([])).get(player) ?? [[], undefined])[1];
			const targetChoice = (player.getStorage("olquanyu", new Map([])).get(event.target) ?? [[], undefined])[1];
			if (!playerChoice || !targetChoice) return false;
			return !player.getStorage("oltianen_used").includes(playerChoice === targetChoice);
		},
		forced: true,
		logTarget: "target",
		async content(event, trigger, player) {
			const target = trigger.target;
			player.addTempSkill("oltianen_used");
			const playerChoice = player.getStorage("olquanyu", new Map([])).get(player)?.[1];
			const targetChoice = player.getStorage("olquanyu", new Map([])).get(target)?.[1];
			player.markAuto("oltianen_used", [playerChoice === targetChoice]);
			if (playerChoice === targetChoice) {
				const card = get.cardPile("sha");
				if (card) {
					player.addSkill("oltianen_effect");
					const next = player.gain(card, "gain2");
					next.gaintag.add("oltianen_effect");
					await next;
				}
			} else {
				const cards = target.getDiscardableCards(player, "he");
				if (cards.length) {
					const next = target.discard(cards.randomGet());
					next.discarder = player;
					await next;
				}
				if (player.getStorage("olquanyu", new Map([])).get(target)?.[0]?.length < 6) {
					player.logSkill("olquanyu", target);
					const next = game.createEvent("olquanyu");
					next.player = player;
					next.targets = [target];
					next._trigger = event;
					next.setContent(lib.skill.olquanyu.content);
					await next;
				}
			}
		},
		ai: { combo: "olquanyu" },
		subSkill: {
			used: {
				charlotte: true,
				onremove: true,
			},
			effect: {
				charlotte: true,
				mod: {
					ignoredHandcard(card, player) {
						if (card.hasGaintag("oltianen_effect")) return true;
					},
					cardDiscardable(card, player, name) {
						if (name === "phaseDiscard" && card.hasGaintag("oltianen_effect")) return false;
					},
				},
			},
		},
	},
	olqiangang: {
		audio: 3,
		enable: "phaseUse",
		filter(event, player) {
			return !player.hasSkill("olrumo", null, false, false) && player.hasSkill("oltianen", null, false, false);
		},
		skillAnimation: true,
		animationColor: "wood",
		manualConfirm: true,
		async content(event, trigger, player) {
			player.addSkill("olrumo");
			await player.removeSkills("oltianen");
			player.addSkill(`${event.name}_effect`);
		},
		ai: {
			combo: "olquanyu",
			order(item, player) {
				return get.order({ name: "sha" }, player) + 0.1;
			},
			result: {
				player(player) {
					const playerChoice = (player.getStorage("olquanyu", new Map([])).get(player) ?? [[], undefined])[1];
					return player.countCards("hs", card => {
						if (card.name !== "sha" || !player.hasUseTarget(card)) return false;
						return game.hasPlayer(target => {
							if (!player.canUse(card, target) || get.effect(target, card, player, player) < 0) return false;
							const targetChoices = (player.getStorage("olquanyu", new Map([])).get(target) ?? [[], undefined])[0];
							return [playerChoice, ...targetChoices].unique().length > 3;
						});
					});
				},
			},
		},
		derivation: "olrumo",
		subSkill: {
			effect: {
				charlotte: true,
				init(player) {
					for (const target of game.filterPlayer()) {
						if (target === player) continue;
						const choices = (player.getStorage("olquanyu", new Map([])).get(target) ?? [[], undefined])[0];
						if (!choices.length) continue;
						const func = (player, target, choices) => {
							for (const i of choices) target.addTip(i, lib.skill[i].description, false, { width: "fit-content" }, true);
						};
						if (player === game.me) func(player, target, choices);
						else if (player.isOnline2()) player.send(func, player, target, choices);
						if (target === game.me) func(player, target, choices);
						else if (target.isOnline2()) target.send(func, player, target, choices);
					}
				},
				onChooseToUse(event) {
					event.targetprompt2.add(target => {
						const player = get.player(),
							card = get.card();
						if (!card || card.name !== "sha" || !target.classList.contains("selectable")) return false;
						const choices = (player.getStorage("olquanyu", new Map([])).get(target) ?? [[], undefined])[0];
						if (choices.length) return `<span class='bluetext'>${choices.map(i => lib.skill[i].intro.name[0]).join("")}</span>`;
					});
				},
				audio: "olqiangang",
				trigger: { player: "useCardToPlayer" },
				filter(event, player) {
					if (event.card.name !== "sha" || !event.isFirstTarget || event.targets.length > 1) return false;
					const storage = player.getStorage("olquanyu", new Map([])).get(event.target);
					return storage?.[0]?.some(choice => {
						const filter = lib.skill[choice]?.filter;
						return filter ? filter(event, player) : true;
					});
				},
				forced: true,
				logTarget: "target",
				async content(event, trigger, player) {
					const storage = player.getStorage("olquanyu", new Map([])).get(trigger.target);
					for (const choice of storage?.[0] || []) {
						const filter = lib.skill[choice]?.filter;
						if (filter ? filter(trigger, player) : true) await lib.skill[choice].contentx(trigger, player);
					}
				},
				mod: {
					cardUsableTarget(card, player, target) {
						const storage = player.getStorage("olquanyu", new Map([])).get(target) ?? [[], undefined];
						if (storage[1] === "olquanyu_liuxing" && card.name === "sha" && ![...ui.selected.targets].remove(target).length) return true;
					},
				},
				ai: {
					unequip_ai: true,
					skillTagFilter(player, tag, arg) {
						if (!arg?.card || !arg.target || arg.card.name !== "sha" || !![...ui.selected.targets].remove(arg.target).length) return false;
						const storage = player.getStorage("olquanyu", new Map([])).get(arg.target) ?? [[], undefined];
						return storage[1] === "olquanyu_bixie";
					},
				},
			},
		},
	},
};

export const translate = {
	dm_sunquan: "魔孙权",
	dm_sunquan_prefix: "魔",
	olquanyu: "权御",
	olquanyu_info: `锁定技，每轮开始时，你令所有角色同时选择一项其本局未选择过的“${get.poptip({
		id: "quanyu_effect",
		name: "权御",
		type: "character",
		info: "<li>白虹：伤害+1<br><li>青冥：目标+1<br><li>辟邪：无视防具<br><li>紫电：不可响应<br><li>百里：额外结算<br><li>流星：无次数限制",
	})}”效果，然后你摸X张牌（X为与你选择效果相同的角色数且至多为3）。你使用的指定唯一目标的【杀】附带你本轮所选的“权御”效果。`,
	oltianen: "天恩",
	oltianen_effect: "不计上限",
	oltianen_info: `锁定技，每回合各限一次，你使用牌指定唯一目标后：若本轮你与其选择的“权御”效果不同，你随机弃置其一张牌，对其发动一次${get.poptip("olquanyu")}；若与你相同，你从牌堆获得一张不计入手牌上限的【杀】。`,
	olqiangang: "乾纲",
	olqiangang_info: `出牌阶段，你可${get.poptip("rule_rumo")}，失去${get.poptip("oltianen")}，然后本局你使用指定唯一目标的【杀】均执行目标所选择过的所有“权御”效果。`,
	"#olquanyu1": "百川奔流入海，却尽入朕之彀中。",
	"#olquanyu2": "恩威予取，功过皆在朕心。",
	"#oltianen1": "臣是薪，恩是火，莫让朕寒了心。",
	"#oltianen2": "雷霆雨露，俱是朕赏你的。",
	"#oltianen3": "庙堂之上，贤良忠臣独汝一人？",
	"#olqiangang1": "清浊之分，朕说无用便是无用。",
	"#olqiangang2": "这天下欠朕的，该还了。",
	"#olqiangang3": "朕心即天意，卿当跪听天怒！",
	"#dm_sunquan:die": "朕非朕，天下皆朕！",
};

export const characterTitle = {
	//ol_sunxiu: "弥殇的景君", //暂无称号，先取别的称号顶替一下
	//ol_sb_zhaoyun: "七进七出", //暂无称号，先取别的称号顶替一下
	//ol_sb_zhangfei: "义付桃园", //暂无称号，先取别的称号顶替一下
	//ol_sb_jushou: "忠不逢时", //暂无称号，先取别的称号顶替一下
	//ol_re_yujin: "",
	dm_sunquan: "隳堕的英谋",
};

export const rank = "a";

export const rarity = "legend";
