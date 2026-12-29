import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	sb_huangyueying: {
		sex: "female",
		group: "shu",
		hp: 3,
		skills: ["sbjizhi", "sbqicai"],
	},
};

export const skill = {
	//黄月英
	sbqicai: {
		mod: {
			targetInRange(card, player, target) {
				if (get.type2(card) === "trick") {
					return true;
				}
			},
		},
		locked: false,
		getLimit: 3,
		audio: 2,
		enable: "phaseUse",
		onChooseToUse(event) {
			if (!event.sbqicai && !game.online) {
				const player = get.player();
				const cards = Array.from(ui.discardPile.childNodes).filter(card => lib.skill.sbqicai.filterCardx(card, player));
				event.set("sbqicai", cards);
			}
		},
		filter(event, player) {
			return player.hasCards("h", card => lib.skill.sbqicai.filterCardx(card, player)) || (event.sbqicai && event.sbqicai.length);
		},
		filterCardx(card, player) {
			if (player.getStorage("sbqicai").includes(card.name)) {
				return false;
			}
			return get.type(card) === "equip" && game.hasPlayer(target => target !== player && target.hasEmptySlot(get.subtype(card)));
		},
		usable: 1,
		chooseButton: {
			dialog(event, player) {
				const list1 = player.getCards("h", card => lib.skill.sbqicai.filterCardx(card, player));
				const list2 = event.sbqicai;
				const dialog = ui.create.dialog('###奇才###<div class="text center">请选择一张装备牌置入一名其他角色的装备区</div>');
				if (list1.length) {
					dialog.add('<div class="text center">手牌区</div>');
					dialog.add(list1);
				}
				if (list2.length) {
					dialog.add('<div class="text center">弃牌堆</div>');
					dialog.add(list2);
					if (list1.length) {
						dialog.classList.add("fullheight");
					}
				}
				return dialog;
			},
			check(button) {
				const player = _status.event.player;
				let num = get.value(button.link);
				if (!game.hasPlayer(target => target !== player && target.hasEmptySlot(get.subtype(button.link)) && get.attitude(player, target) > 0)) {
					num = 1 / (get.value(button.link) || 0.5);
				}
				if (get.owner(button.link)) {
					return num;
				}
				return num * 5;
			},
			backup(links, player) {
				return {
					audio: "sbqicai",
					card: links[0],
					filterCard(card, player) {
						const cardx = lib.skill.sbqicai_backup.card;
						if (get.owner(cardx)) {
							return card === cardx;
						}
						return false;
					},
					selectCard: -1,
					filterTarget(card, player, target) {
						return target !== player && target.canEquip(lib.skill.sbqicai_backup.card);
					},
					check: () => 1,
					discard: false,
					lose: false,
					prepare(cards, player, targets) {
						if (cards && cards.length) {
							player.$give(cards, targets[0], false);
						}
					},
					async content(event, trigger, player) {
						const { target } = event;
						let { cards } = event;
						let delayEvent;
						if (!cards || !cards.length) {
							cards = [lib.skill.sbqicai_backup.card];
							target.$gain2(cards);
							delayEvent = game.delayx();
						}
						const equipEvent = target.equip(cards[0]);
						player.addSkill("sbqicai_gain");
						lib.skill.sbqicai.updateCounter(player, target, 0);
						if (delayEvent) {
							await delayEvent;
						}
						await equipEvent;
					},
					ai: {
						result: {
							target(player, target) {
								const att = get.attitude(player, target);
								if (att > 0) {
									return 1;
								}
								if (att < 0) {
									return -3;
								}
								return 0;
							},
						},
					},
				};
			},
			prompt(links, player) {
				return `请选择置入${get.translation(links)}的角色`;
			},
		},
		updateCounter(player, target, num) {
			const skill = `sbqicai_${player.playerid}`;
			game.broadcastAll(lib.skill.sbqicai.initSkill, skill);
			if (!target.hasSkill(skill)) {
				target.addSkill(skill);
			}
			if (num === 0) {
				target.clearMark(skill, false);
			} else if (num > 0) {
				target.addMark(skill, num, false);
			}
			if (target.countMark(skill) >= lib.skill.sbqicai.getLimit) {
				target.removeSkill(skill);
			}
			if (!_status.postReconnect.sbqicai) {
				_status.postReconnect.sbqicai = [lib.skill.sbqicai.initSkill, []];
			}
			_status.postReconnect.sbqicai[1].add(skill);
		},
		initSkill: skill => {
			if (!lib.skill[skill]) {
				lib.skill[skill] = {
					onremove: true,
					mark: true,
					marktext: "奇",
					intro: {
						markcount(storage) {
							return (storage || 0).toString();
						},
						content(storage) {
							return `已被掠夺${get.cnNumber(storage || 0)}张普通锦囊牌`;
						},
					},
				};
				lib.translate[skill] = "奇才";
				lib.translate[`${skill}_bg`] = "奇";
			}
		},
		ai: {
			order: 7,
			result: {
				player(player) {
					if (!game.hasPlayer(target => target !== player && target.hasEmptySlot(2) && get.attitude(player, target) !== 0)) {
						return 0;
					}
					return 1;
				},
			},
		},
		marktext: "才",
		intro: { content: "已使用$发动过此技能" },
		subSkill: {
			gain: {
				audio: "sbqicai",
				trigger: { global: ["gainAfter", "loseAsyncAfter"] },
				filter(event, player) {
					return game.hasPlayer(current => {
						const skill = `sbqicai_${player.playerid}`;
						if (!event.getg(current).length || !current.hasSkill(skill)) {
							return false;
						}
						if (current.countMark(skill) >= lib.skill.sbqicai.getLimit) {
							return false;
						}
						return event.getg(current).some(card => get.type(card) === "trick" && lib.filter.canBeGained(card, current, player));
					});
				},
				forced: true,
				direct: true,
				charlotte: true,
				async content(event, trigger, player) {
					const skill = `sbqicai_${player.playerid}`;
					const checkedTargets = [];
					while (true) {
						const target = game.findPlayer(current => {
							if (!trigger.getg(current).length || !current.hasSkill(skill)) {
								return false;
							}
							if (checkedTargets.includes(current) || current.countMark(skill) >= lib.skill.sbqicai.getLimit) {
								return false;
							}
							return trigger.getg(current).some(card => get.type(card) === "trick" && lib.filter.canBeGained(card, current, player));
						});
						if (!target) {
							break;
						}
						checkedTargets.push(target);
						player.logSkill("sbqicai_gain", target);
						let cards = trigger.getg(target).filter(card => get.type(card) === "trick" && lib.filter.canBeGained(card, target, player));
						const num = lib.skill.sbqicai.getLimit - target.countMark(skill);
						cards = cards.randomGets(num);
						const delayEvent = game.delaye(0.5);
						const giveEvent = target.give(cards, player);
						lib.skill.sbqicai.updateCounter(player, target, cards.length);
						await delayEvent;
						await giveEvent;
					}
				},
			},
		},
	},
	sbjizhi: {
		audio: 2,
		trigger: { player: "useCard" },
		filter(event, player) {
			return get.type(event.card) === "trick";
		},
		forced: true,
		async content(event, trigger, player) {
			const next = player.draw("nodelay");
			next.gaintag.add("sbjizhi");
			await next;
			player.addTempSkill("sbjizhi_mark");
		},
		subSkill: {
			mark: {
				charlotte: true,
				onremove(player) {
					player.removeGaintag("sbjizhi");
				},
				mod: {
					ignoredHandcard(card, player) {
						if (card.hasGaintag("sbjizhi")) {
							return true;
						}
					},
					cardDiscardable(card, player, name) {
						if (name === "phaseDiscard" && card.hasGaintag("sbjizhi")) {
							return false;
						}
					},
				},
			},
		},
	},
};

export const translate = {
	sb_huangyueying: "谋黄月英",
	sb_huangyueying_prefix: "谋",
	sbqicai: "奇才",
	sbqicai_backup: "奇才",
	sbqicai_info: "①出牌阶段限一次。你可以将手牌中或弃牌堆中的一张装备牌置于一名其他角色的对应装备栏，然后其获得如下效果：当其得到普通锦囊牌后，其将此牌交给你（限三张）。②你使用锦囊牌无距离限制。",
	sbjizhi: "集智",
	sbjizhi_info: "锁定技，当你使用一张普通锦囊牌时，你摸一张牌，且此牌本回合不计入你的手牌上限。",
	"#sbjizhi1": "解之有万法，吾独得千计。",
	"#sbjizhi2": "慧思万千，以成我之所想。",
	"#sbqicai1": "依我此计，便可破之。",
	"#sbqicai2": "以此无用之物，换得锦囊妙计。",
	"#sb_huangyueying:die": "何日北平中原，夫君再返隆中……",
};

export const characterTitle = {
	sb_huangyueying: "足智多谋",
};

export const rank = "b";

export const rarity = "rare";
