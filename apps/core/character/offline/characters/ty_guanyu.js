import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	ty_guanyu: {
		sex: "male",
		group: "shu",
		hp: 5,
		skills: ["tywusheng", "tychengshi", "tyfuwei"],
	},
};

export const skill = {
	//神秘将军-孩子们，其实我没有死
	tywusheng: {
		enable: ["chooseToRespond", "chooseToUse"],
		filterCard(card, player) {
			return get.color(card) === "red";
		},
		position: "hes",
		viewAs: {
			name: "sha",
			storage: {
				tywusheng: true,
			},
		},
		viewAsFilter(player) {
			if (!player.countCards("hes", { color: "red" })) {
				return false;
			}
		},
		async precontent(event, trigger, player) {
			const targets = event.result.targets;
			for (const target of targets) {
				target.addTempSkill("tywusheng_guanjue");
			}
		},
		prompt: "将一张红色牌当杀使用或打出",
		check(card) {
			const val = get.value(card);
			if (_status.event.name === "chooseToRespond") {
				return 1 / Math.max(0.1, val);
			}
			return 5 - val;
		},
		ai: {
			skillTagFilter(player) {
				if (!player.countCards("hes", { color: "red" })) {
					return false;
				}
			},
			respondSha: true,
		},
		subSkill: {
			guanjue: {
				mod: {
					cardEnabled(card, player) {
						let evt = _status.event;
						if (evt.name !== "chooseToUse") {
							evt = evt.getParent("chooseToUse");
						}
						if (!evt || !evt.respondTo) {
							return;
						}
						const cardx = evt.respondTo[1];
						if (!cardx.storage?.tywusheng) {
							return;
						}
						const suit = get.suit(card);
						if (suit !== "unsure" && suit !== get.suit(cardx)) {
							return false;
						}
					},
				},
				charlotte: true,
			},
		},
	},
	tychengshi: {
		trigger: {
			source: "damageSource",
		},
		forced: true,
		usable: 1,
		filter(event, player) {
			if (!_status.currentPhase) {
				return false;
			}
			if (_status.currentPhase !== player && !event.player.isIn()) {
				return false;
			}
			return event.card?.name === "sha" && get.color(event.card) === "red";
		},
		async content(event, trigger, player) {
			if (player === _status.currentPhase) {
				const evt = trigger.getParent("useCard", true);
				if (evt?.addCount !== false) {
					evt.addCount = false;
					const stat = evt.player.getStat().card;
					const name = evt.card.name;
					if (typeof stat[name] === "number") {
						stat[name]--;
					}
				}
			} else if (trigger.player.isIn()) {
				trigger.player.addTempSkill("tychengshi_tiaoxin", { global: "phaseAnyEnd" });
				trigger.player.markAuto("tychengshi_tiaoxin", [player]);
			}
		},
		subSkill: {
			tiaoxin: {
				mark: true,
				intro: {
					content(storage, player) {
						if (!storage || !storage.length) {
							return "无记录";
						}
						if (storage.length > 1) {
							return "不能使用伤害类牌指定任何人";
						}
						return `不能使用伤害类牌指定${get.translation(storage)}以外的角色`;
					},
				},
				charlotte: true,
				onremove: true,
				mod: {
					playerEnabled(card, player, target) {
						if (!get.tag(card, "damage")) {
							return;
						}
						const storage = player.getStorage("tychengshi_tiaoxin");
						if (!storage.length) {
							return;
						}
						if (storage.length > 1 || !player.getStorage("tychengshi_tiaoxin").includes(target)) {
							return false;
						}
					},
				},
			},
		},
	},
	tyfuwei: {
		trigger: {
			global: "damageEnd",
		},
		filter(event, player) {
			if (!player.countCards("he") || !event.player.isIn() || event.player === player) {
				return false;
			}
			if (event.player.getSeatNum() === 1) {
				return true;
			}
			if (get.nameList(event.player).some(name => get.rawName(name) === "刘备")) {
				return true;
			}
		},
		usable: 1,
		seatRelated: true,
		async cost(event, trigger, player) {
			event.result = await player
				.chooseCardTarget({
					prompt: get.prompt(event.skill, trigger.player),
					prompt2: `交给其至多${trigger.num}张牌，然后可以对伤害来源使用至多${trigger.num}张杀`,
					filterCard: true,
					selectCard: [1, trigger.num],
					position: "he",
					filterTarget(card, player, target) {
						return target === _status.event.getTrigger().player;
					},
					ai1(card) {
						return 4 - get.value(card);
					},
					ai2(target) {
						const att = get.attitude(_status.event.player, target);
						return Math.max(0, att);
					},
				})
				.forResult();
		},
		async content(event, trigger, player) {
			const target = event.targets[0];
			const cards = event.cards;
			await player.give(cards, target);
			if (!trigger.source || !trigger.source.isIn() || !player.canUse(get.autoViewAs({ name: "sha" }, "unsure"), trigger.source, false)) {
				return;
			}
			let num = 0;
			while (num < trigger.num) {
				const result = await player
					.chooseToUse(
						function (card, player, event) {
							if (get.name(card) !== "sha") {
								return false;
							}
							return lib.filter.filterCard.apply(this, arguments);
						},
						`抚危：是否对${get.translation(trigger.source)}使用一张杀？（${num}/${trigger.num}）`
					)
					.set("targetRequired", true)
					.set("complexSelect", true)
					.set("complexTarget", true)
					.set("filterTarget", function (card, player, target) {
						if (target !== _status.event.sourcex && !ui.selected.targets.includes(_status.event.sourcex)) {
							return false;
						}
						return lib.filter.targetEnabled.apply(this, arguments);
					})
					.set("sourcex", trigger.source)
					.forResult();
				if (result.bool === false) {
					break;
				}
				num++;
			}
		},
	},
};

export const translate = {
	ty_guanyu: "神秘将军",
	ty_guanyu_ab: "牢关羽",
	ty_guanyu_prefix: "牢",
	tywusheng: "武圣",
	tywusheng_info: "你可以将一张红色牌当【杀】使用或打出。你以此法使用的【杀】仅能被与此牌花色相同的【闪】抵消。",
	tychengshi: "乘势",
	tychengshi_info: "锁定技，每回合限一次，当你于回合内/回合外使用红色【杀】造成伤害后，你令此牌不计入次数/令受伤角色此阶段不能使用伤害类牌指定除你以外的角色为目标。",
	tyfuwei: "抚危",
	tyfuwei_info: "每回合限一次，当一号位或「刘备」受到伤害后，你可以交给其至多X张牌，然后可以对伤害来源依次使用至多X张【杀】（X为受到伤害点数）。",
};

export const characterTitle = {
	ty_guanyu: "卷土重来",
};

export const characterIntro = {
	ty_guanyu: "危难之间，一神秘将军挺身而出，与刘备协力御敌，其人面目刚毅，铁甲覆身，临危不惧。二人同进共退，配合无间，见久攻不下，刺客突施冷箭，直指刘备要害。神秘将军惊觉异常，以及身为盾，挡下夺命之矢。箭铁透甲入骨，其而持人巍然不动，手持青龙刀：“吾兄，大汉之未来，望汝承载矣！”继而持刀冲阵，化为清风。",
};

export const rank = "bp";

export const rarity = "epic";
