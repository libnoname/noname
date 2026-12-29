import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	wxdl_caocao: {
		sex: "male",
		group: "wei",
		hp: 4,
		skills: ["wxdl_kejie", "wxdl_hongqi"],
		isZhugong: true,
	},
};

export const skill = {
	//文心雕龙
	wxdl_kejie: {
		audio: 2,
		trigger: {
			player: "phaseDrawEnd",
		},
		filter(event, player) {
			if (player.countCards("h") >= 5) {
				return false;
			}
			return game.hasPlayer(current => current.isDamaged()); //current !== player &&
		},
		async cost(event, trigger, player) {
			const targets = game.filterPlayer(current => current.isDamaged()); //current !== player &&
			let answer_ok = undefined;
			let humans = targets.filter(current => current === game.me || current.isOnline());
			let locals = targets.slice(0).randomSort();
			locals.removeArray(humans);
			const eventId = get.id();
			const send = (current, player, eventId) => {
				lib.skill.wxdl_kejie.chooseBool(current, player, eventId);
				game.resume();
			};
			event._global_waiting = true;
			let time = 10000;
			if (lib.configOL && lib.configOL.choose_timeout) {
				time = parseInt(lib.configOL.choose_timeout) * 1000;
			}
			targets.forEach(current => current.showTimer(time));
			if (humans.length > 0) {
				const solve = (resolve, reject) => (result, player) => {
					if (result?.bool && !answer_ok) {
						answer_ok = player;
						resolve();
					} else {
						reject();
					}
				};
				await Promise.any(
					humans.map(
						current =>
							new Promise((resolve, reject) => {
								if (current.isOnline()) {
									current.send(send, current, player, eventId);
									current.wait(solve(resolve, reject));
								} else {
									const next = lib.skill.wxdl_kejie.chooseBool(current, player, eventId);
									const solver = solve(resolve, reject);
									if (_status.connectMode) {
										game.me.wait(solver);
									}
									return next.forResult().then(result => {
										if (_status.connectMode && !answer_ok) {
											game.me.unwait(result, current);
										} else {
											solver(result, current);
										}
									});
								}
							})
					)
				).catch(() => {});
				game.broadcastAll("cancel", eventId);
			}
			if (!answer_ok && locals.length > 0) {
				for (const current of locals) {
					const result = await lib.skill.wxdl_kejie.chooseBool(current, player).forResult();
					if (result?.bool) {
						answer_ok = current;
						break;
					}
				}
			}
			delete event._global_waiting;
			for (const i of targets) {
				i.hideTimer();
			}
			if (answer_ok && get.itemtype(answer_ok) === "player") {
				event.result = {
					bool: true,
					targets: [answer_ok],
				};
			}
		},
		async content(event, trigger, player) {
			const target = event.targets[0];
			const result = {
				skill: "xiantu",
				targets: [player],
			};
			await target.useResult(result, event);
			const result2 = await player
				.chooseCard(
					"克捷：是否重铸任意张【闪】？",
					[1, Infinity],
					(card, player, event) => {
						if (get.name(card) !== "shan") {
							return false;
						}
						return lib.filter.cardRecastable(card, player, event);
					},
					"he",
					"allowChooseAll"
				)
				.set("ai", card => 6 - get.value(card))
				.forResult();
			if (result2?.bool) {
				await player.recast(result2.cards);
				player.addTempSkill("wxdl_kejie_sha");
				player.addMark("wxdl_kejie_sha", result2.cards.length, false);
			}
		},
		chooseBool(player, source, eventId) {
			const next = player.chooseBool(`###克捷###<div class="text center">是否对${get.translation(source)}发动${get.poptip("xiantu")}？</div>`);
			next.set("id", eventId);
			next.set("_global_waiting", true);
			next.set("choice", get.attitude(player, source) > 0);
			return next;
		},
		subSkill: {
			sha: {
				charlotte: true,
				onremove: true,
				intro: {
					content: "出杀次数+#",
				},
				mod: {
					cardUsable(card, player, num) {
						if (card?.name === "sha") {
							return num + player.countMark("wxdl_kejie_sha");
						}
					},
				},
			},
		},
		derivation: "xiantu",
	},
	wxdl_hongqi: {
		audio: 2,
		trigger: {
			player: "phaseZhunbeiBegin",
		},
		limited: true,
		zhuSkill: true,
		skillAnimation: true,
		animationColor: "water",
		filter(event, player) {
			const card = new lib.element.VCard({ name: "wanjian", isCard: true });
			return player.hasUseTarget(card);
		},
		async content(event, trigger, player) {
			player.awakenSkill(event.name);
			const card = new lib.element.VCard({ name: "wanjian", isCard: true });
			await player.chooseUseTarget(card, true);
			const func = async target => {
				if (!target?.isIn() || target.group !== "wei" || target === player) {
					return;
				}
				await target.chooseToUse((card, player, event) => {
					if (get.name(card) !== "sha") {
						return false;
					}
					return lib.filter.filterCard(card, player, event);
				}, "洪起：是否使用一张杀？");
			};
			await game.doAsyncInOrder(
				game.filterPlayer(() => true),
				func
			);
		},
	},
};

export const translate = {
	wxdl_caocao: "文心雕龙曹操",
	wxdl_caocao_prefix: "文心雕龙",
	wxdl_kejie: "克捷",
	wxdl_kejie_info: `每当你的摸牌阶段结束，若手牌数小于5，受伤角色可以对你发动一次${get.poptip("xiantu")}，然后你可将任意张【闪】重铸，令你本回合增加等量使用【杀】的次数。`,
	wxdl_hongqi: "洪起",
	wxdl_hongqi_info: "主公技，限定技，准备阶段，你可以视为使用一张【万箭齐发】，然后其他魏势力角色可以使用一张【杀】。",
};

export const characterTitle = {
	wxdl_caocao: "东临碣石",
};

export const rank = "am";

export const rarity = "epic";
