import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	ca_shen_wangyun: {
		sex: "male",
		group: "shen",
		hp: 4,
		skills: ["caanchao", "cayurong", "cadingxi"],
		clans: ["太原王氏"],
	},
};

export const skill = {
	//汉末神王允
	caanchao: {
		trigger: {
			global: "phaseAfter",
		},
		frequent: true,
		filter(event, player) {
			return game.hasPlayer2(current => current.hasHistory("useCard", evt => get.is.convertedCard(evt.card) || get.is.virtualCard(evt.card)), true);
		},
		async content(event, trigger, player) {
			await player.draw();
			player.addCharge();
		},
	},
	cayurong: {
		trigger: { target: "useCardToTarget" },
		filter(event, player) {
			if (!get.is.damageCard(event.card)) {
				return false;
			}
			if (player.getStorage("cayurong_targeted").includes(event.card.name)) {
				return false;
			}
			return true;
		},
		forced: true,
		async content(event, trigger, player) {
			trigger.getParent().excluded.add(player);
			player.addTempSkill("cayurong_targeted", "roundStart");
			player.markAuto("cayurong_targeted", [trigger.card.name]);
		},
		subSkill: {
			targeted: {
				onremove: true,
				charlotte: true,
			},
		},
	},
	cadingxi: {
		beginMarkCount: 4,
		chargeSkill: Infinity,
		locked: false,
		enable: "chooseToUse",
		init(player, skill) {
			const num = lib.skill[skill].beginMarkCount;
			player.addCharge(num, false);
		},
		getCanUse(event, player) {
			return lib.inpile.filter(i => event.filterCard(get.autoViewAs({ name: i }, "unsure"), player, event));
		},
		hiddenCard(player, name) {
			if (lib.inpile.includes(name)) {
				return player.countCharge();
			}
		},
		filter(event, player) {
			if (event.responded || !player.countCharge() || event.cadingxi_result) {
				return false;
			}
			return lib.skill["cadingxi"].getCanUse(event, player).length;
		},
		chooseButton: {
			dialog(event, player) {
				const list = lib.skill["cadingxi"]
					.getCanUse(event, player)
					.map(name => get.type2(name))
					.unique();
				const dialog = ui.create.dialog("定西", [list.map(type => ["", "", `caoying_${type}`]), "vcard"]);
				dialog.direct = true;
				return dialog;
			},
			check(event, player) {
				return Math.random();
			},
			backup(links, player) {
				const type = links[0][2].slice(8);
				return {
					type: type,
					filterCard: () => false,
					selectCard: -1,
					popname: true,
					async content(event, trigger, player) {
						const type = lib.skill[event.name].type;
						const evt = event.getParent(2);
						const filterCard = evt.name === "_wuxie" ? (card, player, event) => card.name === "wuxie" : evt.filterCard;
						player.removeCharge();
						const cards = get.cards(1, true);
						const card = cards[0];
						await player.showCards(cards, `${get.translation(player)}发动了【定西】`);
						let key;
						switch (evt.name) {
							case "_wuxie":
								key = "wuxieresult2";
								break;
							default:
								key = "result";
						}
						if (get.type2(card) === type) {
							event.getParent().set("cadingxi_result", true);
							const history = player.getAllHistory("useSkill", evt => evt.skill === event.name);
							const list = history.slice(-Math.min(3, history.length)).map(evt => evt.event.cadingxi_result);
							if (list.slice(-2).length >= 2 && !list.slice(-2).some(i => !i)) {
								await player.recoverTo(player.maxHp);
							}
							if (list.length >= 3 && !list.some(i => !i)) {
								const damage = async target => {
									await target.damage();
								};
								const targets = game.filterPlayer(target => target !== player);
								player.line(targets);
								await game.doAsyncInOrder(targets, damage);
							}
							if (filterCard(get.autoViewAs(card), player, evt)) {
								if (evt.name === "chooseToUse") {
									game.broadcastAll(
										(result, name) => {
											lib.skill.cadingxi_backup2.viewAs = { name: name, cards: [result], isCard: true };
										},
										card,
										card.name
									);
									evt.set("_backupevent", "cadingxi_backup2");
									evt.set("openskilldialog", `请选择${get.translation(card)}的目标`);
									evt.backup("cadingxi_backup2");
								} else {
									delete evt[key].used;
									evt[key].card = get.autoViewAs(card);
									evt[key].cards = [card];
									delete evt[key].skill;
									evt.redo();
									return;
								}
							}
						} else {
							event.getParent().set("cadingxi_result", false);
							await player.draw("bottom");
						}
						evt.goto(0);
					},
				};
			},
		},
		mod: {
			aiOrder(player, card, num) {
				if (typeof card === "object" && player.isPhaseUsing()) {
					const evt = lib.skill.dcjianying.getLastUsed(player);
					if (evt && evt.card && get.type2(evt.card) && get.type2(evt.card) === get.type2(card)) {
						return num + 10;
					}
				}
			},
		},
		subSkill: {
			backup2: {
				async precontent(event, trigger, player) {
					const name = event.result?.card?.name;
					const cards = event.result.card?.cards.slice(0);
					event.result.cards = cards;

					const rcard = cards[0];
					let card;
					if (rcard.name === name) {
						card = get.autoViewAs(rcard);
					} else {
						card = get.autoViewAs({ name, isCard: true });
					}

					event.result.card = card;
				},
				filterCard: () => false,
				selectCard: -1,
				log: false,
			},
			backup: {},
			init: {
				trigger: {
					player: "enterGame",
					global: "phaseBefore",
				},
				filter(event, player) {
					if (!player.countCharge(true)) {
						return false;
					}
					return event.name !== "phase" || game.phaseNumber === 0;
				},
				forced: true,
				locked: false,
				async content(event, trigger, player) {
					player.addCharge(4);
				},
			},
		},
	},
};

export const translate = {
	ca_shen_wangyun: "长安神王允",
	ca_shen_wangyun_prefix: "长安神",
	caanchao: "安朝",
	caanchao_info: "一名角色的回合结束时，若本回合有角色使用过虚拟牌或转化牌，你可摸一张牌并获得1点蓄力值。",
	cayurong: "御戎",
	cayurong_info: "锁定技，你于一轮内首次成为一种伤害牌的目标时，取消之。",
	cadingxi: "定西",
	cadingxi_info: "蓄力技（4/∞）。当你需要使用一种类型的牌时，你可以消耗1点蓄力值并展示牌堆顶的一张牌，若类型相同，你使用之，否则你从牌堆底摸一张牌；若你连续相同2/3次，你回复全部体力/对所有其他角色各造成1点伤害。",
};

export const characterTitle = {
	ca_shen_wangyun: "幽狱冰心",
};

export const rank = "bp";

export const rarity = "epic";
