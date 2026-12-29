import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	hs_liuxuan: {
		sex: "male",
		group: "shu",
		hp: 4,
		skills: ["hssifen", "hsfunan"],
		isZhugong: true,
	},
};

export const skill = {
	//青史刘璿
	hssifen: {
		enable: "phaseUse",
		usable: 1,
		filterTarget(card, player, target) {
			return target.hasCard(cardx => target.hasUseTarget(get.autoViewAs({ name: "juedou" }, [cardx]), false, false), "hs") && target !== player;
		},
		async content(event, trigger, player) {
			const { target } = event;
			if (!target.hasCard(cardx => target.hasUseTarget(get.autoViewAs({ name: "juedou" }, [cardx]), false, false), "hs")) {
				return;
			}
			const next = target.chooseToUse({ forced: true });
			next.set("openskilldialog", `俟奋：将任意张手牌当作【决斗】使用`);
			next.set("norestore", true);
			next.set("_backupevent", "hssifen_backup");
			next.set("custom", {
				add: {},
				replace: { window() {} },
			});
			next.backup("hssifen_backup");
			next.set("targetRequired", true);
			next.set("complexSelect", true);
			next.set("addCount", false);
			const result = await next.forResult();
			await player.draw(2);
			player.addTempSkill("hssifen_viewAs", ["phaseChange", "phaseAfter", "phaseBeforeStart"]);
			player.storage.hssifen_viewAs[target.playerid] = result.cards.length;
		},
		ai: {
			order: 7,
			result: {
				target(player, target) {
					const juedou = new lib.element.VCard({ name: "juedou", isCard: true });
					return target.getUseValue(juedou) * Math.sqrt(target.countCards("h"));
				},
			},
		},
		subSkill: {
			backup: {
				filterCard(card, player) {
					return get.itemtype(card) === "card";
				},
				position: "hs",
				viewAs: {
					name: "juedou",
				},
				selectCard: [1, Infinity],
				ai1(card) {
					if (ui.selected.cards.length) {
						return 0;
					}
					return 5 - get.value(card);
				},
				log: false,
			},
			viewAs: {
				init(player, skill) {
					player.storage[skill] = {};
				},
				onremove: true,
				charlotte: true,
				enable: "phaseUse",
				viewAsFilter(player) {
					return player.countCards("hes", lib.skill.hssifen_viewAs.filterCard) > 0;
				},
				filterCard: {
					color: "red",
				},
				complexCard: true,
				selectCard() {
					const map = get.player()?.storage.hssifen_viewAs;
					if (map && Object.keys(map)?.length) {
						const maxCard = Object.keys(map).maxBy(i => map[i]);
						const minCard = Object.keys(map).minBy(i => map[i]);
						if (maxCard && minCard) {
							return [map[minCard], map[maxCard]];
						}
					}
					return [1, Infinity];
				},
				prompt() {
					let str = "将指定张红色牌当决斗对【俟奋】目标使用";
					const map = get.player()?.storage.hssifen_viewAs;
					if (map) {
						let list = [];
						for (const id in map) {
							const target = game.findPlayer(current => current.playerid === id);
							if (target) {
								list.push(`${get.translation(target)}：${map[id]}`);
							}
						}
						if (list.length) {
							str += `<br><span class="text" style="font-family: yuanli">${list.join(" ")}</span>`;
						}
					}
					return str;
				},
				filterTarget(card, player, target) {
					const ids = Object.keys(player.storage.hssifen_viewAs);
					if (!ids.includes(target.playerid)) {
						return false;
					}
					if (ui.selected.cards.length !== player.storage.hssifen_viewAs[target.playerid]) {
						return false;
					}
					return lib.filter.targetEnabled.apply(this, arguments);
				},
				viewAs: {
					name: "juedou",
				},
				position: "hes",
				check(card) {
					return 6 - get.value(card);
				},
			},
		},
	},
	hsfunan: {
		zhuSkill: true,
		enable: ["chooseToUse", "chooseToRespond"],
		filter(event, player) {
			if (player.hasSkill("hsfunan_used") || !player.hasZhuSkill("hsfunan") || !game.hasPlayer(current => current !== player && current.group === "shu")) {
				return false;
			}
			return !event.hsfunan;
		},
		viewAs: { name: "sha" },
		filterCard: () => false,
		selectCard: -1,
		group: ["hsfunan_2"],
		derivation: "rejijiang",
		ai: {
			order(item, player) {
				const order = get.order({ name: "sha" });
				_status.debugger = _status.event;
				if (order <= 0) {
					return order;
				}
				const losehp = get.effect(player, { name: "losehp" }, player, player);
				if (losehp > 0) {
					return order + 0.3;
				}
				if (player.hp <= 1) {
					// 避免苦肉死
					return 0;
				}
				const draw = 2 * get.effect(player, { name: "draw" }, player, player);
				if (losehp + draw > 0) {
					// 即使不出杀收益也够了
					return order + 0.1;
				}
				const eff = player.getUseValue({ name: "sha" }, null, true);
				if (eff <= 0) {
					return 0;
				}
				const maySha = Math.max(
					...game
						.filterPlayer(current => {
							return player !== current && current.group === "shu" && get.attitude(player, current) > 0;
						})
						.map(current => {
							return current.mayHaveSha(player, _status.event?.name === "chooseToUse" ? "use" : "respond", null, "count");
						})
				);
				if (maySha < 1 && (1 - maySha) * losehp + draw < 0) {
					// 有概率出杀但不值得崩血
					return 0;
				}
				return order + 0.3;
			},
			respondSha: true,
			skillTagFilter(player) {
				if (!player.hasZhuSkill("hsfunan") || !game.hasPlayer(current => current !== player && current.group === "shu")) {
					return false;
				}
			},
		},
		subSkill: {
			2: {
				trigger: { player: ["useCardBegin", "respondBegin"] },
				filter(event, player) {
					return event.skill === "hsfunan";
				},
				forced: true,
				popup: false,
				async content(event, trigger, player) {
					player.addTempSkill("hsfunan_used");
					const targets = game.filterPlayer(target => target !== player && target.group === "shu");
					if (!targets.length) {
						return;
					}
					player.logSkill("rejijiang", targets);
					trigger.getParent().set("hsfunan", true);
					let responded = false;
					for (const target of targets.sortBySeat()) {
						const next = target.chooseToRespond({
							prompt: `是否替${get.translation(player)}打出一张杀？`,
							card: { name: "sha" },
							ai: () => {
								const event = _status.event;
								return get.attitude(event.player, event.source) - 2;
							},
						});
						next.set("source", player);
						next.set("hsfunan", true);
						next.set("skillwarn", `替${get.translation(player)}打出一张杀`);
						next.noOrdering = true;
						next.autochoose = lib.filter.autoRespondSha;
						const result = await next.forResult();
						if (result.bool) {
							trigger.card = result.card;
							trigger.cards = result.cards;
							trigger.throw = false;
							if (typeof target.ai.shown === "number" && target.ai.shown < 0.95) {
								target.ai.shown += 0.3;
								if (target.ai.shown > 0.95) {
									target.ai.shown = 0.95;
								}
							}
							responded = true;
							break;
						}
					}
					if (!responded) {
						await player.loseHp();
						await player.draw(2);
						trigger.cancel();
						trigger.getParent().goto(0);
					}
				},
			},
			used: {
				charlotte: true,
			},
		},
	},
};

export const translate = {
	hs_liuxuan: "青史刘璿",
	hs_liuxuan_prefix: "青史",
	hssifen: "俟奋",
	hssifen_info: "出牌阶段限一次，你可令一名其他角色将任意张手牌当作一张【决斗】使用，然后你摸两张牌且此阶段内：你可以无次数限制的将等量张红色牌当作一张【决斗】对其使用。",
	hsfunan: "赴难",
	hsfunan_info: `主公技，每回合限一次，你可以发动一次${get.poptip("rejijiang")}，若没有角色响应，你失去1点体力并摸两张牌。`,
};

export const characterTitle = {
	hs_liuxuan: "暗渊龙吟",
};

export const characterIntro = {
	hs_liuxuan: "刘璿（224年―264年），字文衡，涿郡涿县（今河北涿州）人，三国时期蜀汉宗室，蜀汉昭烈帝刘备长孙，后主刘禅长子，北地王刘谌长兄，母王贵人。刘璿生于建兴二年（224年），延熙元年（238年），立为太子。蜀汉灭亡后，魏将邓艾拜刘璿为奉车都尉。魏咸熙元年（264年），邓艾被收，钟会举蜀地作乱，姜维打算借钟会之手复国，但不久后钟会起事之事泄漏，钟会、姜维同时被杀，刘璿也被乱兵杀害，时年四十一岁。",
};

export const rank = "b";

export const rarity = "rare";
