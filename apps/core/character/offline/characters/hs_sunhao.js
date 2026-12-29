import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	hs_sunhao: {
		sex: "male",
		group: "wu",
		hp: 5,
		skills: ["hsshezuo"],
	},
};

export const skill = {
	//青史孙皓
	hsshezuo: {
		trigger: { player: "phaseZhunbeiBegin" },
		async cost(event, trigger, player) {
			const list = lib.skill[event.skill].effectList.slice();
			const controls = [1, 2, 3].map(num => `选项${get.cnNumber(num, true)}`);
			const result = await player
				.chooseControl({
					controls: [...controls, "cancel2"],
					choiceList: list,
					prompt: `###${get.prompt(event.skill)}###选择一项令本回合下次拼点结束后没赢的角色执行`,
					ai: () => get.rand(2),
				})
				.forResult();
			if (result?.control !== "cancel2") {
				event.result = {
					bool: true,
					cost_data: result.index,
				};
			}
		},
		async content(event, trigger, player) {
			const index = event.cost_data;
			player.addTempSkill(`${event.name}_effect`);
			player.markAuto(`${event.name}_effect`, index);
			game.log(player, `令本回合下次拼点结束后没赢的角色`, `#y${get.info(event.name).effectList[index]}`);
		},
		effectList: [`依次弃置两张牌，不足则失去等量体力；`, `横置并受到1点火焰伤害`, `将所有手牌当一张普通锦囊牌使用`],
		group: ["hsshezuo_compare"],
		subSkill: {
			compare: {
				prompt: "摸一张牌与一名其他角色进行拼点",
				enable: "phaseUse",
				usable: 1,
				filter(event, player) {
					return game.hasPlayer(target => player.canCompare(target, true));
				},
				filterTarget(card, player, target) {
					return player.canCompare(target, true);
				},
				async content(event, trigger, player) {
					const target = event.target;
					await player.draw();
					if (player.canCompare(target)) {
						await player.chooseToCompare(target);
					}
				},
				ai: {
					order: 9,
					result: {
						target(player, target) {
							return -1;
						},
					},
				},
			},
			effect: {
				onremove: true,
				charlotte: true,
				forced: true,
				intro: {
					content(storage, player) {
						const list = lib.skill.hsshezuo.effectList.slice();
						let str = "下次拼点结束后没赢的角色须执行：";
						if (!storage.length) {
							str += "无";
						} else {
							storage.forEach(index => (str += `<br><li>${list[index]}`));
						}
						return str;
					},
				},
				trigger: {
					global: ["chooseToCompareAfter", "compareMultipleAfter"],
				},
				filter(event, player, name, target) {
					if (event.preserve || event.result?.cancelled) {
						return false;
					}
					if (!lib.skill.hsshezuo_effect.logTarget(event, player).length) {
						return false;
					}
					if (event.name === "compareMultiple") {
						return true;
					}
					return !event.compareMultiple;
				},
				logTarget(event, player) {
					let list = [];
					if (event.targets?.length) {
						list.addArray([event.player].concat(event.targets).filter(target => target !== event.result?.winner));
					} else {
						list.addArray([event.player, event.target].filter(target => target !== event.result?.winner));
					}
					return list.sortBySeat();
				},
				async content(event, trigger, player) {
					const { targets } = event;
					const storage = player.getStorage(event.name);
					player.removeSkill(event.name);
					for (const target of targets) {
						if (storage.includes(0)) {
							let count = 2;
							while (target.countDiscardableCards(target, "he") && count > 0) {
								await target.chooseToDiscard({ position: "he", forced: true });
								count--;
							}
							if (count > 0) {
								await target.loseHp(count);
							}
						}
						if (storage.includes(1)) {
							await target.link(true);
							await target.damage({ nature: "fire" });
						}
						if (storage.includes(2)) {
							if (!target.countCards("h")) {
								continue;
							}
							const list = get.inpileVCardList(info => info[0] === "trick");
							const hs = target.getCards("h");
							if (!list.some(info => target.hasUseTarget(get.autoViewAs({ name: info[2] }, hs), true, false))) {
								continue;
							}
							const result = await target
								.chooseButton({
									createDialog: ["设座：将所有手牌当作一张普通锦囊牌使用", [list, "vcard"]],
									forced: true,
									filterButton: button => get.player().hasUseTarget(get.event().viewAs(button), true, false),
									ai: button => get.player().getUseValue(get.event().viewAs(button)),
								})
								.set("viewAs", button => get.autoViewAs({ name: button.link[2] }, get.player().getCards("h")))
								.forResult();
							if (result?.links?.length) {
								const name = result.links[0][2];
								const card = get.autoViewAs({ name: name }, hs);
								await target.chooseUseTarget({
									card,
									cards: hs,
									forced: true,
									addCount: false,
								});
							}
						}
					}
				},
			},
		},
	},
};

export const translate = {
	hs_sunhao: "青史孙皓",
	hs_sunhao_prefix: "青史",
	hsshezuo: "设座",
	hsshezuo_info: "准备阶段，你可以选择一项令本回合下次拼点结束后没赢的角色执行：1.依次弃置两张牌，不足则失去等量体力；2.横置并受到1点火焰伤害；3.将所有手牌当一张普通锦囊牌使用。出牌阶段限一次，你可以摸一张牌并拼点。",
};

export const characterTitle = {
	hs_sunhao: "归命侯",
};

export const rank = "b";

export const rarity = "rare";
