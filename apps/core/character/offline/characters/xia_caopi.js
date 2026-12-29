import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	xia_caopi: {
		sex: "male",
		group: "wei",
		hp: 3,
		skills: ["peqinyi", "pejixin", "pejiwei"],
	},
};

export const skill = {
	//线下官盗E系列10-侠曹丕
	//史阿你看看你教了个什么东西
	peqinyi: {
		trigger: {
			source: "damageSource",
			player: "damageEnd",
		},
		filter(event, player, name) {
			const evt = name === "damageSource" ? "sourceDamage" : "damage";
			return player.getHistory(evt).indexOf(event) === 0 && get.info("peqinyi").getList(player).length > 0;
		},
		getList(player) {
			const list = get.inpileVCardList(info => {
				if (!["basic", "trick"].includes(info[0]) || player.getStorage("peqinyi").includes(info[2])) {
					return false;
				}
				const card = new lib.element.VCard({ name: info[2], nature: info[3], isCard: true });
				return player.hasUseTarget(card) || (get.info(card).notarget && lib.filter.cardEnabled(card, player));
			});
			return list;
		},
		async cost(event, trigger, player) {
			const list = get.info(event.skill).getList(player);
			if (!list.length) {
				event.result = { bool: false };
				return;
			}
			const { links } = await player
				.chooseButton(["勤艺：是否视为使用一张未以此法使用过的基本牌或普通锦囊牌？", [list, "vcard"]])
				.set("ai", button => {
					const { link } = button;
					return get.player().getUseValue(new lib.element.VCard({ name: link[2], nature: link[3] })) + 1;
				})
				.forResult();
			event.result = {
				bool: links?.length ? true : false,
				cost_data: links,
			};
		},
		async content(event, trigger, player) {
			const [[taofen, lulu, name, nature]] = event.cost_data;
			const card = new lib.element.VCard({ name: name, nature: nature, isCard: true });
			if (player.hasUseTarget(card) || (get.info(card).notarget && lib.filter.cardEnabled(card, player))) {
				player.markAuto("peqinyi", name);
				await player.chooseUseTarget(`${get.translation(event.name)}：请选择${get.translation(card)}的目标`, card, true, false);
			}
		},
		marktext: "艺",
		intro: { content: "已以此法使用过$" },
	},
	//武鹿可以直接撕了
	pejixin: {
		trigger: { player: "useCardAfter" },
		filter(event, player) {
			const name = event.card.name;
			return name && player.getAllHistory("useCard", evt => evt.card.name === event.card.name).indexOf(event) === 0;
		},
		//妈妈再也不用担心我一不小心就摸空牌堆辣！
		frequent(event, player) {
			const num = ui.cardPile.childElementCount + ui.discardPile.childElementCount;
			const num2 = player.getRoundHistory("useSkill", evt => evt.skill === "pejixin").length + 1;
			return num > num2;
		},
		async content(event, trigger, player) {
			const skill = "pejixin_count";
			player.addTempSkill(skill, "roundStart");
			player.addMark(skill, 1, false);
			const num = player.countMark(skill);
			const result = player.draw(num);
			result.gaintag.add("pejixin_effect");
			const cards = await result.forResult().cards;
			await player.showCards(`${get.translation(player)}发动了【技新】`, cards);
			player.addSkill("pejixin_effect");
		},
		init(player, skill) {
			player.addSkill("pejixin_mark");
			const num1 = player
				.getAllHistory("useCard")
				.map(evt => evt.card.name)
				.unique();
			const num2 = player.getRoundHistory("useSkill", evt => evt.skill === skill).length;
			if (num1 > 0) {
				player.setStorage(`${skill}_mark`, num1, true);
			}
			if (num2 > 0) {
				player.setStorage(`${skill}_count`, num2, true);
			}
		},
		onremove(player, skill) {
			delete player.storage[skill];
			player.removeSkill(`${skill}_mark`);
			player.removeSkill(`${skill}_count`);
		},
		subSkill: {
			mark: {
				charlotte: true,
				onremove: true,
				trigger: { player: "useCard1" },
				forced: true,
				silent: true,
				async content(event, trigger, player) {
					player.markAuto(event.name, [trigger.card.name]);
				},
				marktext: "新",
				intro: { content: "本局游戏已使用牌名：$" },
			},
			count: {
				charlotte: true,
				onremove: true,
				mark: true,
				marktext: "技",
				intro: { content: "本轮已发动过$次〖技新〗" },
			},
			effect: {
				charlotte: true,
				onremove(player, skill) {
					player.removeGaintag(skill);
				},
				trigger: { player: "useCard0" },
				filter(event, player) {
					if (event.addCount === false) {
						return false;
					}
					return player.hasHistory("lose", evt => {
						if (evt.getParent() !== event) {
							return false;
						}
						return Object.values(evt.gaintag_map).flat().includes("pejixin_effect");
					});
				},
				forced: true,
				popup: false,
				firstDo: true,
				async content(event, trigger, player) {
					trigger.addCount = false;
					const stat = player.getStat().card;
					const name = trigger.card.name;
					if (typeof stat[name] === "number") {
						stat[name]--;
					}
				},
				mod: {
					targetInRange(card, player, target) {
						if (get.number(card) === "unsure" || card.cards?.every(card => card.hasGaintag("pejixin_effect"))) {
							return true;
						}
					},
					cardUsable(card, player, num) {
						if (get.number(card) === "unsure" || card.cards?.every(card => card.hasGaintag("pejixin_effect"))) {
							return Infinity;
						}
					},
					ignoredHandcard(card, player) {
						if (card.hasGaintag("pejixin_effect")) {
							return true;
						}
					},
					cardDiscardable(card, player, name) {
						if (name === "phaseDiscard" && card.hasGaintag("pejixin_effect")) {
							return false;
						}
					},
				},
			},
		},
	},
	pejiwei: {
		init() {
			if (!_status.pejiweiList) {
				_status.pejiweiList = [];
				if (!_status.characterlist) {
					game.initCharacterList();
				}
				for (const name of _status.characterlist) {
					const character = get.character(name);
					const { group, doubleGroup } = character;
					let { skills } = character;
					if (group === "wei" || doubleGroup.includes("wei")) {
						skills = skills.filter(skill => {
							const info = get.info(skill);
							return info?.zhuSkill && !info.ai?.combo;
						});
						if (skills.length) {
							skills.forEach(skill => _status.pejiweiList.add(skill));
						}
					}
				}
			}
		},
		trigger: {
			global: "phaseEnd",
		},
		isFirst(target) {
			if (game.hasPlayer2(current => current.getSeatNum() > 0, true)) {
				return target.getSeatNum() === 1;
			}
			return target === _status.roundStart;
		},
		forced: true,
		juexingji: true,
		skillAnimation: true,
		animationColor: "thunder",
		filter(event, player) {
			const taofen = game.findPlayer2(current => get.info("pejiwei").isFirst(current), true);
			return taofen && player.countMark("pejixin_count") >= taofen.getHp();
		},
		async content(event, trigger, player) {
			player.awakenSkill(event.name);
			await player.gainMaxHp();
			await player.recoverTo(player.maxHp);
			if (!_status.pejiweiList) {
				get.info(event.name).init();
			}
			await game.delayx();
			const list = _status.pejiweiList.slice().filter(skill => !player.hasSkill(skill, null, false, false));
			if (!list.length) {
				return;
			}
			const num = Math.min(5, list.length);
			const { links } = await player
				.chooseButton([`继魏：是否选择并获得${num}个魏势力主公技？`, [list, "skill"]], num)
				.set("ai", button => get.skillRank(button.link[0], "inout"))
				.forResult();
			if (links) {
				await game.delayx();
				player.chat(`${get.cnNumber(num, true)}灵威力，变身！`);
				player.addSkills(links);
			}
		},
		ai: { combo: "pejixin" },
	},
};

export const translate = {
	xia_caopi: "侠曹丕",
	xia_caopi_prefix: "侠",
	peqinyi: "勤艺",
	peqinyi_info: "当你每回合首次造成或受到伤害后，你可以视为使用一张未以此法使用过的基本牌或普通锦囊牌。",
	pejixin: "技新",
	pejixin_info: `当你于本局游戏首次使用一种牌名的牌后，你可以摸X张牌并展示之，令这些牌无距离和任何次数且不计入手牌上限（X为本轮此技能发动的次数）。`,
	pejiwei: "继魏",
	pejiwei_info: `觉醒技，每回合结束时，若本轮${get.poptip("pejixin")}发动次数不小于一号位的体力值，则你增加1点体力上限并回复所有体力，然后你可以从武将牌堆中选择获得五个魏势力主公技。`,
};

export const characterTitle = {
	xia_caopi: "弃旧学新",
};

export const rank = "s";

export const rarity = "legend";
