import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	//转
	jsrg_guojia: {
		sex: "male",
		group: "wei",
		hp: 3,
		skills: ["jsrgqingzi", "jsrgdingce", "jsrgzhenfeng"],
	},
};

export const skill = {
	//江山如故·转
	//404郭嘉
	jsrgqingzi: {
		trigger: { player: "phaseZhunbeiBegin" },
		filter(event, player) {
			return game.hasPlayer(current => {
				if (current == player) {
					return false;
				}
				return current.hasCard(card => {
					return lib.filter.canBeDiscarded(card, player, current);
				}, "e");
			});
		},
		derivation: "xinshensu",
		async cost(event, trigger, player) {
			event.result = await player
				.chooseTarget({
					prompt: get.prompt("jsrgqingzi"),
					prompt2: "弃置任意名其他角色装备区里的一张牌，然后令这些角色获得〖神速〗直到你的下回合开始",
					filterTarget(card, player, target) {
						return target !== player && target.hasCard(card => lib.filter.canBeDiscarded(card, player, target), "e");
					},
					selectTarget: [1, Infinity],
					ai(target) {
						const currentPlayer = get.player();
						return target.hasCard(card => (lib.filter.canBeDiscarded(card, currentPlayer, target) && get.value(card, target) > 3) || (target.hp == 1 && get.value(card, target) > 0)) ? 1 : 0;
					},
				})
				.forResult();
		},
		logTarget: "targets",
		async content(event, trigger, player) {
			const { targets } = event;
			targets.sortBySeat();
			player.addSkill("jsrgqingzi_clear");
			for (const target of targets) {
				if (target.hasCard(card => lib.filter.canBeDiscarded(card, player, target), "e")) {
					await player.discardPlayerCard({
						target,
						position: "e",
						forced: true,
					});
					await target.addAdditionalSkills(`jsrgqingzi_${player.playerid}`, "xinshensu");
					player.markAuto("jsrgqingzi_clear", [target]);
				}
			}
		},
		subSkill: {
			clear: {
				audio: "jsrgqingzi",
				charlotte: true,
				trigger: {
					global: "die",
					player: "phaseBegin",
				},
				forced: true,
				popup: false,
				forceDie: true,
				onremove: true,
				filter(event, player) {
					if (event.name == "die") {
						return player == event.player || player.getStorage("jsrgqingzi_clear").includes(event.player);
					}
					return player.getStorage("jsrgqingzi_clear").length > 0;
				},
				async content(event, trigger, player) {
					const targets = player.getStorage("jsrgqingzi_clear");
					if (trigger.name === "die" && player === trigger.player) {
						for (const target of targets) {
							target.removeAdditionalSkill(`jsrgqingzi_${player.playerid}`);
						}
						player.removeSkill("jsrgqingzi_clear");
						return;
					}
					if (trigger.name == "phase") {
						event.targets = targets.slice(0).sortBySeat();
					} else {
						event.targets = [trigger.player];
					}
					const storage = player.getStorage("jsrgqingzi_clear");
					for (const target of event.targets) {
						if (storage.includes(target)) {
							storage.remove(target);
							target.removeAdditionalSkill(`jsrgqingzi_${player.playerid}`);
						}
					}
					if (!storage.length) {
						player.removeSkill("jsrgqingzi_clear");
					}
				},
			},
		},
	},
	jsrgdingce: {
		trigger: { player: "damageEnd" },
		filter(event, player) {
			if (!event.source?.isIn()) {
				return false;
			}
			return player.hasCard(card => {
				return lib.filter.cardDiscardable(card, player, "jsrgdingce");
			});
		},
		async cost(event, trigger, player) {
			const { source: target } = trigger;
			event.result = await player
				.chooseToDiscard({
					prompt: get.prompt(event.skill, target),
					prompt2: "弃置你与其的各一张手牌。若这两张牌颜色相同，你视为使用一张【洞烛先机】。",
					ai(card) {
						return _status.event.goon ? 6 - get.value(card) : 0;
					},
				})
				.set("chooseonly", true)
				.set(
					"goon",
					get.attitude(player, target) < 0 ||
						player
							.getCards("h")
							.concat(target.getCards("h"))
							.filter(card => get.value(card) < 5.5).length >= 2
				)
				.forResult();
		},
		async content(event, trigger, player) {
			const { source: target } = trigger;
			await player.discard(event.cards);
			const card = event.cards[0];
			if (!target.hasDiscardableCards(player, "h")) {
				return;
			}

			const next = player.discardPlayerCard({
				target,
				position: "h",
				forced: true,
			});
			if (target === player) {
				next.set("ai", button => {
					const card = button.link;
					return (get.color(card, false) === get.event().color ? 7.5 : 5) - get.value(card);
				});
				next.set("color", get.color(card, false));
			}
			const result = await next.forResult();

			if (!result?.bool || !result.cards?.length) {
				return;
			}
			const discardedCard = result.cards[0];
			if (get.color(card, false) === get.color(discardedCard, false)) {
				await game.delayex();
				await player.chooseUseTarget({
					card: get.autoViewAs({ name: "dongzhuxianji", isCard: true }),
					forced: true,
				});
			}
		},
	},
	jsrgzhenfeng: {
		enable: "phaseUse",
		locked: false,
		filter(event, player) {
			if (!event.jsrgzhenfeng) {
				return false;
			}
			return event.jsrgzhenfeng.some(info =>
				event.filterCard(
					{
						name: info[2],
						nature: info[3],
						storage: { jsrgzhenfeng: true },
						isCard: true,
					},
					player,
					event
				)
			);
		},
		onChooseToUse(event) {
			if (!event.jsrgzhenfeng && !game.online) {
				let str = "";
				game.countPlayer(current => {
					current.getSkills(null, false, false).forEach(skill => {
						let info = get.info(skill);
						if (!info || info.charlotte) {
							return;
						}
						let translation = get.skillInfoTranslation(skill, current);
						str += translation;
					});
				});
				event.set("jsrgzhenfeng", lib.skill.jsrgzhenfeng.getInclusion(str, null, event.player));
			}
		},
		getInclusion(str, checkCard, player) {
			let list = [];
			const names = Object.keys(lib.card);
			for (const name of names) {
				let type = get.type(name);
				if (!["basic", "trick"].includes(type)) {
					continue;
				}
				if (player && player.getStorage("jsrgzhenfeng_used").includes(type)) {
					continue;
				}
				const reg = `【${get.translation(name)}】`;
				if (name == "sha") {
					if (str.includes(reg)) {
						if (checkCard && checkCard.name == name) {
							return true;
						}
						list.push([type, "", name]);
					}
					for (let nature of lib.inpile_nature) {
						const reg1 = `【${get.translation(nature) + get.translation(name)}】`,
							reg2 = `${get.translation(nature)}【${get.translation(name)}】`;
						if (str.includes(reg1) || str.includes(reg2)) {
							if (checkCard && checkCard.name == name && checkCard.nature == nature) {
								return true;
							}
							list.push([type, "", name, nature]);
						}
					}
				} else {
					if (!str.includes(reg)) {
						continue;
					}
					if (checkCard && checkCard.name == name) {
						return true;
					}
					list.push([type, "", name]);
				}
			}
			if (checkCard) {
				return false;
			}
			return list;
		},
		chooseButton: {
			dialog(event, player) {
				let list = event.jsrgzhenfeng.filter(info => {
					return event.filterCard(
						{
							name: info[2],
							nature: info[3],
							storage: { jsrgzhenfeng: true },
							isCard: true,
						},
						player,
						event
					);
				});
				return ui.create.dialog("针锋", [list, "vcard"]);
			},
			filter(button, player) {
				return _status.event.getParent().filterCard(
					{
						name: button.link[2],
						nature: button.link[3],
						storage: { jsrgzhenfeng: true },
						isCard: true,
					},
					player,
					_status.event.getParent()
				);
			},
			check(button) {
				let player = _status.event.player;
				let card = {
					name: button.link[2],
					nature: button.link[3],
					storage: { jsrgzhenfeng: true },
					isCard: true,
				};
				let eff = player.getUseValue(card);
				if (["wugu", "zhulu_card", "yiyi", "lulitongxin", "lianjunshengyan", "diaohulishan"].includes(button.link[2])) {
					eff /= 5;
				}
				let info = get.info(card);
				if (info.toself) {
					let str = player
						.getSkills(null, false, false)
						.map(skill => {
							let info = get.info(skill);
							if (!info || info.charlotte) {
								return;
							}
							return get.skillInfoTranslation(skill, player);
						})
						.join("\n");
					if (lib.skill.jsrgzhenfeng.getInclusion(str, card)) {
						let num = 1;
						if (player.getHp() + player.hujia <= 1) {
							num++;
						}
						eff += get.damageEffect(player, player, player) * num;
					}
				}
				return eff;
			},
			backup(links, player) {
				return {
					audio: "jsrgzhenfeng",
					filterCard: () => false,
					selectCard: -1,
					popname: true,
					viewAs: {
						name: links[0][2],
						nature: links[0][3],
						storage: { jsrgzhenfeng: true },
						isCard: true,
					},
					log: false,
					async precontent(event, trigger, player) {
						player.logSkill("jsrgzhenfeng");
						const evt = event.getParent();
						if (evt != null) {
							evt.addCount = false;
						}
						player.addTempSkill("jsrgzhenfeng_used", "phaseUseAfter");
						player.markAuto("jsrgzhenfeng_used", [get.type(event.result.card)]);
					},
				};
			},
			prompt(links, player) {
				return "视为使用一张" + (get.translation(links[0][3]) || "") + get.translation(links[0][2]);
			},
		},
		mod: {
			cardUsable(card) {
				if (card.storage?.jsrgzhenfeng) {
					return Infinity;
				}
			},
			targetInRange(card) {
				if (card.storage?.jsrgzhenfeng) {
					return true;
				}
			},
		},
		ai: {
			order: 1,
			result: {
				player: 1,
			},
		},
		group: "jsrgzhenfeng_effect",
		subSkill: {
			used: {
				charlotte: true,
				onremove: true,
			},
			effect: {
				audio: "jsrgzhenfeng",
				trigger: { global: "useCardToBegin" },
				charlotte: true,
				forced: true,
				onremove: true,
				filter(event, player) {
					if (!event.card.storage?.jsrgzhenfeng) {
						return false;
					}
					let str = event.target
						.getSkills(null, false, false)
						.map(skill => {
							let info = get.info(skill);
							if (!info || info.charlotte) {
								return;
							}
							return get.skillInfoTranslation(skill, event.target);
						})
						.join("\n");
					return lib.skill.jsrgzhenfeng.getInclusion(str, event.card);
				},
				logTarget: "target",
				async content(event, trigger, player) {
					await trigger.target.damage();
				},
			},
		},
	},
};

export const translate = {
	jsrg_guojia: "梦郭嘉",
	jsrg_guojia_prefix: "梦",
	jsrgqingzi: "轻辎",
	jsrgqingzi_info: `准备阶段，你可以弃置任意名其他角色装备区里的各一张牌，然后令这些角色获得${get.poptip("xinshensu")}直到你的下回合开始。`,
	jsrgdingce: "定策",
	jsrgdingce_info: "当你受到伤害后，你可以依次弃置你与伤害来源的各一张手牌。若这两张牌颜色相同，你视为使用一张【洞烛先机】。",
	jsrgzhenfeng: "针锋",
	jsrgzhenfeng_info: "出牌阶段每种类别各限一次。你可以视为使用一张存活角色的技能描述中包含的基本牌或普通锦囊牌（无距离和次数限制）。当此牌对技能描述中包含此牌的角色生效时，你对其造成1点伤害。",
};

export const characterTitle = {
	jsrg_guojia: "赤壁的先知",
};

export const characterIntro = {
	jsrg_guojia: "初平元年二月，郭嘉拜见袁绍，闻曹操怒斥众诸侯，乃对曰：“董卓于汴水或有埋伏，慎之！”曹操未从，果败于徐荣。三月，曹操与郭嘉论天下事：“使孤成大业者，必此人也。”郭嘉从破袁绍，讨谭、尚，连战数克，计定辽东。时年三十八，征乌桓归途郭嘉因劳染疾，命悬之际竟意外饮下柳皮醋水而愈。建安十三年，曹操屯兵赤壁，郭嘉识破连环之计，议上中下三策，可胜刘备。尚未献策，曹操便决意采纳上策，“奉孝之才，足胜孤百倍，卿言上策，如何不取？”由此，赤壁战后曹操尽得天下。",
};

export const rank = "d";

export const rarity = "junk";
