import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	zc26_shen_huangyueying: {
		sex: "female",
		group: "shen",
		hp: 3,
		skills: ["zc26_cangqiao", "zc26_shenxie", "zc26_huaxiu"],
		groupInGuozhan: "shu",
	},
};

export const skill = {
	//26珍藏神黄月英
	zc26_cangqiao: {
		trigger: {
			player: "useCard",
			global: "roundStart",
		},
		filter(event, player) {
			if (event.name === "useCard") {
				if (!["duanjian", "serafuku", "yonglv"].includes(event.card.name)) {
					return false;
				}
				return player.countCards("h") < player.maxHp;
			}
			return true;
		},
		async cost(event, trigger, player) {
			event.result = await player.chooseBool(get.prompt(event.skill), () => true).forResult();
		},
		async content(event, trigger, player) {
			if (trigger.name === "useCard") {
				await player.drawTo(player.maxHp);
			} else {
				if (!_status.zc26_cangqiao) {
					game.broadcastAll(() => {
						_status.zc26_cangqiao = [
							{ name: "duanjian", number: 13, suit: "club" },
							{ name: "serafuku", number: 9, suit: "heart" },
							{ name: "yonglv", number: 13, suit: "club" },
						];
						for (const info of _status.zc26_cangqiao) {
							if (!lib.inpile.includes(info.name)) {
								lib.inpile.add(info.name);
							}
						}
					});
				}
				const list = ["duanjian", "serafuku", "yonglv"];
				const cards = [];
				for (const name of list) {
					let card = get.discardPile(name);
					if (card) {
						cards.add(card);
					} else {
						const info = _status.zc26_cangqiao.find(i => i.name === name);
						if (info) {
							game.broadcastAll(info => {
								_status.zc26_cangqiao.remove(info);
							}, info);
							card = game.createCard2(name, info.suit, info.number);
							card.addCardtag("gifts");
							cards.add(card);
						}
					}
				}
				if (cards.length) {
					await player.gain(cards, "draw2");
				}
			}
		},
	},
	zc26_shenxie: {
		usable: 1,
		trigger: { global: "useCardAfter" },
		filter(event, player) {
			if (!event.targets.includes(player) || event.targets.length !== 1) {
				return false;
			} else if (get.color(event.card) !== "black") {
				return false;
			}
			const storage = player.getStorage(
				"zc26_shenxie",
				lib.inpile.filter(name => get.type(name) === "delay")
			);
			if (!storage.some(name => player.hasUseTarget(name))) {
				return false;
			}
			return game.hasPlayer(current => current.countCards("ej", { type: "equip" }));
		},
		async cost(event, trigger, player) {
			const storage = player
				.getStorage(
					event.skill,
					lib.inpile.filter(name => get.type(name) === "delay")
				)
				.filter(name => player.hasUseTarget(name));
			const choice = storage
				.map(name => [name, player.getUseValue(get.autoViewAs({ name, isCard: false }, "unsure"))])
				.reduce(
					(max, info) => {
						if (max[1] < info[1]) {
							return info;
						}
						return max;
					},
					[null, 0]
				)[0];
			const result = await player
				.chooseTarget(get.prompt2(event.skill), (_, player, target) => target.countCards("ej", { type: "equip" }))
				.set("ai", target => {
					const { player, choice } = get.event();
					const es = target.getCards("ej", { type: "equip" });
					if (!choice) {
						return 0;
					}
					if (get.attitude(player, target) > 0) {
						return 5 - Math.min(...es.map(card => get.equipValue(card)));
					}
					return Math.max(...es.map(card => get.equipValue(card)));
				})
				.set("choice", choice)
				.forResult();
			event.result = {
				bool: result?.bool,
				targets: result?.targets,
				cost_data: choice,
			};
		},
		async content(event, trigger, player) {
			const {
				targets: [target],
				cost_data: choice,
			} = event;
			const result = await player
				.choosePlayerCard(target, `###神械###将${get.translation(target)}场上的一张牌当作延时锦囊牌使用`, "ej", true)
				.set("filterButton", ({ link }) => get.type(link) === "equip")
				.set("ai", ({ link }) => {
					const { player, target } = get.event();
					if (get.attitude(player, target) > 0) {
						return 10 - get.equipValue(link);
					}
					return get.equipValue(link);
				})
				.forResult();
			if (result?.bool && result.cards?.length) {
				const storage = player
					.getStorage(
						event.name,
						lib.inpile.filter(name => get.type(name) === "delay")
					)
					.filter(name => player.hasUseTarget(name));
				const { links } = await player
					.chooseVCardButton(true, "神械：请选择要使用的延时锦囊牌", storage.slice())
					.set("ai", ({ link: [_, __, name] }) => {
						const { player, choice } = get.event();
						if (choice) {
							return name === choice;
						}
						return player.getUseValue(name);
					})
					.set("choice", choice)
					.forResult();
				if (links?.length) {
					const name = links[0][2];
					storage.remove(name);
					if (!storage.length) {
						storage.addArray(lib.inpile.filter(name => get.type(name) === "delay"));
					}
					player.setStorage(event.name, storage, true);
					await player.chooseUseTarget({ name, storage: { equipEnable: true }, isCard: false }, result.cards, true);
				}
			}
		},
	},
	zc26_huaxiu: {
		usable: 1,
		enable: "phaseUse",
		onChooseToUse(event) {
			if (game.online) {
				return;
			}
			event.set(
				"zc26_huaxiu",
				["duanjian", "serafuku", "yonglv"].filter(i => i in lib.card)
			);
		},
		filter(event, player) {
			return event.zc26_huaxiu?.length;
		},
		manualConfirm: true,
		async content(event, trigger, player) {
			const list = event.getParent(2).zc26_huaxiu.map(name => [get.type(name), "", name]);
			const result = await player
				.chooseButton(true, ["化朽", "选择要升级的装备", [list, "vcard"]])
				.set("ai", button => {
					const player = get.player();
					const name = button.link[2];
					const num = game.countPlayer(current => {
						const hs = current.countVCards("h", card => name === card.name);
						const es = current.countVCards("e", card => name === card.name);
						const js = current.countVCards("j", card => get.type(card) === "delay" && card.storage.equipEnable && name === get.name(card, false));
						return get.sgnAttitude(player, current) * (es + js + current === player ? hs : 0);
					});
					return num;
				})
				.forResult();
			if (result?.bool && result.links?.length) {
				const name = result.links[0][2];
				const map = {
					duanjian: "zc26_zhuge",
					serafuku: "zc26_bagua",
					yonglv: "zc26_lingling",
				};
				game.log(player, "将", `#y${get.translation({ name })}`, "升级为", `#y${get.translation({ name: map[name] })}`);
				player.addTempSkill("zc26_huaxiu_restore", { player: "phaseBegin" });
				game.broadcastAll(
					(name, player, map) => {
						if (!_status.zc26_huaxiu_origin) {
							_status.zc26_huaxiu_origin = {};
							for (const name of ["duanjian", "serafuku", "yonglv"]) {
								_status.zc26_huaxiu_origin[name] = {
									info: lib.card[name],
									translate: lib.translate[name],
									translate2: lib.translate[`${name}_info`],
								};
							}
						}
						lib.card[name] = lib.card[map[name]];
						lib.translate[name] = lib.translate[map[name]];
						lib.translate[`${name}_info`] = lib.translate[`${map[name]}_info`];
						_status.zc26_huaxiu ??= {};
						_status.zc26_huaxiu[name] ??= [];
						_status.zc26_huaxiu[name].add(player);
						lib.init.sheet(`
							.card[data-card-name = "${name}"]>.image {
								background-image: url(${lib.assetURL}image/card/${map[name]}.png) !important;
							}
						`);
					},
					name,
					player,
					map
				);
				function check(name, target, method) {
					if (method === "e") {
						return target.hasVCard({ name }, "e");
					} else if (method === "j") {
						return target.hasVCard(card => {
							if (!card.storage?.equipEnable) {
								return false;
							}
							return card.cards.some(cardx => cardx.name === name);
						}, "j");
					}
					return false;
				}
				const removeSkill = get.skillsFromEquips([{ name }]);
				const addSkill = get.skillsFromEquips([{ name: map[name] }]);
				for (const current of game.players) {
					const keepSkills = Object.values(current.additionalSkills).flat();
					const removeSkill2 = removeSkill.slice().removeArray(keepSkills);
					if (removeSkill2.length) {
						current.removeSkill(removeSkill2);
					}
					if (check(name, current, "j")) {
						current.addSkill(addSkill);
					}
					if (check(name, current, "e")) {
						current.addEquipTrigger({ name: map[name] });
					}
					const vcards = current.getVCards("e", { name });
					while (vcards.length) {
						const vcard = vcards.shift();
						current.$addVirtualEquip(vcard, vcard.cards);
					}
				}
			}
		},
		subSkill: {
			restore: {
				charlotte: true,
				onremove(player, skill) {
					get.info(skill).contentx.apply(this, [null, null, player]);
				},
				trigger: { player: "phaseBegin" },
				filter(event, player) {
					for (const name of ["duanjian", "serafuku", "yonglv"]) {
						if (_status.zc26_huaxiu?.[name]?.includes(player)) {
							return true;
						}
					}
					return false;
				},
				forced: true,
				popup: false,
				async content(event, trigger, player) {
					get.info(event.name).contentx.apply(this, arguments);
				},
				contentx(event, trigger, player) {
					game.broadcastAll(player => {
						for (const name of ["duanjian", "serafuku", "yonglv"]) {
							if (_status.zc26_huaxiu?.[name]?.includes(player)) {
								_status.zc26_huaxiu[name].remove(player);
								lib.init.sheet(`
									.card[data-card-name = "${name}"]>.image {
										background-image: url(${lib.assetURL}image/card/${name}.png) !important;
									}
								`);
							}
						}
					}, player);
					function check(name, target, method) {
						if (method === "e") {
							return target.hasVCard({ name }, "e");
						} else if (method === "j") {
							return target.hasVCard(card => {
								if (!card.storage?.equipEnable) {
									return false;
								}
								return card.cards.some(cardx => cardx.name === name);
							}, "j");
						}
						return false;
					}
					const map = {
						duanjian: "zc26_zhuge",
						serafuku: "zc26_bagua",
						yonglv: "zc26_lingling",
					};
					for (const name of ["duanjian", "serafuku", "yonglv"]) {
						if (name in _status.zc26_huaxiu && !_status.zc26_huaxiu[name].length) {
							game.log(`#y${get.translation({ name })}`, "的效果还原了");
							game.broadcastAll(name => {
								delete _status.zc26_huaxiu[name];
							}, name);
							lib.card[name] = _status.zc26_huaxiu_origin[name].info;
							lib.translate[name] = _status.zc26_huaxiu_origin[name].translate;
							lib.translate[`${name}_info`] = _status.zc26_huaxiu_origin[name].translate2;
							const addSkill = get.skillsFromEquips([{ name }]);
							const removeSkill = get.skillsFromEquips([{ name: map[name] }]);
							for (const current of game.players) {
								const keepSkills = Object.values(current.additionalSkills).flat();
								const removeSkill2 = removeSkill.slice().removeArray(keepSkills);
								if (removeSkill2.length) {
									current.removeSkill(removeSkill2);
								}
								if (check(name, current, "j")) {
									current.addSkill(addSkill);
								} else if (check(name, current, "e")) {
									current.addEquipTrigger({ name });
								}
								const vcards = current.getVCards("e", { name });
								while (vcards.length) {
									const vcard = vcards.shift();
									current.$addVirtualEquip(vcard, vcard.cards);
								}
							}
						}
					}
				},
			},
		},
		ai: {
			order: 10,
			result: {
				player: 1,
			},
		},
	},
	zc26_zhuge_skill: {
		equipSkill: true,
		firstDo: true,
		locked: true,
		audio: "zhuge_skill",
		mod: {
			cardUsable(card, player, num) {
				const cards = player.getCards("e", card => get.name(card) === "zc26_zhuge");
				if (card.name === "sha") {
					if (!cards.length || player.hasSkill("zc26_zhuge_skill", null, false) || cards.some(card => card !== _status.zc26_zhuge_temp && !ui.selected.cards.includes(card))) {
						if (get.is.versus() || get.is.changban()) {
							return num + 3;
						}
						return Infinity;
					}
				}
			},
			cardEnabled2(card, player) {
				if (!_status.event.addCount_extra || player.hasSkill("zc26_zhuge_skill", null, false)) {
					return;
				}
				const cards = player.getCards("e", card => get.name(card) === "zc26_zhuge");
				if (card && cards.includes(card)) {
					let cardz;
					try {
						cardz = get.card();
					} catch (e) {
						return;
					}
					if (!cardz || cardz.name !== "sha") {
						return;
					}
					_status.zc26_zhuge_temp = card;
					const bool = lib.filter.cardUsable(get.autoViewAs(cardz, ui.selected.cards.concat([card])), player);
					delete _status.zc26_zhuge_temp;
					if (!bool) {
						return false;
					}
				}
			},
		},
		trigger: { player: ["useCard1", "useCardToPlayered"] },
		filter(event, player, triggername) {
			if (event.card.name !== "sha") {
				return false;
			}
			if (event.name === "useCard") {
				return !event.audioed && player.countUsed("sha", true) > 1 && event.getParent().type === "phase";
			}
			return game.dead.length && event.target.countCards("h");
		},
		async cost(event, trigger, player) {
			if (trigger.name === "useCard") {
				event.result = { bool: true };
			} else {
				event.result = await player
					.chooseTarget(`###${get.prompt(event.skill)}###令任意名死亡角色依次观看${get.translation(trigger.target)}手牌并可以重铸其中一张牌`, [1, game.dead.length])
					.set("filterTarget", (_, player, target) => target.isDead())
					.set("ai", target => get.attitude(get.player(), target) > 0)
					.set("deadTarget", true)
					.forResult();
			}
		},
		async content(event, trigger, player) {
			if (trigger.name === "useCard") {
				trigger.audioed = true;
			} else {
				event.targets.sortBySeat(_status.currentPhase);
				for (const current of event.targets) {
					if (!current.isDead()) {
						continue;
					}
					await current.viewHandcards(trigger.target);
					const cards = trigger.target.getCards("h", card => lib.filter.cardRecastable(card, trigger.target, trigger.target));
					if (!cards.length) {
						return;
					}
					const result = await current
						.chooseCardButton(`请选择重铸${get.translation(trigger.target)}的一张手牌`, cards)
						.set("ai", ({ link }) => {
							const { player, target } = get.event();
							if (get.attitude(player, target) > 0) {
								return 20 - get.value(link);
							}
							return get.value(link);
						})
						.set("target", trigger.target)
						.set("forceDie", true)
						.forResult();
					if (result?.bool && result.links?.length) {
						await trigger.target.recast(result.links);
					}
				}
			}
		},
	},
	zc26_bagua_skill: {
		equipSkill: true,
		audio: "bagua_skill",
		trigger: { player: ["chooseToRespondBegin", "chooseToUseBegin"] },
		filter(event, player) {
			if (event.responded) {
				return false;
			}
			if (event.zc26_bagua_skill) {
				return false;
			}
			if (!event.filterCard || !event.filterCard(get.autoViewAs({ name: "shan" }, []), player, event)) {
				return false;
			}
			if (event.name === "chooseToRespond" && !lib.filter.cardRespondable(get.autoViewAs({ name: "shan" }, []), player, event)) {
				return false;
			}
			if (player.hasSkillTag("unequip2")) {
				return false;
			}
			const evt = event.getParent();
			if (
				evt.player &&
				evt.player.hasSkillTag("unequip", false, {
					name: evt.card ? evt.card.name : null,
					target: player,
					card: evt.card,
				})
			) {
				return false;
			}
			return true;
		},
		check(event, player) {
			if (!event) {
				return true;
			}
			if (event.ai1 || event.ai) {
				const ai = event.ai1 || event.ai;
				const tmp = _status.event;
				_status.event = event;
				const result = ai({ name: "shan" }, _status.event.player, event);
				_status.event = tmp;
				if (result > 0) {
					return true;
				}
			}
			const type = event.name === "chooseToRespond" ? "respond" : "use";
			const evt = event.getParent();
			if (player.hasSkillTag("noShan", null, type)) {
				return false;
			}
			if (!evt || !evt.card || !evt.player || player.hasSkillTag("useShan", null, type)) {
				return true;
			}
			if (evt.card && evt.player && player.isLinked() && game.hasNature(evt.card) && get.attitude(player, evt.player._trueMe || evt.player) > 0) {
				return false;
			}
			return true;
		},
		async content(event, trigger, player) {
			trigger.zc26_bagua_skill = true;
			if (game.dead.length) {
				const { targets } = await player
					.chooseTarget(`###${get.prompt(event.name)}###令一名死亡角色卜算3`)
					.set("filterTarget", (_, player, target) => target.isDead())
					.set("ai", target => get.attitude(get.player(), target) > 0)
					.set("deadTarget", true)
					.forResult();
				if (targets?.length) {
					player.line(targets[0]);
					game.log(player, "令", targets[0], "卜算3");
					await targets[0].chooseToGuanxing(3).set("forceDie", true);
				}
			}
			const result = await player
				.judge("zc26_bagua", card => (get.color(card) === "red" ? 1.5 : -0.5))
				.set("judge2", result => result.bool)
				.forResult();
			if (result.bool > 0) {
				trigger.untrigger();
				trigger.set("responded", true);
				trigger.result = { bool: true, card: get.autoViewAs({ name: "shan", isCard: true }, []), cards: [] };
			}
		},
		ai: {
			respondShan: true,
			freeShan: true,
			skillTagFilter(player, tag, arg) {
				if (tag !== "respondShan" && tag !== "freeShan") {
					return;
				}
				if (player.hasSkillTag("unequip2")) {
					return false;
				}
				if (!arg || !arg.player) {
					return true;
				}
				if (
					arg.player.hasSkillTag("unequip", false, {
						target: player,
					})
				) {
					return false;
				}
				return true;
			},
			effect: {
				target(card, player, target, effect) {
					if (target.hasSkillTag("unequip2")) {
						return;
					}
					if (
						player.hasSkillTag("unequip", false, {
							name: card ? card.name : null,
							target: target,
							card: card,
						}) ||
						player.hasSkillTag("unequip_ai", false, {
							name: card ? card.name : null,
							target: target,
							card: card,
						})
					) {
						return;
					}
					if (get.tag(card, "respondShan")) {
						return 0.5;
					}
				},
			},
		},
	},
	zc26_lingling_skill: {
		equipSkill: true,
		trigger: {
			player: "phaseZhunbeiBegin",
			global: "roundEnd",
		},
		getIndex(event, player) {
			if (event.name === "phaseZhunbei") {
				return 1;
			}
			const es = player.getCards("e", card => get.info(card)?.name === "zc26_lingling");
			const js = player.getCards("j", card => {
				if (get.type(card) !== "delay") {
					false;
				}
				const vcard = card[card.cardSymbol];
				if (!vcard || !vcard.storage?.equipEnable) {
					return false;
				}
				return vcard.cards.some(cardx => get.info(cardx)?.name === "zc26_lingling");
			});
			return es.concat(js);
		},
		filter(event, player, triggername, card) {
			if (event.name === "phaseZhunbei") {
				return true;
			}
			if (!game.dead.length) {
				return false;
			}
			return !event.next[event.next.length - 1]?.zc26_lingling?.includes(card);
		},
		forced: true,
		async content(event, trigger, player) {
			if (trigger.name === "phaseZhunbei") {
				const { targets } = await player
					.chooseTarget(`軨軨：选择一名角色对其造成1点雷电伤害`, true)
					.set("ai", target => get.damageEffect(target, get.player(), get.player(), "thunder"))
					.forResult();
				if (targets?.length) {
					await targets[0].damage(player, "thunder");
				}
			} else {
				trigger.next[trigger.next.length - 1].zc26_lingling ??= [];
				trigger.next[trigger.next.length - 1].zc26_lingling.add(event.indexedData);
				const targets = game.dead.slice();
				const map = await game.chooseAnyOL(targets, get.info(event.name).chooseControl, [player, event.indexedData]).forResult();
				for (const target of targets) {
					const source = game.findPlayer(current => current.hasCard(card => card === event.indexedData, "ej"));
					let aim;
					const control = map.get(target).control;
					if (control === "上家") {
						aim = source?.previous;
					} else if (control === "下家") {
						aim = source?.next;
					}
					if (!source || !aim) {
						return;
					}
					await target
						.moveCard(true, source, aim, card => {
							const cardx = get.event().card;
							if (get.itemtype(card) === "card") {
								return card === cardx;
							}
							return card === cardx[cardx.cardSymbol];
						})
						.set("card", event.indexedData)
						.set("forceDie", true)
						.setContent(async (event, trigger, player) => {
							if (player.canMoveCard(null, event.nojudge, event.sourceTargets, event.aimTargets, event.filter, event.canReplace ? "canReplace" : "noReplace")) {
								const source = event.sourceTargets[0];
								const aim = event.aimTargets[0];
								let position = "j";
								event.result = {
									bool: true,
									links: [event.card],
									card: event.card,
								};
								if (source.getCards("e").includes(event.card)) {
									position = "e";
									/*if (!event.card.cards?.length) {
										source.removeVirtualEquip(event.card);
									}*/
									await aim.equip(event.card);
								} else {
									/*if (!event.card.cards?.length) {
										source.removeVirtualJudge(event.card);
									}*/
									await aim.addJudge(event.card, event.card?.cards);
								}
								if (event.card.cards?.length) {
									source.$give(event.card.cards, aim, false);
								}
								game.log(source, "的", event.card, "被移动给了", aim);
								event.result.position = position;
								await game.delay();
							}
						});
				}
			}
		},
		chooseControl(player, source, card, eventId) {
			return player
				.chooseControl(["上家", "下家"])
				.set("prompt", "軨軨：秘密选择一个方向")
				.set("prompt2", `令${get.translation(source)}的${get.translation(card)}移动至其上家或下家`)
				.set("ai", () => {
					//哪管死后洪水滔天
					const controls = get.event().controls.slice();
					return get.event().getRand() < 0.5 ? controls[0] : controls[1];
				})
				.set("id", eventId)
				.set("_global_waiting", true);
		},
	},
};

export const translate = {
	zc26_shen_huangyueying: "26神黄月英",
	zc26_shen_huangyueying_prefix: "26|神",
	zc26_cangqiao: "藏巧",
	zc26_cangqiao_info: "每轮开始时，你可以获得游戏外或弃牌堆中的【断剑】、【水手服】、【庸驴】各至多一张；你使用上述牌时可以将手牌摸至体力上限。",
	zc26_shenxie: "神械",
	zc26_shenxie_info: "每回合限一次，以你为唯一目标的黑色牌结算后，你可以将场上一张装备牌当未以此法使用过的延时锦囊牌使用（均使用过后重置）；此类锦囊牌在判定区内同时有被转化的装备牌的效果。",
	zc26_huaxiu: "化朽",
	zc26_huaxiu_info: `出牌阶段限一次，你可以将一种“藏巧”装备牌效果修改为下述对应顺序的牌直到下回合开始：${get.poptip("zc26_zhuge")}、${get.poptip("zc26_bagua")}、${get.poptip("zc26_lingling")}。`,
	zc26_zhuge_skill: "魂·诸葛连弩",
	zc26_zhuge_skill_info: "你使用【杀】无次数限制且指定目标后，你可以令任意名死亡角色依次观看目标手牌并可以重铸其中一张牌。",
	zc26_bagua_skill: "魂·八卦阵",
	zc26_bagua_skill_info: "当你需要使用或打出【闪】时，你可以进行一次判定，若结果为红色，视为使用或打出之；判定前你可以令一名死亡角色卜算3。",
	zc26_lingling_skill: "軨軨",
	zc26_lingling_skill_info: "准备阶段，你须对一名角色造成1点雷电伤害；每轮结束时，所有死亡角色同时秘密选择上家或下家，然后按顺序（死亡由前到后）依次移动此牌至选择的角色对应区域内。",
};

export const characterTitle = {
	zc26_shen_huangyueying: "卧龙的点睛人",
};

export const rank = "a";

export const rarity = "legend";
