import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	re_guojia: {
		sex: "male",
		group: "wei",
		hp: 3,
		skills: ["tiandu", "new_reyiji"],
	},
};

export const skill = {
	new_reyiji: {
		audio: "reyiji",
		audioname: ["yj_sb_guojia", "yj_sb_guojia_shadow"],
		audioname2: { sxrm_caocao: "reyiji_sxrm_caocao", tw_sxrm_caocao: "reyiji_sxrm_caocao" },
		trigger: {
			player: "damageEnd",
		},
		frequent: true,
		filter(event) {
			return event.num > 0;
		},
		getIndex(event, player, triggername) {
			return event.num;
		},
		async content(event, trigger, player) {
			let result;

			// step 0
			result = await player.draw(2).forResult();
			if (_status.connectMode) {
				game.broadcastAll(() => {
					_status.noclearcountdown = true;
				});
			}
			event.given_map = {};
			event.num = 2;

			// step 1..2 (loop until all cards assigned or player cancels)
			while (event.num > 0) {
				result = await player
					.chooseCardTarget({
						filterCard(card) {
							return get.itemtype(card) == "card" && !card.hasGaintag("reyiji_tag");
						},
						filterTarget: lib.filter.notMe,
						selectCard: [1, event.num],
						prompt: "请选择要分配的卡牌和目标",
						ai1(card) {
							return ui.selected.cards.length ? 0 : 1;
						},
						ai2(target) {
							const player = _status.event.player;
							const card = ui.selected.cards[0];
							const val = target.getUseValue(card);
							if (val > 0) return val * get.attitude(player, target) * 2;
							return get.value(card, target) * get.attitude(player, target);
						},
					})
					.forResult();

				if (result.bool) {
					const res = result.cards;
					const targetId = result.targets[0].playerid;
					player.addGaintag(res, "reyiji_tag");
					event.num -= res.length;
					if (!event.given_map[targetId]) event.given_map[targetId] = [];
					event.given_map[targetId].addArray(res);
					// continue loop if still cards to give
					continue;
				}

				// player cancelled at the very first choice -> cleanup and exit
				if (event.num === 2) {
					if (_status.connectMode) {
						game.broadcastAll(() => {
							delete _status.noclearcountdown;
							game.stopCountChoose();
						});
					}
					return;
				}
				// otherwise break and proceed to distribution
				break;
			}

			// step 3 cleanup for connect mode
			if (_status.connectMode) {
				game.broadcastAll(() => {
					delete _status.noclearcountdown;
					game.stopCountChoose();
				});
			}

			// prepare gain map & cards list
			const map = [];
			const cards = [];
			for (const id of Object.keys(event.given_map)) {
				const source = (_status.connectMode ? lib.playerOL : game.playerMap)[id];
				player.line(source, "green");
				if (player !== source && (get.mode() !== "identity" || player.identity !== "nei")) {
					player.addExpose(0.18);
				}
				map.push([source, event.given_map[id]]);
				cards.addArray(event.given_map[id]);
			}

			// perform the async give
			await game
				.loseAsync({
					gain_list: map,
					player,
					cards,
					giver: player,
					animate: "giveAuto",
				})
				.setContent("gaincardMultiple");
		},
		ai: {
			maixie: true,
			maixie_hp: true,
			effect: {
				target(card, player, target) {
					if (get.tag(card, "damage")) {
						if (player.hasSkillTag("jueqing", false, target)) {
							return [1, -2];
						}
						if (!target.hasFriend()) {
							return;
						}
						let num = 1;
						if (get.attitude(player, target) > 0) {
							if (player.needsToDiscard()) {
								num = 0.7;
							} else {
								num = 0.5;
							}
						}
						if (target.hp >= 4) {
							return [1, num * 2];
						}
						if (target.hp == 3) {
							return [1, num * 1.5];
						}
						if (target.hp == 2) {
							return [1, num * 0.5];
						}
					}
				},
			},
			threaten: 0.6,
		},
	},
	reyiji: {
		audio: 2,
		audioname: ["yj_sb_guojia", "yj_sb_guojia_shadow"],
		trigger: { player: "damageEnd" },
		frequent: true,
		filter(event) {
			return event.num > 0;
		},
		async content(event, trigger, player) {
			// initialize counters (mimic step 0)
			event.num = 1;
			event.count = 1;

			let result;
			// repeat for trigger.num times (event.count starts at 1)
			while (event.count <= trigger.num) {
				// step 1: draw/gain two cards
				await player.gain(get.cards(2));
				player.$draw(2);

				// step 2/3: allow up to two give-aways per iteration
				while (true) {
					result = await player
						.chooseCardTarget({
							filterCard: true,
							selectCard: [1, 2],
							filterTarget(card, player, target) {
								return player != target && target != event.temp;
							},
							ai1(card) {
								if (ui.selected.cards.length > 0) return -1;
								if (card.name == "du") return 20;
								return _status.event.player.countCards("h") - _status.event.player.hp;
							},
							ai2(target) {
								var att = get.attitude(_status.event.player, target);
								if (ui.selected.cards.length && ui.selected.cards[0].name == "du") {
									if (target.hasSkillTag("nodu")) return 0;
									return 1 - att;
								}
								return att - 4;
							},
							prompt: "请选择要送人的卡牌",
						})
						.forResult();

					if (result?.bool) {
						// move chosen cards to storage
						await player.lose(result.cards, ui.special, "toStorage");
						const tar = result.targets[0];
						if (tar.hasSkill("reyiji2")) {
							tar.storage.reyiji2 = tar.storage.reyiji2.concat(result.cards);
						} else {
							tar.addSkill("reyiji2");
							tar.storage.reyiji2 = result.cards;
						}
						player.$give(result.cards.length, tar, false);
						player.line(result.targets, "green");
						game.addVideo("storage", tar, ["reyiji2", get.cardsInfo(tar.storage.reyiji2), "cards"]);

						// if this is the first give in this iteration, allow a second give (to a different target)
						if (event.num === 1) {
							event.temp = tar;
							event.num++;
							continue; // go back to chooseCardTarget (step 2)
						}

						// finished gives for this iteration -> prepare next iteration (if any)
						delete event.temp;
						event.num = 1;
						event.count++;
						break;
					} else {
						// player declined to give; if more iterations remain, continue loop; otherwise finish
						if (event.count < trigger.num) {
							delete event.temp;
							event.num = 1;
							event.count++;
							break;
						}
						return;
					}
				}

				// loop continues while(event.count <= trigger.num)
			}
		},
		ai: {
			maixie: true,
			maixie_hp: true,
			effect: {
				target(card, player, target) {
					if (get.tag(card, "damage")) {
						if (player.hasSkillTag("jueqing", false, target)) {
							return [1, -2];
						}
						if (!target.hasFriend()) {
							return;
						}
						var num = 1;
						if (get.attitude(player, target) > 0) {
							if (player.needsToDiscard()) {
								num = 0.7;
							} else {
								num = 0.5;
							}
						}
						if (player.hp >= 4) {
							return [1, num * 2];
						}
						if (target.hp == 3) {
							return [1, num * 1.5];
						}
						if (target.hp == 2) {
							return [1, num * 0.5];
						}
					}
				},
			},
			threaten: 0.6,
		},
	},
	reyiji2: {
		trigger: { player: "phaseDrawBegin" },
		forced: true,
		mark: true,
		popup: "遗计拿牌",
		audio: false,
		sourceSkill: "reyiji",
		async content(event, trigger, player) {
			await player.$draw(player.storage.reyiji2.length);
			await player.gain(player.storage.reyiji2, "fromStorage");
			delete player.storage.reyiji2;
			player.removeSkill("reyiji2");
			await game.delay();
		},
		intro: {
			content: "cardCount",
		},
	},
};

export const translate = {
	re_guojia: "界郭嘉",
	re_guojia_prefix: "界",
	reyiji_tag: "已分配",
	new_reyiji: "遗计",
	new_reyiji_info: "当你受到1点伤害后，你可以摸两张牌，然后可以将至多两张手牌交给其他角色。",
	reyiji: "遗计",
	reyiji2: "遗计",
	reyiji_info: "每当你受到1点伤害后，你可以摸两张牌。然后你可以在至多两名角色的武将牌旁边分别扣置至多两张手牌，这些角色的下个摸牌阶段开始时，该角色获得其武将牌旁的这些牌。",
	"#reyiji1": "锦囊妙策，终定社稷。",
	"#reyiji2": "依此计行，辽东可定。",
	"#re_guojia:die": "咳，咳咳咳……",
	"#reyiji_yj_sb_guojia_shadow1": "今生不借此身度，更向何生度此身？",
	"#reyiji_yj_sb_guojia_shadow2": "胸怀丹心一颗，欲照山河万朵。",
	"#tiandu_re_guojia1": "天意如此。",
	"#tiandu_re_guojia2": "那，就这样吧。",
};

export const characterTitle = {
	re_guojia: "英才天妒",
};

export const rank = "bp";

export const rarity = "rare";
