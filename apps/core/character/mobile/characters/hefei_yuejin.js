import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	hefei_yuejin: {
		sex: "male",
		group: "wei",
		hp: 4,
		skills: ["hefeixianjian", "hefeizherui", "hefeiheyuyuejin"],
	},
};

export const skill = {
	hefeixianjian: {
		audio: 2,
		trigger: { player: "useCardToPlayered" },
		filter(event, player) {
			return event.card.name == "sha" && event.targets?.length == 1 && !get.is.convertedCard(event.card) && !get.is.virtualCard(event.card);
		},
		async cost(event, trigger, player) {
			const target = trigger.target;
			const result = await player
				.chooseButton([
					get.prompt(event.skill, target),
					[
						[
							["draw", `摸一张牌，然后其需弃置${get.cnNumber(Math.max(1, target.countCards("ej")))}张牌`],
							["equip", `此杀结算结束后将对应实体牌置入其一个空置装备栏中，称为“陷坚”牌`],
						],
						"textbutton",
					],
				])
				.set("filterButton", button => {
					if (button.link == "draw") {
						return true;
					}
					const trigger = get.event().getTrigger();
					if (!trigger.cards?.length) {
						return false;
					}
					for (let i = 1; i < 6; i++) {
						if (trigger.target.hasEmptySlot(i)) {
							return true;
						}
					}
					return false;
				})
				.set("ai", button => {
					const trigger = get.event().getTrigger();
					if (get.attitude(get.player(), trigger.target) > 0) {
						return 0;
					}
					if (button.link == "draw") {
						return 2;
					}
					if (trigger.target.countCards("e", card => card.name == "hefei_xianjian")) {
						return 1;
					}
					return 3;
				})
				.forResult();
			if (result?.bool && result.links?.length) {
				event.result = {
					bool: true,
					targets: [target],
					cost_data: result.links[0],
				};
			}
		},
		async content(event, trigger, player) {
			const {
				targets: [target],
				cost_data: link,
			} = event;
			const card = trigger.getParent().card;
			card.storage ??= {};
			card.storage[event.name] ??= link;
			game.broadcastAll(
				(card, storage) => {
					card.storage = storage;
				},
				card,
				card.storage
			);
			if (link == "draw") {
				await player.draw();
				const num = Math.min(target.countDiscardableCards(target, "he"), Math.max(1, target.countCards("ej")));
				if (num > 0) {
					await target.chooseToDiscard(num, "he", true, "allowChooseAll");
				}
			} else {
				player
					.when({
						global: "useCardAfter",
					})
					.filter(evt => evt == trigger.getParent("useCard", true, true))
					.step(async (event, trigger, player) => {
						const cards = trigger.cards.filterInD("od");
						if (!cards?.length || !target?.isIn()) {
							return;
						}
						const list = [];
						for (let i = 1; i < 6; i++) {
							const slot = `equip${i}`;
							if (target.hasEmptySlot(slot)) {
								list.add(slot);
							}
						}
						if (!list.length) {
							return;
						}
						const result = await player
							.chooseControl(list)
							.set("prompt", `陷坚：将${get.translation(cards)}置入${get.translation(target)}的一个空置装备栏中`)
							.set("ai", () => {
								return get.event().resultx;
							})
							.set("resultx", list.randomGet())
							.forResult();
						if (result?.control) {
							const card = get.autoViewAs({ name: `hefei_xianjian` }, cards);
							card.subtypes = [result.control];
							target.$gain2(cards, false);
							await target.equip(card);
						}
					});
			}
		},
	},
	hefeizherui: {
		derivation: "hefei_xianjian",
		audio: 4,
		logAudio: () => 2,
		trigger: { global: "useCardToPlayered" },
		filter(event, player) {
			if (event.card.name != "sha" || get.is.convertedCard(event.card) || get.is.virtualCard(event.card)) {
				return false;
			}
			return event.player.hasCards("e", card => card.name == "hefei_xianjian");
		},
		logTarget: "player",
		prompt2(event, player) {
			return `对其发动一次其选择选项的${get.poptip("hefeixianjian")}`;
		},
		check(event, player) {
			return get.attitude(player, event.player) < 0;
		},
		async content(event, trigger, player) {
			const target = event.targets[0];
			const result = await target
				.chooseButton(
					[
						`${get.translation(player)}对你发动了【陷坚】，选择一项：`,
						[
							[
								["draw", `其摸一张牌，然后你需弃置${get.cnNumber(Math.max(1, target.countCards("ej")))}张牌`],
								["equip", `此杀结算结束后其将对应实体牌置入你一个空置装备栏中，称为“陷坚”牌`],
							],
							"textbutton",
						],
					],
					true
				)
				.set("filterButton", button => {
					if (button.link == "draw") {
						return true;
					}
					const trigger = get.event().getTrigger();
					if (!trigger.cards?.length) {
						return false;
					}
					for (let i = 1; i < 6; i++) {
						if (trigger.player.hasEmptySlot(i)) {
							return true;
						}
					}
					return false;
				})
				.set("ai", button => {
					if (button.link == "draw") {
						return 2;
					}
					return 1.3 + Math.random();
				})
				.forResult();
			if (!result?.bool || !result.links?.length) {
				return;
			}
			const skill = "hefeixianjian";
			player.logSkill(skill, target);
			const next = game.createEvent(skill);
			next.player = player;
			next._trigger = trigger;
			next.targets = [target];
			next.cost_data = result.links[0];
			next.triggername = event.triggername;
			next.setContent(get.info(skill).content);
			await next;
		},
		group: "hefeizherui_damage",
		subSkill: {
			damage: {
				audio: "hefeizherui",
				logAudio: () => ["hefeizherui3.mp3", "hefeizherui4.mp3"],
				trigger: { global: ["loseAfter", "loseAsyncAfter", "equipAfter", "addJudgeAfter", "addToExpansionAfter", "gainAfter"] },
				getIndex(event, player) {
					let list = [];
					game.countPlayer(current => {
						const evt = event.getl(current);
						evt.es.forEach(card => {
							const VEquip = evt.vcard_map.get(card);
							if (VEquip?.name === "hefei_xianjian") {
								list.add([current, VEquip]);
							}
						});
						return false;
					});
					return list;
				},
				filter(event, player, name, list) {
					const [target, card] = list;
					if (!card || card.name != "hefei_xianjian") {
						return false;
					}
					return true;
				},
				forced: true,
				locked: false,
				logTarget(_1, _2, _3, list) {
					return list[0];
				},
				async content(event, trigger, player) {
					const target = event.indexedData[0];
					await target.damage(player);
				},
			},
		},
		ai: { combo: "hefeixianjian" },
	},
	hefeiheyuyuejin: {
		audio: 2,
		trigger: {
			source: "damageSource",
			global: ["loseAfter", "loseAsyncAfter", "equipAfter", "addJudgeAfter", "addToExpansionAfter", "gainAfter"],
		},
		filter(event, player) {
			const name = event.name == "damage" ? "hefei_zhangliao" : "hefei_lidian";
			if (!get.info("friendgongli").isFriendOf(player, name)) {
				return false;
			}
			if (event.name == "damage") {
				return event.card?.storage?.hefeixianjian;
			}
			const evts = game.getGlobalHistory("everything", evt => {
				if (!["lose", "gain", "loseAsync", "equip", "addJudge", "addToExpansion"].includes(evt.name)) {
					return false;
				}
				return true;
			});
			for (const evt of evts) {
				for (const current of game.filterPlayer(() => true)) {
					const evtx = evt.getl(current);
					if (evtx?.vcard_map?.size && Array.from(evtx.vcard_map.values()).some(card => card.name == "hefei_xianjian")) {
						return evt == event;
					}
				}
			}
			return false;
		},
		async cost(event, trigger, player) {
			if (trigger.name !== "damage") {
				event.result = {
					bool: true,
				};
				return;
			}
			const link = trigger.card?.storage?.hefeixianjian,
				target = trigger.player;
			const prompt = link !== "draw" ? `你摸一张牌，其弃置${get.cnNumber(Math.max(1, target.countCards("ej")))}张牌` : `此杀结算后将对应实体牌置入其一个空置装备栏`;
			event.result = await player
				.chooseBool(get.prompt(event.skill, target), prompt)
				.set("choice", get.attitude(player, target) <= 0)
				.forResult();
			event.result.targets = [target];
		},
		async content(event, trigger, player) {
			if (trigger.name != "damage") {
				await player.draw();
				return;
			}
			const link = trigger.card?.storage?.hefeixianjian == "draw" ? "equip" : "draw";
			const next = game.createEvent("hefeixianjian_effect", false);
			next.player = player;
			next._trigger = trigger;
			next.targets = [trigger.player];
			next.cost_data = link;
			next.triggername = event.triggername;
			next.setContent(get.info("hefeixianjian").content);
			await next;
		},
		ai: {
			combo: "hefeixianjian",
		},
	},
};

export const translate = {
	hefei_yuejin: "骥乐进",
	hefei_yuejin_prefix: "骥",
	hefeixianjian: "陷坚",
	hefeixianjian_info: "你使用非转化且非虚拟的【杀】指定唯一目标后，可以选择一项：1.摸一张牌，其弃置X张牌（X为目标场上牌数且至少为1）；2.此【杀】结算结束后，你将此【杀】置入其一个空置装备栏，称为“陷坚”牌。",
	hefeizherui: "折锐",
	hefeizherui_info: `①装备区有“陷坚”牌的角色使用非转化且非虚拟的【杀】指定目标后，你可以对其发动一次其选择选项的${get.poptip("hefeixianjian")}。②有角色失去装备栏里的一张“陷坚”牌后，你对其造成1点伤害。`,
	hefeiheyuyuejin: "合御",
	hefeiheyuyuejin_info: `锁定技，①若${get.poptip("characterx_hefei_zhangliao")}在场且与你阵营相同，你发动过${get.poptip("hefeixianjian")}的【杀】对一名角色造成伤害后，你可对其执行未选择的一项。②若${get.poptip("characterx_hefei_lidian")}在场且与你阵营相同，每回合首次有角色失去“陷坚”牌后，你摸一张牌。`,
	"#hefeixianjian1": "纵尔固若金汤，不若吾刃之利！",
	"#hefeixianjian2": "攻城有进无退，吾当身先士卒！",
	"#hefeizherui1": "乐进在此，谁敢与吾决死？",
	"#hefeizherui2": "吾虽力竭，犹能再战！",
	"#hefeizherui3": "彼众我寡，正可显名！",
	"#hefeizherui4": "非好杀戮，实止干戈。",
	"#hefei_yuejin:die": "箭疮崩裂，犹可杀贼！",
};

export const characterTitle = {
	hefei_yuejin: "折冲御晦",
};

export const rank = "a";

export const rarity = "rare";
