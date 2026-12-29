import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	zj_zhugeliang: {
		sex: "male",
		//花里胡哨的蜀势力得了
		group: "shu",
		hp: 4,
		maxHp: 7,
		skills: ["zj_jindao", "zj_hanshi", "zj_wuzhe"],
		groupBorder: "devil",
		dieAudios: ["wu_zhugeliang"],
	},
};

export const skill = {
	zj_jindao: {
		audio: "dcjincui",
		trigger: {
			player: "phaseDrawBegin1",
		},
		forced: true,
		filter(event, player) {
			return !event.numFixed;
		},
		async content(event, trigger, player) {
			trigger.changeToZero();
			if (player.countCards("h") < 7) {
				await player.drawTo(7);
			}
			if (player.countCards("h", card => _status.connectMode || get.number(card) === 7)) {
				const result = await player
					.chooseCard([1, Infinity], "展示任意张点数为7的手牌并回复等量体力", card => get.number(card) === 7, "allowChooseAll")
					.set("ai", card => 1)
					.forResult();
				if (result.bool) {
					const cards = result.cards;
					await player.showCards(cards, `${get.translation(player)}发动了【尽道】`);
					await player.recover(cards.length);
				}
			}
			await player.chooseToGuanxing(7);
		},
	},
	zj_hanshi: {
		audio: "dcqingshi",
		trigger: {
			player: "useCard",
		},
		filter(event, player) {
			if (!player.isPhaseUsing()) {
				return false;
			}
			if (player.getStorage("zj_hanshi_used").includes(event.card.name)) {
				return false;
			}
			return player.countCards("he", card => get.name(card) === event.card.name);
		},
		async cost(event, trigger, player) {
			event.result = await player
				.chooseCard(get.prompt2(event.skill), card => get.name(card) === get.event().cardName)
				.set("cardName", trigger.card.name)
				.set("ai", () => 1)
				.forResult();
		},
		async content(event, trigger, player) {
			await player.showCards(event.cards, `${get.translation(player)}发动了【汉势】`);
			if (trigger.addCount !== false) {
				trigger.addCount = false;
				const stat = player.getStat("card");
				const name = trigger.card.name;
				if (typeof stat[name] === "number") {
					stat[name]--;
				}
			}
			player.addSkill("zj_hanshi_damage");
			player.markAuto("zj_hanshi_damage", trigger.card);
			player.addTempSkill("zj_hanshi_used", "phaseChange");
			player.markAuto("zj_hanshi_used", trigger.card.name);
		},
		subSkill: {
			damage: {
				charlotte: true,
				onremove: true,
				firstDo: true,
				trigger: {
					source: "damageBegin1",
					player: "useCardAfter",
				},
				filter(event, player) {
					return event.card && player.getStorage("zj_hanshi_damage").includes(event.card) && event.notLink();
				},
				async cost(event, trigger, player) {
					if (trigger.name === "damage") {
						trigger.num++;
					} else {
						player.unmarkAuto("zj_hanshi_damage", trigger.card);
					}
				},
			},
			used: {
				charlotte: true,
				onremove: true,
			},
		},
	},
	zj_wuzhe: {
		audio: "dczhizhe",
		enable: "phaseUse",
		limited: true,
		filter(event) {
			return get.inpileVCardList(info => ["trick", "delay"].includes(info[0])).length;
		},
		chooseButton: {
			dialog(event, player) {
				const list = get.inpileVCardList(info => ["trick", "delay"].includes(info[0]));
				return ui.create.dialog("武哲", [list, "vcard"], "hidden");
			},
			select: [1, 2],
			check(button) {
				if (button.link[2] === "wuxie") {
					return 114;
				}
				return get.player().getUseValue({ name: button.link[2] });
			},
			backup(links, player) {
				return {
					audio: "zj_wuzhe",
					names: links.map(info => info[2]),
					manualConfirm: true,
					skillAnimation: true,
					animationColor: "fire",
					async content(event, trigger, player) {
						player.awakenSkill("zj_wuzhe");
						const { names } = get.info(event.name);
						player.markAuto("zj_wuzhe_effect", names);
						player.addSkill("zj_wuzhe_effect");
						game.addGlobalSkill("zj_wuzhe_ai");
					},
				};
			},
			prompt(links, player) {
				return `###是否发动【武哲】？###其他角色使用${links.map(info => `【${get.translation(info[2])}】`).join("或")}时，你可令此牌无效，然后于此牌置入弃牌堆后获得之`;
			},
		},
		ai: {
			order: 9,
			result: {
				player: 1,
			},
		},
		subSkill: {
			backup: {},
			effect: {
				audio: "zj_wuzhe",
				trigger: {
					global: "useCard",
				},
				init(player, skill) {
					const list = player.getStorage(skill);
					if (list.length) {
						player.addTip(skill, list.map(name => `武哲 ${get.translation(name)}`).join("\n"));
					}
				},
				onremove(player, skill) {
					delete player.storage[skill];
					player.removeTip(skill);
				},
				filter(event, player) {
					if (event.player === player) {
						return false;
					}
					return player.getStorage("zj_wuzhe_effect").includes(event.card.name);
				},
				prompt2(event, player) {
					return `令${get.translation(event.card)}无效，然后于此牌进入弃牌堆后获得之`;
				},
				check(event, player) {
					if (event.targets?.length) {
						return event.targets.reduce((sum, current) => sum + get.effect(current, event.card, event.player, player), 0) <= 0;
					}
					return get.attitude(player, event.player) <= 0;
				},
				charlotte: true,
				logTarget: "player",
				async content(event, trigger, player) {
					trigger.targets.length = 0;
					trigger.all_excluded = true;
					player
						.when({
							global: "cardsDiscardAfter",
						})
						.filter(evt => {
							if (!evt.cards.someInD("od")) {
								return false;
							}
							const evtx = evt.getParent();
							if (evtx.name !== "orderingDiscard") {
								return false;
							}
							const evtxx = evtx.relatedEvent || evtx.getParent();
							return evtxx.getParent() === (trigger.relatedEvent || trigger.getParent());
						})
						.step(async (event, trigger, player) => {
							await player.gain(trigger.cards.filterInD("od"), "gain2");
						});
				},
			},
			ai: {
				effect: {
					player_use(card, player) {
						if (typeof card === "object" && game.hasPlayer(target => target.getStorage("zj_wuzhe_effect").includes(card.name) && get.attitude(target, player) < 0)) {
							return "zeroplayertarget";
						}
					},
				},
			},
		},
	},
};

export const translate = {
	zj_zhugeliang: "魂诸葛亮",
	zj_zhugeliang_prefix: "魂",
	zj_jindao: "尽道",
	zj_jindao_info: "锁定技，摸牌阶段，你改为将手牌数摸至七张，展示任意张点数为7的手牌并回复等量体力，然后你观看牌堆顶的七张牌并以任意顺序置于牌堆顶或牌堆底。",
	zj_hanshi: "汉势",
	zj_hanshi_info: "出牌阶段每种牌名限一次，你使用牌时，可以展示一张同名牌，令此牌不计入使用次数且造成伤害+1。",
	zj_wuzhe: "武哲",
	zj_wuzhe_info: "限定技，出牌阶段，你可以声明至多两个锦囊牌名，若如此做，其他角色使用同名锦囊时，你可令此牌无效，然后于此牌置入弃牌堆后获得之。",
};

export const characterTitle = {
	zj_zhugeliang: "武魂",
};

export const rank = "ap";

export const rarity = "legend";
