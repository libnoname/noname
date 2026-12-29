import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	dc_sp_machao: {
		sex: "male",
		group: "qun",
		hp: 4,
		skills: ["twodcspzhuiji", "twodcspshichou"],
		dieAudios: ["sp_machao"],
	},
};

export const skill = {
	//SP马超二号
	twodcspzhuiji: {
		audio: "zhuiji",
		audioname2: { matie: "zhuiji_matie" },
		trigger: { player: "useCardAfter" },
		filter(event, player) {
			return event.targets?.some(i => i !== player && !player.getStorage("twodcspzhuiji_buff").includes(i));
		},
		forced: true,
		logTarget(event, player) {
			return event.targets.filter(i => i !== player && !player.getStorage("twodcspzhuiji_buff").includes(i));
		},
		async content(event, trigger, player) {
			player.addTempSkill("twodcspzhuiji_buff");
			player.markAuto("twodcspzhuiji_buff", event.targets);
		},
		subSkill: {
			buff: {
				charlotte: true,
				onremove: true,
				mod: {
					globalFrom(from, to) {
						if (from.getStorage("twodcspzhuiji_buff").includes(to)) {
							return -Infinity;
						}
					},
				},
				intro: { content: "计算与$的距离视为1" },
			},
		},
	},
	zhuiji_matie: { audio: 2 },
	twodcspshichou: {
		mod: {
			cardUsable(card, player) {
				if (get.name(card, player) === "sha" && card.storage?.twodcspshichou) {
					return Infinity;
				}
			},
		},
		audio: "ol_shichou",
		enable: "phaseUse",
		viewAs: {
			name: "sha",
			storage: { twodcspshichou: true },
		},
		position: "hes",
		viewAsFilter(player) {
			return (
				player.countCards("hes", card => {
					return lib.skill.twodcspshichou.filterCard(card, player);
				}) > 0
			);
		},
		filterCard(card, player) {
			const color = player.getStorage("twodcspshichou_used", [[], []])[0];
			return !color.includes(get.color(card));
		},
		filterTarget(card, player, target) {
			const targetsx = player.getStorage("twodcspshichou_used", [[], []])[1];
			if (targetsx.length > 0 && !targetsx.includes(target)) {
				return false;
			}
			return lib.filter.filterTarget(card, player, target);
		},
		async precontent(event, trigger, player) {
			const { result } = event;
			event.getParent().addCount = false;
			player.addTempSkill("twodcspshichou_used");
			const storage = player.getStorage("twodcspshichou_used");
			storage[0].add(get.color(result.card));
		},
		ai: {
			order(item, player) {
				return get.order({ name: "sha" }, player) + 0.1;
			},
		},
		subSkill: {
			used: {
				init(player, skill) {
					player.storage[skill] = [[], []];
				},
				onremove: true,
				group: "twodcspshichou_directHit",
			},
			directHit: {
				charlotte: true,
				trigger: { player: "useCardToBegin" },
				filter(event, trigger, player) {
					if (!event.target?.isIn()) {
						return false;
					}
					return event.card.name === "sha" && event.skill === "twodcspshichou";
				},
				forced: true,
				popup: false,
				async content(event, trigger, player) {
					const { card, target } = trigger;
					const storage = player.getStorage("twodcspshichou_used");
					storage[1].add(trigger.target);
					let func;
					let prompt;
					if (get.color(card) === "red") {
						prompt = "弃置一张装备牌，否则无法响应此【杀】";
						func = function (card) {
							return get.type(card) === "equip";
						};
					} else if (get.color(card) === "black") {
						prompt = "弃置一张黑色手牌，否则无法响应此【杀】";
						func = function (card) {
							return get.color(card) === "black" && get.position(card) === "h";
						};
					} else {
						return;
					}
					const { bool } = await target
						.chooseToDiscard("he", func, prompt)
						.set("ai", card => {
							const player = get.player();
							const trigger = get.event().getTrigger();
							if (get.effect(player, trigger.card, trigger.player, player) >= 0) {
								return 0;
							}
							const num = player.countCards("hs", { name: "shan" });
							if (num === 0) {
								return 0;
							}
							if (card.name === "shan" && num <= 1) {
								return 0;
							}
							return 8 - get.value(card);
						})
						.forResult();
					if (!bool) {
						trigger.set("directHit", true);
						game.log(target, "不可响应", card);
					}
				},
			},
		},
	},
	//SP马超一号
	onedcspzhuiji: {
		audio: "zhuiji",
		trigger: { player: "phaseUseEnd" },
		filter(event, player) {
			return (
				player.getHistory("sourceDamage", evt => {
					return evt.getParent("phaseUse") === event;
				}).length > 0
			);
		},
		async cost(event, trigger, player) {
			const result = await player
				.chooseTarget(get.prompt2(event.skill))
				.set("filterTarget", (card, player, target) => {
					return get.event().targets.includes(target);
				})
				.set(
					"targets",
					player
						.getHistory("sourceDamage", evt => {
							return evt.getParent("phaseUse") === trigger;
						})
						.map(evt => evt.player)
				)
				.set("ai", target => {
					const sha = get.autoViewAs({ name: "sha" });
					return get.effect(target, sha, get.player());
				})
				.forResult();
			event.result = result;
		},
		async content(event, trigger, player) {
			const {
				targets: [target],
			} = event;
			let numx = player
				.getHistory("sourceDamage", evt => {
					return evt.player === target && evt.getParent("phaseUse") === trigger;
				})
				.reduce((num, evt) => num + evt.num, 0);
			const sha = get.autoViewAs({ name: "sha", isCard: true });
			while (numx--) {
				if (player.canUse(sha, target, false)) {
					await player.useCard(sha, target, false);
				}
			}
		},
	},
	onedcspshichou: {
		audio: "ol_shichou",
		trigger: {
			player: "useCardAfter",
		},
		filter(event, player) {
			if (event.card.name !== "sha") {
				return false;
			}
			return (
				player.getHistory("sourceDamage", evt => {
					return evt.card === event.card;
				}).length === 0
			);
		},
		direct: true,
		clearTime: true,
		async content(event, trigger, player) {
			const { targets } = trigger;
			const next = player.chooseToUse();
			next.set(
				"targets",
				game.filterPlayer(current => {
					return targets.includes(current) && trigger.targets.includes(current);
				})
			);
			next.set("openskilldialog", get.prompt2("onedcspshichou"));
			next.set("norestore", true);
			next.set("_backupevent", "onedcspshichou_backup");
			next.set("custom", {
				add: {},
				replace: { window() {} },
			});
			next.backup("onedcspshichou_backup");
			next.set("logSkill", event.name);
			await next;
		},
		subSkill: {
			backup: {
				filterCard(card) {
					return get.itemtype(card) === "card";
				},
				position: "hes",
				viewAs: {
					name: "juedou",
				},
				filterTarget(card, player, target) {
					return _status.event.targets && _status.event.targets.includes(target) && lib.filter.filterTarget.apply(this, arguments);
				},
				log: false,
				prompt: "将一张牌当决斗使用",
				check(card) {
					return 7 - get.value(card);
				},
			},
		},
	},
};

export const translate = {
	dc_sp_machao: "新杀SP马超",
	dc_sp_machao_prefix: "新杀SP",
	onedcspzhuiji: "追击",
	onedcspzhuiji_info: "出牌阶段结束时，你可以选择一名此阶段你对其造成过伤害的角色，视为对其使用X张【杀】(X为此阶段你对其造成的伤害值)。",
	onedcspshichou: "誓仇",
	onedcspshichou_info: "你使用【杀】若没有造成伤害，则你可以将一张牌当【决斗】对相同的目标使用。",
	twodcspzhuiji: "追击",
	twodcspzhuiji_info: "锁定技，你对其他角色使用牌结算后，本回合你计算与其距离视为1。",
	twodcspshichou: "誓仇",
	twodcspshichou_info: "出牌阶段，你可将一张牌当无次数限制且不计次数的【杀】使用。若此牌为红色，目标需弃置一张装备牌才可响应此【杀】；若此牌为黑色，目标需弃置一张黑色手牌才可响应此【杀】。每种颜色每回合各限一次，且必须指定同一个目标。",
};

export const characterTitle = {
	dc_sp_machao: "西凉的猛狮",
};

export const rank = "bp";

export const rarity = "rare";
