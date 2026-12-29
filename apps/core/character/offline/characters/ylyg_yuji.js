import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	ylyg_yuji: {
		sex: "male",
		group: "qun",
		hp: 3,
		skills: ["ylygguhuo"],
		dieAudios: ["reyuji"],
	},
};

export const skill = {
	//雁翎于吉
	ylygguhuo: {
		audio: "reguhuo",
		derivation: ["ylyghuinu"],
		getList(event, player) {
			return get.inpileVCardList(info => {
				if (!["basic", "trick"].removeArray(player.getStorage("ylygguhuo_used")).includes(info[0])) {
					return false;
				}
				return event.filterCard(get.autoViewAs({ name: info[2], nature: info[3] }, "unsure"), player, event);
			});
		},
		hiddenCard(player, name) {
			return lib.inpile.includes(name) && player.countCards("hs") && !player.getStorage("ylygguhuo_used").includes(get.type(name));
		},
		enable: "chooseToUse",
		filter(event, player) {
			return player.countCards("hs") && get.info("ylygguhuo").getList(event, player).length;
		},
		chooseButton: {
			dialog(event, player) {
				return ui.create.dialog("蛊惑", [get.info("ylygguhuo").getList(event, player), "vcard"], "hidden");
			},
			check(button) {},
			backup(links, player) {
				return {
					filterCard(card) {
						let bool = true;
						const vcard = get.autoViewAs(card, [card]);
						vcard.suit = "none";
						vcard.number = null;
						const mod = game.checkMod(vcard, player, "unchanged", "cardEnabled2", player);
						if (mod !== "unchanged") {
							bool = mod;
						}
						return bool;
					},
					selectCard: 1,
					position: "hs",
					ignoreMod: true,
					aiUse: Math.random(),
					viewAs: {
						name: links[0][2],
						nature: links[0][3],
						suit: "none",
						number: null,
					},
					ai1(card) {
						const player = _status.event.player;
						const enemyNum = game.countPlayer(current => current !== player && !current.hasSkill("ylyghuinu") && (get.realAttitude || get.attitude)(current, player) < 0);
						const cardx = lib.skill.ylygguhuo_backup.viewAs;
						if (enemyNum) {
							if (card.name === cardx.name && (card.name !== "sha" || get.is.sameNature(card, cardx))) {
								return 2 + Math.random() * 3;
							} else if (lib.skill.ylygguhuo_backup.aiUse < 0.5 && !player.isDying()) {
								return 0;
							}
						}
						return 6 - get.value(card);
					},
					async precontent(event, trigger, player) {
						player.logSkill("ylygguhuo");
						player.addTempSkill("ylygguhuo_guess");
						player.addTempSkill("ylygguhuo_used");
						player.markAuto("ylygguhuo_used", get.type(event.result.card.name));
						const [card] = event.result.cards;
						event.result.card.suit = get.suit(card);
						event.result.card.number = get.number(card);
					},
				};
			},
			prompt(links, player) {
				return `扣置一张手牌当作${get.translation(links[0][3]) || ""}【${get.translation(links[0][2])}】使用`;
			},
		},
		ai: {
			save: true,
			respondSha: true,
			respondShan: true,
			fireAttack: true,
			skillTagFilter(player) {
				if (!player.countCards("hs") || player.getStorage("ylygguhuo_used").includes("basic")) {
					return false;
				}
			},
			tag: {
				save: 1,
				recover: 1,
			},
			threaten: 1.2,
			order: 8.1,
			result: {
				player: 1,
			},
		},
		subSkill: {
			guess: {
				trigger: {
					player: ["useCardBefore"],
				},
				forced: true,
				silent: true,
				popup: false,
				firstDo: true,
				charlotte: true,
				filter(event, player) {
					return event.skill === "ylygguhuo_backup";
				},
				async content(event, trigger, player) {
					let isFake = false;
					const [card] = trigger.cards;
					if (card.name !== trigger.card.name || (card.name === "sha" && !get.is.sameNature(trigger.card, card))) {
						isFake = true;
					}
					player.popup(trigger.card.name, "metal");
					const next = player.lose(card, ui.ordering).set("relatedEvent", trigger);
					await next;
					trigger.throw = false;
					trigger.skill = "ylygguhuo_backup";
					game.log(player, "声明", trigger.targets?.length ? "对" : "", trigger.targets || "", "使用", trigger.card);
					const targets = game.filterPlayer(target => target.countCards("h") > player.countCards("h"));
					const doubter = targets.filter(target => target.hasSkill("ylyghuinu"));
					const acceptor = [];
					game.broadcastAll(
						(card, player) => {
							_status.guhuoNode = card.copy("thrown");
							if (lib.config.cardback_style !== "default") {
								_status.guhuoNode.style.transitionProperty = "none";
								ui.refresh(_status.guhuoNode);
								_status.guhuoNode.classList.add("infohidden");
								ui.refresh(_status.guhuoNode);
								_status.guhuoNode.style.transitionProperty = "";
							} else {
								_status.guhuoNode.classList.add("infohidden");
							}
							_status.guhuoNode.style.transform = "perspective(600px) rotateY(180deg) translateX(0)";
							player.$throwordered2(_status.guhuoNode);
						},
						trigger.cards[0],
						player
					);
					event.onEnd01 = () => {
						_status.guhuoNode.removeEventListener("webkitTransitionEnd", _status.event.onEnd01);
						setTimeout(() => {
							_status.guhuoNode.style.transition = "all ease-in 0.3s";
							_status.guhuoNode.style.transform = "perspective(600px) rotateY(270deg)";
							const onEnd = () => {
								_status.guhuoNode.classList.remove("infohidden");
								_status.guhuoNode.style.transition = "all 0s";
								ui.refresh(_status.guhuoNode);
								_status.guhuoNode.style.transform = "perspective(600px) rotateY(-90deg)";
								ui.refresh(_status.guhuoNode);
								_status.guhuoNode.style.transition = "";
								ui.refresh(_status.guhuoNode);
								_status.guhuoNode.style.transform = "";
								_status.guhuoNode.removeEventListener("webkitTransitionEnd", onEnd);
							};
							_status.guhuoNode.listenTransition(onEnd);
						}, 300);
					};
					const prompt = `${get.translation(player)}声明${trigger.targets?.length ? `对${get.translation(trigger.targets)}` : ""}使用${get.translation(trigger.card)}，是否质疑？`;
					for (const target of targets) {
						if (doubter.includes(target)) {
							game.log(target, "#y质疑");
							target.popup("质疑！", "fire");
							continue;
						}
						const { links } = await target
							.chooseButton([prompt, [["reguhuo_ally", "reguhuo_betray"], "vcard"]], true)
							.set("ai", button => {
								const player = _status.event.player;
								const evt = _status.event.getParent("ylygguhuo_guess");
								const evtx = evt.getTrigger();
								if (!evt) {
									return Math.random();
								}
								const card = { name: evtx.card.name, nature: evtx.card.nature, isCard: true };
								const ally = button.link[2] === "reguhuo_ally";
								if (ally && (player.hp <= 1 || get.attitude(player, evt.player) >= 0)) {
									return 1.1;
								}
								if (!ally && get.attitude(player, evt.player) < 0 && evtx.name === "useCard") {
									let eff = 0;
									const targetsx = evtx.targets || [];
									for (const target of targetsx) {
										const isMe = target === evt.player;
										eff += get.effect(target, card, evt.player, player) / (isMe ? 1.5 : 1);
									}
									eff /= 1.5 * targetsx.length || 1;
									if (eff > 0) {
										return 0;
									}
									if (eff < -7) {
										return Math.random() + Math.pow(-(eff + 7) / 8, 2);
									}
									return Math.pow((get.value(card, evt.player, "raw") - 4) / (eff === 0 ? 5 : 10), 2);
								}
								return Math.random();
							})
							.forResult();
						if (links[0][2] === "reguhuo_betray") {
							target.addExpose(0.2);
							game.log(target, "#y质疑");
							target.popup("质疑！", "fire");
							doubter.add(target);
						} else {
							game.log(target, "#g不质疑");
							target.popup("不质疑", "wood");
							acceptor.add(target);
						}
					}
					await game.delayx();
					game.broadcastAll(onEnd => {
						_status.event.onEnd01 = onEnd;
						if (_status.guhuoNode) {
							_status.guhuoNode.listenTransition(onEnd, 300);
						}
					}, event.onEnd01);
					await game.delay(2);
					if (isFake) {
						if (doubter.length) {
							doubter.forEach(target => target.popup("质疑正确", "wood"));
							game.log(player, "声明的", trigger.card, "作废了");
							trigger.cancel();
							trigger.getParent().goto(0);
							trigger.line = false;
							const giver = acceptor.concat(game.filterPlayer(target => target !== player && !targets.includes(target)));
							if (giver.length) {
								player.line(giver, "yellow");
								await game.doAsyncInOrder(giver, async target => target.chooseToGive(player, "h", true));
							}
						}
					} else if (doubter.length) {
						doubter.forEach(target => target.popup("质疑错误", "fire"));
						player.line(doubter, "fire");
						await game.doAsyncInOrder(doubter, async target => {
							await target.loseHp();
							await target.addSkills("ylyghuinu");
						});
					}
					await game.delay(2);
					if (isFake) {
						game.broadcastAll(() => ui.clear());
					} // game.broadcastAll(ui.clear); 原来的代码抽象喵
				},
			},
			used: {
				charlotte: true,
				onremove: true,
				intro: {
					content: "已转化过<span class=thundertext>$牌</span>",
				},
			},
		},
	},
	ylyghuinu: {
		locked: true,
		mark: true,
		intro: {
			content: (storage, player, skill) => get.skillInfoTranslation(skill, player),
		},
	},
};

export const translate = {
	ylyg_yuji: "雁翎于吉",
	ylyg_yuji_prefix: "雁翎",
	ylygguhuo: "蛊惑",
	ylygguhuo_info: `每回合每种类别限一次，你可以扣置一张手牌当任意基本牌或普通锦囊牌使用，手牌数大于你的角色依次选择是否质疑，然后翻开此牌：若为假，且有角色质疑则此牌作废，选择不质疑的角色各交给你一张手牌；若为真，质疑的角色依次失去1点体力并获得${get.poptip("ylyghuinu")}。`,
	ylyghuinu: "恚怒",
	ylyghuinu_info: `锁定技，你必须质疑${get.poptip("ylygguhuo")}。`,
};

export const characterTitle = {
	ylyg_yuji: "江东的福神",
};

export const rank = "bm";

export const rarity = "rare";
