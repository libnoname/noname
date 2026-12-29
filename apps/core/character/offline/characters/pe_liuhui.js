import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	pe_liuhui: {
		sex: "male",
		group: "qun",
		hp: 4,
		skills: ["pejieshu", "pegeyuan", "pegusuan"],
		dieAudios: ["liuhui"],
	},
};

export const skill = {
	//PE刘徽
	pejieshu: {
		audio: "dcjieshu",
		locked: false,
		mod: {
			aiOrder(player, card, num) {
				if (get.itemtype(card) === "card" && card.hasGaintag("pejieshu_tag")) {
					return num + 0.1;
				}
			},
			aiValue(player, card, num) {
				if (get.itemtype(card) === "card" && card.hasGaintag("pejieshu_tag")) {
					return num * 1.1;
				}
			},
			aiUseful() {
				return lib.skill.pejieshu.mod.aiValue.apply(this, arguments);
			},
		},
		trigger: { player: "useCardToPlayered" },
		onremove(player, skill) {
			player.removeGaintag(`${skill}_tag`);
		},
		check(event, player) {
			return get.type(event.card) !== "equip";
		},
		filter(event, player) {
			const cards = player.getHistory("lose", evt => evt.getParent() === event.getParent() && evt.cards2?.length && Object.values(evt.gaintag_map).flat().includes("pejieshu_tag")).flatMap(evt => evt.cards2 || []);
			return event.cards?.filterInD("od")?.some(card => !cards.includes(card));
		},
		prompt2(event, player) {
			const cards = player
				.getHistory("lose", evt => evt.getParent() === event.getParent() && evt.cards2?.length && Object.values(evt.gaintag_map).flat().includes("pejieshu_tag"))
				.map(evt => evt.cards2)
				.reduce((a, b) => b.addArray(a), []);
			return `获得${get.translation(event.cards?.filterInD("od")?.filter(card => !cards.includes(card)))}`;
		},
		async content(event, trigger, player) {
			const cardx = player
				.getHistory("lose", evt => evt.getParent() === trigger.getParent() && evt.cards2?.length && Object.values(evt.gaintag_map).flat().includes("pejieshu_tag"))
				.map(evt => evt.cards2)
				.reduce((a, b) => b.addArray(a), []);
			const cards = trigger.cards?.filterInD("od")?.filter(card => !cardx.includes(card));
			const targets = trigger.targets;
			await player.gain({ cards, animate: "gain2", gaintag: ["pejieshu_tag"] });
			player.addTempSkill(`${event.name}_effect2`, "roundStart");
			cards.forEach(card => {
				player.markAuto(`${event.name}_effect2`, [[card, targets]]);
			});
			player.addTempSkill(`${event.name}_effect`);
			player.markAuto(`${event.name}_effect`, cards);
		},
		subSkill: {
			tag: {},
			effect: {
				charlotte: true,
				onremove: true,
				mod: {
					targetInRange(card, player) {
						if ([card].concat(card.cards || []).some(cardx => get.itemtype(cardx) === "card" && player.getStorage("pejieshu_effect").includes(cardx))) {
							return true;
						}
					},
				},
			},
			effect2: {
				charlotte: true,
				onremove: true,
				//感谢戏佬qwq
				mod: {
					playerEnabled(card, player, target) {
						if ([card].concat(card.cards || []).some(cardx => get.itemtype(cardx) === "card" && player.getStorage("pejieshu_effect2").some(([cardxx, targets]) => targets.includes(target) && cardx === cardxx))) {
							return false;
						}
					},
				},
			},
		},
	},
	pegeyuan: {
		audio: "dcgeyuan",
		forced: true,
		init(player, skill) {
			player.addSkill(`${skill}_mark`);
		},
		onremove(player, skill) {
			player.removeSkill(`${skill}_mark`);
		},
		trigger: { player: "useCardToPlayer" },
		filter(event, player) {
			return player.storage.pegeyuan_mark && player.hasHistory("lose", evt => evt.getParent() === event.getParent() && evt.cards2?.length && Object.values(evt.gaintag_map).flat().includes("pejieshu_tag"));
		},
		async content(event, trigger, player) {
			const target = trigger.target;
			if (get.distance(player, target) !== get.distance(player, player.storage.pegeyuan_mark) && player.hasDiscardableCards(player, "he")) {
				await player.chooseToDiscard({ forced: true, position: "he", selectCard: 2 });
			} else {
				await player.draw({ num: 2 });
			}
			if (!player.getStorage(event.name).some(i => (i[0] === target && i[1] === player.storage.pegeyuan_mark) || (i[1] === target && i[0] === player.storage.pegeyuan_mark))) {
				player.markAuto(event.name, [[target, player.storage.pegeyuan_mark]]);
			}
		},
		subSkill: {
			mark: {
				charlotte: true,
				silent: true,
				lastDo: true,
				trigger: { player: "useCardToPlayer" },
				intro: {
					content(storage, player) {
						let str = "当前没有“割圆”目标";
						if (player.storage.pegeyuan_mark) {
							str = `上个割圆目标为${get.translation(player.storage.pegeyuan_mark)}`;
						}
						if (player.getStorage("pegeyuan").length) {
							str += "<br>割圆组：";
							for (const i of player.getStorage("pegeyuan")) {
								str += `<li>${get.translation(i)}`;
							}
						}
						return str;
					},
				},
				onremove(player, skill) {
					player.setStorage(skill, false, true);
					player.removeTip(skill);
				},
				filter(event, player) {
					return player.hasHistory("lose", evt => evt.getParent() === event.getParent() && evt.cards2?.length && Object.values(evt.gaintag_map).flat().includes("pejieshu_tag"));
				},
				async content(event, trigger, player) {
					const target = trigger.target;
					if (!player.storage[event.name]) {
						player.setStorage(event.name, target, true);
						player.addTip(event.name, `${get.translation(event.name)}：${get.translation(target)}`);
					} else {
						player.storage[event.name] = false;
						player.removeTip(event.name);
					}
				},
			},
		},
		ai: { combo: "pejieshu" },
	},
	pegusuan: {
		audio: "dcgusuan",
		juexingji: true,
		forced: true,
		skillAnimation: true,
		animationColor: "purple",
		trigger: { player: "pegeyuanAfter" },
		filter(event, player) {
			const cards = player
				.getAllHistory("lose", evt => evt.type === "discard" && evt.getParent(3)?.name === "pegeyuan" && evt.cards2?.length)
				.map(evt => evt.cards2)
				.reduce((a, b) => b.addArray(a), []);
			return player.getStorage("pegeyuan").length >= 3 && cards.length < 4;
		},
		async content(event, trigger, player) {
			player.awakenSkill(event.name);
			await player.draw(5);
			const targets = game.filterPlayer(current => current !== player);
			if (!targets.length) {
				return;
			}
			const result =
				targets.length > 2
					? await player
							.chooseTarget({
								forced: true,
								prompt: "选择两名其他角色与你的距离互为1",
								filterTarget: lib.filter.notMe,
								selectTarget: 2,
								ai(target) {
									return -get.attitude(get.player(), target);
								},
							})
							.forResult()
					: { bool: true, targets };
			if (result?.bool && result.targets?.length) {
				const targets = result.targets;
				player.line(targets);
				player.addSkill(`${event.name}_effect`);
				player.markAuto(`${event.name}_effect`, targets);
				targets.forEach(target => {
					target.addSkill(`${event.name}_effect`);
					target.markAuto(`${event.name}_effect`, [player]);
				});
				player.addSkill(`${event.name}_effect2`);
			}
		},
		ai: { combo: ["pejieshu", "pegeyuan"] },
		subSkill: {
			effect: {
				intro: { content: "与$距离互为1" },
				mod: {
					globalFrom(from, to) {
						if (from.getStorage("pegusuan_effect").includes(to)) {
							return -Infinity;
						}
					},
				},
			},
			effect2: {
				mod: {
					cardUsableTarget(card, player, target) {
						if (get.distance(player, target) <= 1) {
							return Infinity;
						}
					},
				},
			},
		},
	},
};

export const translate = {
	pe_liuhui: "PE刘徽",
	pe_liuhui_prefix: "PE",
	pejieshu: "解术",
	pejieshu_info: "当你使用牌指定目标结算后，你可以获得之且此牌本轮不能指定相同目标，然后你本回合使用此牌无距离限制且不能被【解术】获得。",
	pegeyuan: "割圆",
	pegeyuan_info: "锁定技，若你使用“解术”牌指定的连续两个目标与你的距离：1.不同：你弃两张牌；2.相同，你摸两张牌。然后重置“割圆”的目标。",
	pegusuan: "股算",
	pegusuan_info: "觉醒技，当“割圆”指定过三组角色完全不同的目标且你因此弃置的牌少于四张时，你摸五张牌并选择两名其他角色与你的距离互相为1。若如此做，你对距离1以内的角色使用牌无次数限制。",
};

export const characterTitle = {
	pe_liuhui: "周天古率",
};

export const rank = "bp";

export const rarity = "rare";
