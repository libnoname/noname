import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	cy_lingju: {
		sex: "female",
		group: "qun",
		hp: 3,
		skills: ["jiechou", "ciju", "chouyuan"],
		names: "吕|null",
	},
};

export const skill = {
	//仇渊灵雎
	jiechou: {
		audio: 4,
		logAudio(event, player, triggername, _, costResult) {
			if (costResult.cost_data?.index == 0) {
				return 2;
			}
			return ["jiechou3.mp3", "jiechou4.mp3"];
		},
		usable: 1,
		trigger: { global: ["loseAfter", "equipAfter", "addJudgeAfter", "gainAfter", "loseAsyncAfter", "addToExpansionAfter"] },
		locked: false,
		mod: {
			aiOrder: (player, card, order) => {
				if (get.name(card) == "sha" && get.info("jiechou").clearMind(player)) {
					order += 9;
				}
				return order;
			},
		},
		clearMind(player) {
			if (!player.hasSkill("ciju") || !player.hasSkill("chouyuan")) return false;
			return player.countCards("h", card => get.is.damageCard(card)) == player.countCards("h", { name: "sha" }) && player.countCards("h") > 2;
		},
		getIndex(event, player) {
			return game
				.filterPlayer(current => {
					if (current.countCards("h", card => get.is.damageCard(card))) {
						return false;
					}
					const evt = event.getl?.(current);
					return evt?.hs?.some(card => get.is.damageCard(card));
				})
				.sortBySeat(_status.currentPhase);
		},
		filter: (event, player, name, target) => target?.isIn(),
		logTarget: (event, player, name, target) => target,
		check: (event, player, name, target) =>
			get.attitude(player, target) < 0 ||
			player.hasCards("he", card => {
				return get.value(card, target) * get.sgnAttitude(player, target) > 4;
			}),
		async cost(event, trigger, player) {
			const target = event.indexedData;
			const choiceList = [`对${get.translation(target)}造成1点伤害`, `摸一张牌，然后交给${get.translation(target)}一张牌`];
			const controls = ["选项一", "选项二", "cancel2"];
			const result = await player
				.chooseControl({
					controls: [...controls],
					choiceList,
					choice: (() => {
						const bool1 = get.damageEffect(target, player, player) > 3;
						const bool2 = player.hasCards("h", card => get.name(card) == "du") && get.attitude(player, target) < 0;
						if (bool2) {
							return 1;
						}
						if (bool1) {
							return 0;
						}
						if (target == player && player.hp > 1 && get.info("chouyuan").countIdentity().length > 1 && player.hasSkill("ciju") && player.hasSkill("chouyuan") && Array.from(ui.discardPile.childNodes).filter(card => card.name == "sha") >= get.info("chouyuan").countIdentity().length) return 0;
						return 1;
					})(),
					prompt: get.prompt(event.skill),
				})
				.forResult();
			if (typeof result?.control == "string" && result.control != "cancel2") {
				event.result = {
					bool: true,
					cost_data: {
						index: ["选项一", "选项二"].indexOf(result.control),
					},
				};
			}
		},
		async content(event, trigger, player) {
			const {
				targets: [target],
			} = event;
			const { index } = event.cost_data;
			if (index == 0) {
				await target.damage();
			} else {
				await player.draw({ num: 1 });
				const position = target == player ? "e" : "he";
				if (!player.hasCards(position)) return;
				await player.chooseToGive({
					prompt: `竭雠：交给${get.translation(target)}一张牌`,
					forced: true,
					position,
					target,
					ai(card) {
						return 6 - get.value(card);
					},
				});
			}
		},
	},
	ciju: {
		audio: 2,
		trigger: { player: "damageEnd" },
		filter(event, player) {
			const current = _status.currentPhase;
			return current?.isIn() && current.getHandcardLimit() > 0;
		},
		check(event, player) {
			const current = _status.currentPhase;
			if (current == player && current.countCards("h", card => card.name == "sha" && current.hasUseTarget(card, true, false)) > 1) return true;
			if (get.attitude(player, current) < 0 && (player.hp > 2 || current.countCards("h") < 4)) return true;
			if (get.attitude(player, current) > 0 && current.mayHaveSha(player, "use", false, 2)) return true;
			if (event.source && event.source == player) return true;
			return false;
		},
		async content(event, trigger, player) {
			_status.currentPhase.addTempSkills(["ciju_handcard", "ciju_use"]);
		},
		subSkill: {
			handcard: {
				charlotte: true,
				mark: true,
				marktext: "踽",
				intro: {
					content: "膝盖中了一箭",
				},
				mod: {
					maxHandcardFinal(player, num) {
						return 0;
					},
				},
			},
			use: {
				charlotte: true,
				mark: true,
				marktext: "刺",
				intro: {
					content: "你被强化了",
				},
				onremove: true,
				mod: {
					cardUsable(card, player, num) {
						return Infinity;
					},
					aiOrder: (player, card, order) => {
						if (get.name(card) == "sha") {
							order += 9;
						}
						return order;
					},
				},
				trigger: {
					player: ["useCard1", "useCardAfter"],
				},
				silent: true,
				filter(event, player, name) {
					if (name == "useCard1") {
						return event.addCount != false;
					}
					return true;
				},
				async content(event, trigger, player) {
					if (trigger.name == "useCard1") {
						trigger.addCount = false;
						const stat = player.getStat().card,
							name = trigger.card.name;
						if (typeof stat[name] === "number") {
							stat[name]--;
						}
					} else {
						if (player.storage[event.name] && player.storage[event.name] != trigger.card.name) {
							player.removeSkill(event.name);
						} else {
							player.storage[event.name] = trigger.card.name;
						}
					}
				},
			},
		},
	},
	chouyuan: {
		audio: 2,
		enable: "phaseUse",
		usable: 1,
		filterTarget(card, player, target) {
			return target.hasDiscardableCards(player, "he");
		},
		filter(event, player) {
			return get.info("chouyuan").countIdentity().length > 0 && game.hasPlayer(target => target.hasDiscardableCards(player, "he"));
		},
		countIdentity() {
			return game
				.filterPlayer2(current => current.identityShown)
				.reduce((arr, pl) => {
					const index = arr.some(item => item == pl.identity);
					if (!index) {
						arr.push(pl.identity);
					}
					return arr;
				}, []);
		},
		async content(event, trigger, player) {
			const target = event.targets[0];
			let num = get.info(event.name).countIdentity().length;
			if (!target.hasDiscardableCards(player, "he")) return;
			const result = await player.discardPlayerCard({ target, position: "he", selectButton: [1, num], forced: true, allowChooseAll: true }).forResult();
			const { cards } = result;
			num = cards?.length ?? 0;
			if (ui["discardPile"].childNodes.length == 0) return;
			const list = [];
			for (let i = 0; i < ui["discardPile"].childNodes.length; i++) {
				const card = ui["discardPile"].childNodes[i];
				if (card.name == "sha") {
					list.push(card);
					if (list.length >= num) {
						break;
					}
				}
			}
			if (list.length) {
				await target.gain({ cards: list, animate: "gain2" });
			}
		},
		ai: {
			order(item, player) {
				player ??= get.player();
				if (player.hasSkill("ciju") && player.hasSkill("jiechou") && get.info("jiechou").clearMind(player)) return get.order({ name: "sha" }, player) - 0.1;
				return get.order({ name: "sha" }, player) + 0.1;
			},
			result: {
				target(player, target) {
					if (player.hasSkill("ciju_use")) return target == player;
					return get.effect(target, { name: "guohe_copy" }, player, player);
				},
			},
		},
	},
};

export const translate = {
	cy_lingju: "仇渊灵雎",
	cy_lingju_ab: "手杀牢灵雎",
	cy_lingju_prefix: "手杀|牢",
	jiechou: "竭雠",
	jiechou_info: "每回合限一次，有角色失去手牌中最后一张伤害牌后，你可选择一项：①对其造成1点伤害&nbsp②摸一张牌，然后交给其一张牌。",
	ciju: "刺踽",
	ciju_info: "当你受到伤害后，你可令当前回合角色将本回合手牌上限调整为0，然后其使用牌无次数限制直至其使用了不同牌名的牌。",
	chouyuan: "仇渊",
	chouyuan_info: "出牌阶段限一次，你可以弃置一名角色至多X张牌（X为正面朝上的身份牌类别数），然后其从弃牌堆中获得等量的【杀】。",
	"#jiechou1": "杀了你，就是我此生的价值。",
	"#jiechou2": "血海之深，无边之痛。",
	"#jiechou3": "我的过往，早已沉入血海。",
	"#jiechou4": "心已竭，身徒作困兽之争。",
	"#chouyuan1": "此生溺于仇海，万般再难由我。",
	"#chouyuan2": "从我出生之时，这一切便已然定下。",
	"#ciju1": "今日之后，你我夙怨两清。",
	"#ciju2": "昔日之仇，当有今日之果。",
	"#cy_lingju:die": "早闻冤冤相报，方知悔恨难消。",
};

export const characterTitle = {
	cy_lingju: "情随梦逝",
};

export const rank = "a";

export const rarity = "legend";
