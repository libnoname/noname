import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	clan_hanrong: {
		sex: "male",
		group: "qun",
		hp: 3,
		skills: ["clanlianhe", "clanhuanjia", "clanxumin"],
		clans: ["颍川韩氏"],
	},
};

export const skill = {
	//族韩融
	//我们连和！（？）
	clanlianhe: {
		audio: 2,
		trigger: { player: "phaseUseBegin" },
		filter(event, player) {
			return game.countPlayer(current => !current.isLinked()) > 1;
		},
		async cost(event, trigger, player) {
			event.result = await player
				.chooseTarget(get.prompt2(event.skill), 2, (card, player, target) => {
					return !target.isLinked();
				})
				.set("ai", target => {
					let att = get.attitude(_status.event.player, target);
					if (att > 0) {
						att /= 1.2;
					}
					return Math.abs(att);
				})
				.forResult();
		},
		async content(event, trigger, player) {
			const targets = event.targets;
			await game.doAsyncInOrder(targets, target => target.link(true));
			targets.forEach(target => {
				target
					.when({ player: "phaseUseEnd" })
					.filter(evt => evt != trigger)
					.step(async (event, trigger, player) => {
						trigger.clanlianhe_check = true;
					});
			});
			const effect = event.name + "_effect";
			player.addSkill(effect);
			player.setStorage(effect, player.getStorage(effect).concat(targets), true);
		},
		subSkill: {
			effect: {
				audio: "clanlianhe",
				trigger: { global: ["phaseUseEnd", "die"] },
				charlotte: true,
				forced: true,
				locked: false,
				popup: false,
				onremove: true,
				filter(event, player) {
					return player.getStorage("clanlianhe_effect").includes(event.player) && event.clanlianhe_check;
				},
				marktext: "连",
				intro: { content: (storage = [], player) => `已选择目标：${get.translation(storage.toUniqued())}` },
				async content(event, trigger, player) {
					player.unmarkAuto(event.name, [trigger.player]);
					if (!player.getStorage(event.name).length) {
						player.removeSkill(event.name);
					}
					if (trigger.name == "die") {
						return;
					}

					if (
						trigger.player.hasHistory("gain", evt => {
							return evt.getParent().name == "draw" && evt.getParent("phaseUse") == trigger;
						})
					) {
						return;
					}

					player.logSkill(event.name, trigger.player);

					let num = 0;
					trigger.player.getHistory("gain", evt => {
						if (evt.getParent("phaseUse") != trigger) {
							return false;
						}
						num += evt.cards.length;
						return false;
					});
					num = Math.min(num, 3);

					let result;
					if (num <= 1) {
						result = { bool: false };
					} else {
						const pos = player == trigger.player ? "e" : "he";
						result = await trigger.player
							.chooseCard(`连和：交给${get.translation(player)}${get.cnNumber(num - 1)}张牌，或点“取消”令其摸${get.cnNumber(num + 1)}张牌`, num - 1, pos)
							.set("ai", card => {
								if (get.event().draw) {
									return 0;
								}
								return 5 - get.value(card);
							})
							.set("draw", get.attitude(trigger.player, player) >= 0)
							.forResult();
					}

					if (result.bool) {
						await trigger.player.give(result.cards, player);
					} else {
						await player.draw(num + 1);
					}
				},
			},
		},
	},
	clanhuanjia: {
		audio: 2,
		trigger: { player: "phaseUseEnd" },
		filter(event, player) {
			return game.hasPlayer(current => player.canCompare(current));
		},
		direct: true,
		async content(event, trigger, player) {
			let result;
			let target;
			let winner;
			let cards = [];
			let card;
			result = await player
				.chooseTarget(get.prompt("clanhuanjia"), "与一名其他角色拼点，赢的角色可以使用一张拼点牌。然后若此牌未造成过伤害，你获得另一张拼点牌，否则你失去一个技能", (card, player, target) => {
					return player.canCompare(target);
				})
				.set("ai", target => {
					const player = _status.event.player;
					if (get.attitude(player, target) <= 0) {
						const hs = player.getCards("h").sort((a, b) => get.number(b) - get.number(a));
						const ts = target.getCards("h").sort((a, b) => get.number(b) - get.number(a));
						if (!hs.length || !ts.length) {
							return 0;
						}
						if (get.number(hs[0]) > get.number(ts[0]) && !get.tag(hs[0], "damage") && player.hasValueTarget(hs[0])) {
							return 1;
						}
						return Math.random() - 0.4;
					}
					return 0;
				})
				.forResult();
			if (!result.bool || !result.targets?.length) {
				return;
			}
			[target] = result.targets;
			event.target = target;
			player.logSkill("clanhuanjia", target);
			result = await player.chooseToCompare(target).forResult();
			if (result.tie) {
				return;
			}
			winner = result.bool ? player : target;
			event.winner = winner;
			game.getGlobalHistory("cardMove", evt => {
				if (evt.getParent(3) == event) {
					cards.addArray(evt.cards.filterInD("d"));
				}
			});
			if (!cards.length) {
				return;
			}
			event.cards = cards;
			const cardsx = cards.filter(i => get.position(i, true) == "d" && winner.hasUseTarget(i));
			if (cardsx.length) {
				result = await winner
					.chooseButton(["缓颊：是否使用其中的一张牌？", cardsx])
					.set("filterButton", button => {
						return _status.event.player.hasUseTarget(button.link);
					})
					.set("ai", button => {
						let damage = 1;
						if (_status.event.att > 2 && get.tag(button.link, "damage")) {
							damage *= 2;
						}
						return _status.event.player.getUseValue(button.link) * damage + 0.1;
					})
					.set("att", get.attitude(winner, player))
					.forResult();

				if (result.bool) {
					[card] = result.links;
					event.card = card;
					cards.remove(card);
					winner.$gain2(card, false);
					await game.delayx();
					await winner.chooseUseTarget(true, card, false);
				} else {
					return;
				}
			}
			if (
				game.hasPlayer2(current => {
					return current.hasHistory("sourceDamage", evt => evt.cards && evt.cards[0] == card);
				})
			) {
				const skills = player.getSkills(null, false, false).filter(skill => {
					const info = get.info(skill);
					if (!info || get.is.empty(info) || info.charlotte) {
						return false;
					}
					return true;
				});
				result = await player
					.chooseControl(skills)
					.set(
						"choiceList",
						skills.map(i => {
							return '<div class="skill">【' + get.translation(lib.translate[i + "_ab"] || get.translation(i).slice(0, 2)) + "】</div><div>" + get.skillInfoTranslation(i, player, false) + "</div>";
						})
					)
					.set("displayIndex", false)
					.set("prompt", "恤民：失去一个技能")
					.set("ai", () => {
						let choices = _status.event.controls.slice();
						const value = skill => get.skillRank(skill, "in") + get.skillRank(skill, "out");
						choices = choices.map(skill => [skill, value(skill)]);
						const list = choices.sort((a, b) => a[1] - b[1])[0];
						if (list[1] < 2) {
							return list[0];
						}
						if (_status.event.controls.includes("clanxumin")) {
							return "clanxumin";
						}
						return list[0];
					})
					.forResult();
				if (result.control) {
					await player.removeSkills(result.control);
				}
			} else {
				await player.gain(cards, "gain2");
			}
		},
		ai: {
			expose: 0.1,
		},
	},
};

export const translate = {
	clan_hanrong_prefix: "族",
	clan_hanrong: "族韩融",
	clanlianhe: "连和",
	clanlianhe_info: "出牌阶段开始时，你可以横置两名角色。这些角色于自己的下个出牌阶段结束时，若其此阶段未摸牌，其令你摸X+1张牌或交给你X-1张牌（X为其此阶段获得的牌数且至多为3）。",
	clanhuanjia: "缓颊",
	clanhuanjia_info: "出牌阶段结束时，你可以与一名角色拼点。赢的角色可以使用一张拼点牌。然后若此牌：未造成过伤害，你获得另一张拼点牌；造成过伤害，你失去一个技能。",
	"#clanlianhe1": "枯草难存于劲风，唯抱簇得生。",
	"#clanlianhe2": "吾所来之由，一为好，二为和。",
	"#clanhuanjia1": "我之所言，皆为君好。",
	"#clanhuanjia2": "吾言之切切，请君听之。",
	"#clan_hanrong:die": "天下兴亡，皆苦百姓……",
	"#clanxumin_clan_hanrong1": "江海陆沉，皆为黎庶之泪。",
	"#clanxumin_clan_hanrong2": "天下汹汹，百姓何辜？",
};

export const characterTitle = {
	clan_hanrong: "虎口扳渡",
};

export const rank = "c";

export const rarity = "rare";
