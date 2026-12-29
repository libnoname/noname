import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	jin_jsrg_simazhao: {
		sex: "male",
		group: "jin",
		isZhugong: true,
		hp: 4,
		isUnseen: true,
		skills: ["jsrgweisi", "jsrgxiezheng", "jsrgdangyi"],
		names: "司马|昭",
	},
};

export const skill = {
	jsrgweisi: {
		audio: 3,
		enable: "phaseUse",
		logAudio: index => (typeof index === "number" ? "jsrgweisi" + index + ".mp3" : 2),
		usable: 1,
		filterTarget(card, player, target) {
			return target != player;
		},
		async content(event, trigger, player) {
			const { target } = event;
			if (target.countCards("h")) {
				const result = await target
					.chooseCard("将任意张手牌移出游戏直到本回合结束", [1, Infinity], "h", "allowChooseAll")
					.set("ai", card => {
						const { numx, player } = get.event();
						if (player.countCards("h", "sha") <= numx) {
							return 9;
						}
						if (get.name(card, player) == "sha") {
							return 0;
						}
						return 5;
					})
					.set("numx", player.countCards("h") / 4)
					.forResult();
				if (result.bool) {
					const next = target.addToExpansion(result.cards, "giveAuto", target);
					next.gaintag.add("jsrgweisi");
					await next;
					target
						.when({
							global: ["phaseBefore", "phaseAfter"],
						})
						.step(async (event, trigger, player) => {
							const cards = player.getExpansions("jsrgweisi");
							if (cards.length) {
								await player.gain(cards, "draw");
								game.log(player, "收回了" + get.cnNumber(cards.length) + "张“威肆”牌");
							}
						});
				}
			}
			const card = { name: "juedou", isCard: true };
			player
				.when({
					source: "damageSource",
				})
				.filter(evt => evt.getParent(event.name) == event)
				.step(async (event, trigger, player) => {
					const cards = trigger.player.getCards("h");
					if (cards.length) {
						trigger.player.give(cards, player);
						player.logSkill("jsrgweisi", [trigger.player], null, null, [3]);
					}
				});
			if (player.canUse(card, target)) {
				await player.useCard(card, target);
			}
		},
		intro: {
			markcount: "expansion",
			mark(dialog, storage, player) {
				let cards = player.getExpansions("jsrgweisi");
				if (player.isUnderControl(true)) {
					dialog.addAuto(cards);
				} else {
					return "共有" + get.cnNumber(cards.length) + "张牌";
				}
			},
		},
		ai: {
			order: 9,
			result: { target: -1 },
		},
	},
	jsrgdangyi: {
		init(player, skill) {
			player.setMark(skill, skill === "mbdangyi" ? 2 : player.getDamagedHp() + 1, false);
			game.broadcastAll(function (player) {
				if (
					(() => {
						for (const sheet of document.styleSheets) {
							try {
								const rules = sheet.cssRules || sheet.rules;
								for (const rule of rules) {
									if (rule.selectorText === ".player .playerjiu_dangyi") {
										return false;
									}
								}
							} catch (e) {
								continue;
							}
						}
						return true;
					})()
				) {
					lib.init.sheet(".player .playerjiu_dangyi { animation: game_start 0.5s; -webkit-animation: game_start 0.5s; position: absolute; width: 100%; height: 100%; left: 0; top: 0; z-index: 4; pointer-events: none; background: linear-gradient( to top, rgba(255, 0, 0, 0.3) 0%, rgba(255, 0, 0, 0.3) 60%, rgba(255, 0, 0, 0) 80%, rgba(255, 0, 0, 0) 100% );}");
				}
				if (!player.node.jiu_dangyi) {
					player.node.jiu_dangyi = ui.create.div(".playerjiu_dangyi", player.node.avatar);
					player.node.jiu_dangyi2 = ui.create.div(".playerjiu_dangyi", player.node.avatar2);
				}
			}, player);
		},
		zhuSkill: true,
		trigger: { source: "damageBegin1" },
		check(event, player) {
			return (
				get.attitude(player, event.player) < 0 &&
				!event.player.hasSkillTag("filterDamage", null, {
					player: player,
					card: event.card,
				})
			);
		},
		logTarget: "player",
		filter(event, player) {
			return player.countMark("jsrgdangyi_used") < player.countMark("jsrgdangyi");
		},
		async content(event, trigger, player) {
			player.addSkill(event.name + "_used");
			player.addMark(event.name + "_used", 1, false);
			trigger.num++;
			game.broadcastAll(
				function (player, name) {
					if (player.countMark(name + "_used") >= player.countMark(name) && player.node.jiu_dangyi) {
						player.node.jiu_dangyi.delete();
						player.node.jiu_dangyi2.delete();
						delete player.node.jiu_dangyi;
						delete player.node.jiu_dangyi2;
					}
				},
				player,
				event.name
			);
		},
		audio: 2,
		mark: true,
		intro: {
			markcount(storage = 0, player, skill) {
				const used = `${skill}_used`;
				return `${storage - player.countMark(used)}/${storage}`;
			},
			content(storage = 0, player, skill) {
				return `剩余可发动次数为${storage - player.countMark(`${skill}_used`)}`;
			},
		},
		onremove(player, skill) {
			delete player.storage[skill];
			game.broadcastAll(function (player) {
				if (player.node.jiu_dangyi) {
					player.node.jiu_dangyi.delete();
					player.node.jiu_dangyi2.delete();
					delete player.node.jiu_dangyi;
					delete player.node.jiu_dangyi2;
				}
			}, player);
		},
		subSkill: {
			used: {
				charlotte: true,
				onremove: true,
			},
		},
	},
};

export const translate = {
	jin_jsrg_simazhao: "梦司马昭",
	jin_jsrg_simazhao_prefix: "梦",
	jsrgweisi: "威肆",
	jsrgweisi_info: "出牌阶段限一次，你可以选择一名其他角色，令其将任意张手牌移出游戏直到回合结束，然后视为对其使用一张【决斗】；此牌对其造成伤害后，你获得其所有手牌。",
	jsrgdangyi: "荡异",
	jsrgdangyi_info: "主公技，每局游戏限X次，你造成伤害时可以令此伤害+1（X为你获得此技能时的已损失体力值+1）。",
	"#jsrgweisi1": "上者慑敌以威，灭敌以势。",
	"#jsrgweisi2": "哼，求存者多，未见求死者也。",
	"#jsrgweisi3": "未想逆贼区区，竟然好物甚巨。",
	"#jsrgdangyi1": "哼！斩首示众，以儆效尤。",
	"#jsrgdangyi2": "汝等仍存异心，可见心存魏阙。",
	"#jin_jsrg_simazhao:die": "愿我晋祚，万世不易，国运永昌。",
	"#jsrgxiezheng_jin_jsrg_simazhao1": "既得众将之力，何愁贼不得平？",
	"#jsrgxiezheng_jin_jsrg_simazhao2": "逆贼起兵作乱，诸位无心报国乎？",
};

export const characterTitle = {
	jin_jsrg_simazhao: "独祅吞天",
};

export const rank = "a";

export const rarity = "rare";
