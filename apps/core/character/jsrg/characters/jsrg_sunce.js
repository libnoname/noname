import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	//承
	jsrg_sunce: {
		sex: "male",
		group: "wu",
		hp: 4,
		skills: ["jsrgduxing", "jsrgzhiheng", "jsrgzhasi", "jsrgbashi"],
		isZhugong: true,
	},
};

export const skill = {
	//江山如故·承
	//404孙策
	jsrgduxing: {
		enable: "phaseUse",
		viewAs: {
			name: "juedou",
			storage: { jsrgduxing: true },
			isCard: true,
		},
		viewAsFilter(player) {
			if (player.hasSkill("jsrgduxing_used")) {
				return false;
			}
		},
		filterCard: () => false,
		selectCard: -1,
		selectTarget: [1, Infinity],
		log: false,
		async precontent(event, trigger, player) {
			player.logSkill("jsrgduxing");
			const targets = event.result.targets ?? [];
			for (let target of [player, ...targets]) {
				target.addTempSkill("jsrgduxing_allsha");
			}
			player.addTempSkill("jsrgduxing_restore");
			player.addTempSkill("jsrgduxing_used", "phaseUseAfter");
		},
		ai: {
			order: 5,
			result: {
				player(player, target) {
					let eff = Math.sign(get.effect(target, { name: "juedou" }, player, player));
					if (
						player.hasSkillTag(
							"directHit_ai",
							true,
							{
								target: target,
								card: { name: "juedou" },
							},
							true
						) ||
						ui.selected.targets.concat(target).reduce((p, c) => {
							return p + c.countCards("h");
						}, 0) < player.countCards("h", "sha")
					) {
						return 0;
					}
					return -114514;
				},
				target: -1.5,
			},
		},
		subSkill: {
			allsha: {
				charlotte: true,
				mod: {
					cardname(card, player, name) {
						if (get.color(card) == "red") {
							return "sha";
						}
					},
				},
			},
			used: { charlotte: true },
			restore: {
				charlotte: true,
				trigger: { global: "useCardAfter" },
				forced: true,
				popup: false,
				forceDie: true,
				forceOut: true,
				filter(event, player) {
					return event.card.name == "juedou" && event.card.storage?.jsrgduxing;
				},
				async content(event, trigger, player) {
					for (const current of game.filterPlayer(lib.filter.all, [], true)) {
						current.removeSkill("jsrgduxing_allsha");
					}
				},
			},
		},
	},
	jsrgzhiheng: {
		trigger: {
			source: "damageBegin1",
		},
		forced: true,
		filter(event, player) {
			if (event.getParent().type != "card") {
				return false;
			}
			let respondEvts = [];
			respondEvts.addArray(event.player.getHistory("useCard")).addArray(event.player.getHistory("respond"));
			respondEvts = respondEvts.filter(i => i.respondTo).map(evt => evt.respondTo);
			return respondEvts.some(list => {
				return list[0] == player;
			});
		},
		async content(event, trigger, player) {
			trigger.num++;
		},
	},
	jsrgzhasi: {
		trigger: {
			player: "damageBegin4",
		},
		limited: true,
		skillAnimation: true,
		animationColor: "wood",
		filter(event, player) {
			return event.num >= player.getHp();
		},
		async content(event, trigger, player) {
			player.awakenSkill(event.name);
			trigger.cancel();
			player.changeSkills(["rezhiheng"], ["jsrgzhiheng"]);
			player.addSkill("jsrgzhasi_undist");
		},
		derivation: "rezhiheng",
		subSkill: {
			undist: {
				group: "undist",
				trigger: {
					player: ["useCardAfter", "damageEnd"],
				},
				filter(event, player) {
					if (event.name == "useCard") {
						return event.targets.some(target => {
							return target != player;
						});
					}
					return true;
				},
				forced: true,
				popup: false,
				charlotte: true,
				async content(event, trigger, player) {
					player.removeSkill("jsrgzhasi_undist");
				},
				mark: true,
				intro: {
					content: "诈死中，不计入距离和座次的计算",
				},
			},
		},
	},
	jsrgbashi: {
		trigger: { player: "chooseToRespondBefore" },
		zhuSkill: true,
		usable: 4,
		filter(event, player) {
			if (event.responded) {
				return false;
			}
			if (player.storage.jsrgbashiing) {
				return false;
			}
			if (!player.hasZhuSkill("jsrgbashi")) {
				return false;
			}
			if (!event.filterCard({ name: "sha" }, player, event) && !event.filterCard({ name: "shan" }, player, event)) {
				return false;
			}
			return game.hasPlayer(function (current) {
				return current != player && current.group == "wu";
			});
		},
		check(event, player) {
			if (get.damageEffect(player, event.player, player) >= 0) {
				return false;
			}
			return true;
		},
		async content(event, trigger, player) {
			const targets = game.filterPlayer(target => target.isIn() && target !== player && target.group === "wu");
			for (const target of targets) {
				if (!((target == game.me && !_status.auto) || get.attitude(target, player) > 2 || target.isOnline())) {
					continue;
				}
				player.storage.jsrgbashiing = true;
				const list = ["sha", "shan"].filter(name => trigger.filterCard({ name: name }, player, trigger));
				const names = list.map(i => "【" + get.translation(i) + "】").join("或");
				const next = target.chooseToRespond({
					prompt: "是否替" + get.translation(player) + "打出一张" + names + "？",
					filterCard: function (card, player, event) {
						if (get.itemtype(event) !== "event") {
							event = get.event();
						}
						if (!event.namex?.includes(get.name(card))) {
							return false;
						}
						return lib.filter.cardRespondable(card, player);
					},
					namex: list,
				});
				next.set("ai", () => {
					const event = _status.event;
					return get.attitude(event.player, event.source) - 2;
				});
				next.set("skillwarn", "替" + get.translation(player) + "打出一张" + names);
				next.autochoose = (...args) => {
					if (!lib.filter.autoRespondSha.apply(next, args)) {
						return false;
					}
					return lib.filter.autoRespondShan.apply(next, args);
				};
				next.set("source", player);
				const result = await next.forResult();
				delete player.storage.jsrgbashiing;
				if (!result.bool) {
					continue;
				}
				const name = result.card.name;
				trigger.result = { bool: true, card: { name: name, isCard: true } };
				trigger.responded = true;
				trigger.animate = false;
				if (typeof target.ai.shown == "number" && target.ai.shown < 0.95) {
					target.ai.shown += 0.3;
					if (target.ai.shown > 0.95) {
						target.ai.shown = 0.95;
					}
				}
				return;
			}
			delete player.storage.jsrgbashiing;
		},
		ai: {
			respondSha: true,
			respondShan: true,
			skillTagFilter(player, tag, arg) {
				if (arg == "use") {
					return false;
				}
				if (player.storage.jsrgbashiing) {
					return false;
				}
				if (!player.hasZhuSkill("jsrgbashi")) {
					return false;
				}
				return game.hasPlayer(function (current) {
					return current != player && current.group == "wu";
				});
			},
		},
	},
};

export const translate = {
	//江山如故·承
	jsrg_sunce: "梦孙策",
	jsrg_sunce_prefix: "梦",
	jsrgduxing: "独行",
	jsrgduxing_info: "出牌阶段限一次。你可以视为使用一张可以指定任意名目标角色的【决斗】，且你与所有目标角色的红色手牌均视为【杀】直到此牌结算结束。",
	jsrgzhiheng: "猘横",
	jsrgzhiheng_info: "锁定技，当你因执行牌的效果对目标角色造成伤害时，若其于此回合响应过你使用过的牌，此伤害+1。",
	jsrgzhasi: "诈死",
	jsrgzhasi_info: `限定技，当你受到伤害值不小于你的体力值的伤害时，你可以防止此伤害，然后失去${get.poptip("jsrgzhiheng")}并获得${get.poptip("rezhiheng")}。然后你不计入距离和座次计算直到你对其他角色使用牌后或当你受到伤害后。`,
	jsrgbashi: "霸世",
	jsrgbashi_info: "主公技，每回合限四次，当你需要打出【杀】或【闪】时，你可以令其他吴势力角色选择是否打出一张【杀】或【闪】。若有角色响应，则视为你打出了一张【杀】或【闪】。",
};

export const characterTitle = {
	jsrg_sunce: "问鼎的霸王",
};

export const characterIntro = {
	jsrg_sunce: "建安五年，操、绍相拒于官渡，孙策欲阴袭许昌，迎汉帝，遂密治兵，部署诸将。未发，会为许贡门客所刺，将计就计，尽托江东于权，诈死以待天时。八月，操、绍决战，孙策亲冒矢石，斩将刈旗，得扬、豫之地。曹操败走冀、青，刘备远遁荆、益。而后历时七年，孙策三分天下已有其二，帝于洛阳，建霸王未竟之功业。权表求吴王，封为仲帝，共治天下。",
};

export const rank = "c";

export const rarity = "rare";
