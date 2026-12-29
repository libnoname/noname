import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	pot_zhangren: {
		sex: "male",
		group: "qun",
		hp: 4,
		skills: ["potfuan", "potyinxian"],
	},
};

export const skill = {
	//势张任
	potfuan: {
		audio: 2,
		onremove(player, skill) {
			delete player.storage[skill];
			player.removeTip(skill);
		},
		trigger: {
			player: "phaseJieshuBegin",
		},
		check: (event, player) => player.hasSkill("potyinxian"),
		filter(event, player) {
			return player.getAttackRange() > 0;
		},
		prompt2: `结束阶段，你可以将你基础的攻击范围调整至0，并失去因${get.poptip("potyinxian")}增加的攻击范围，若如此做，你摸因此减少的攻击范围张牌（至多摸5张），然后选择一个手牌中的花色并记录（每轮每个花色限一次）。`,
		async content(event, trigger, player) {
			const prevRange = player.getAttackRange();
			player.addSkill(event.name + "_range");
			player.clearMark("potyinxian_range", false);
			const currRange = player.getAttackRange();
			const num = Math.min(prevRange - currRange, 5);
			if (num > 0) {
				await player.draw(num);
			}
			const used = player.getStorage(event.name + "_used");
			const storage = player.getStorage(event.name);
			const suits = player
				.getCards("h")
				.map(card => get.suit(card))
				.unique()
				.filter(i => !storage.includes(i) && !used.includes(i));
			if (suits.length) {
				const result = await player
					.chooseControl({
						prompt: "伏暗：请选择要记录的花色",
						controls: suits,
						choice: get.rand(0, suits.length - 1),
					})
					.forResult();
				if (result.control) {
					const suit = result.control;
					player.addTempSkill(event.name + "_used", "roundStart");
					player.markAuto(event.name + "_used", suit);
					player.markAuto(event.name, suit);
					player.addTip(
						event.name,
						`${get.translation(event.name)} ${player
							.getStorage(event.name)
							.map(i => get.translation(i))
							.join("")}`
					);
				}
			}
		},
		intro: {
			content: "已记录花色：$",
		},
		group: "potfuan_sha",
		subSkill: {
			sha: {
				trigger: {
					global: "phaseEnd",
				},
				filter(event, player) {
					if (_status.currentPhase == player) {
						return false;
					}
					const storage = player.getStorage("potfuan");
					return get.discarded().some(i => storage.includes(get.suit(i))) && player.hasUseTarget(get.autoViewAs({ name: "sha", isCard: true }), false, false);
				},
				async cost(event, trigger, player) {
					const storage = player.getStorage("potfuan");
					const suits = get
						.discarded()
						.map(card => get.suit(card))
						.unique()
						.filter(i => storage.includes(i));
					event.result = await player
						.chooseTarget({
							prompt: get.prompt(event.skill),
							prompt2: `移除${get.translation(suits)}，然后对一名角色视为使用一张无距离限制的【杀】。若如此做，当此牌造成伤害结算完毕后，你可以选择一项：1.再发动一次〖伏暗②〗，以此法发动后不能再次选择；2.令其技能失效直至其下个回合结束。`,
							filterTarget(card, player, target) {
								return player.canUse(card, target, false, false);
							},
							ai(target) {
								return get.effect(target, get.card(), get.player(), get.player());
							},
						})
						.set("_get_card", get.autoViewAs({ name: "sha", isCard: true }))
						.forResult();
				},
				async content(event, trigger, player) {
					const {
						targets: [target],
					} = event;
					const name = "potfuan";
					const storage = player.getStorage(name);
					const suits = get
						.discarded()
						.map(card => get.suit(card))
						.unique()
						.filter(i => storage.includes(i));
					player.unmarkAuto(name, suits);
					if (!storage.length) {
						player.removeTip(name);
					} else {
						player.addTip(
							name,
							`${get.translation(name)} ${player
								.getStorage(name)
								.map(i => get.translation(i))
								.join("")}`
						);
					}
					const card = get.autoViewAs({ name: "sha", isCard: true });
					const next = player.useCard({
						card,
						targets: [target],
						addCount: false,
					});
					await next;
					if (game.hasPlayer2(target => target.hasHistory("damage", evt => evt.card == next.card), true)) {
						let result;
						if (player.storage.potfuan_only) {
							result = { index: 1 };
						} else {
							result = await player
								.chooseControl({
									choiceList: [`再发动一次〖伏暗②〗，以此法发动后不能再次选择`, `令${get.translation(target)}技能失效直至其下个回合结束`],
									choice: 0,
								})
								.forResult();
						}
						if (typeof result.index == "number") {
							if (result.index == 0) {
								player.setStorage("potfuan_only", true);
								player.logSkill(event.name, target);
								await player.useCard({
									card,
									targets: [target],
									addCount: false,
								});
							} else {
								target.addTempSkill("baiban", { player: "phaseAfter" });
							}
						}
					}
				},
			},
			used: {
				charlotte: true,
				onremove: true,
			},
			range: {
				charlotte: true,
				mod: {
					attackRangeBase(player, num) {
						return 0;
					},
				},
			},
		},
	},
	potyinxian: {
		audio: 2,
		trigger: {
			player: ["useCard", "useCardAfter"],
		},
		filter(event, player, name) {
			if (name == "useCard") {
				return (
					event.card.name == "sha" &&
					event.targets?.some(target => {
						const distance = get.distance(player, target);
						return player.inRange(target) && !game.hasPlayer(current => current != target && player.inRange(current) && get.distance(player, current) > distance);
					})
				);
			}
			return _status.currentPhase != player;
		},
		forced: true,
		async content(event, trigger, player) {
			if (event.triggername == "useCard") {
				trigger.baseDamage++;
				game.log(trigger.card, "的基础伤害+1");
			} else {
				player.addSkill(event.name + "_range");
				player.addMark(event.name + "_range", 1, false);
			}
		},
		subSkill: {
			range: {
				charlotte: true,
				onremove: true,
				markimage: "image/card/attackRange.png",
				intro: {
					content: "攻击范围+#",
				},
				mod: {
					attackRange(player, num) {
						return num + player.countMark("potyinxian_range");
					},
				},
			},
		},
	},
};

export const translate = {
	pot_zhangren: "势张任",
	pot_zhangren_prefix: "势",
	potfuan: "伏暗",
	potfuan_info: `①结束阶段，你可以将你基础的攻击范围调整至0，并失去因${get.poptip("potyinxian")}增加的攻击范围，若如此做，你摸因此减少的攻击范围张牌（至多摸5张），然后选择一个手牌中的花色并记录（每轮每个花色限一次）。②其他角色的回合结束时，若本回合有你记录花色的牌进入了弃牌堆，你可以移除对应花色，然后对一名角色视为使用一张无距离限制的【杀】。若如此做，当此牌造成伤害结算完毕后，你可以选择一项：1.再发动一次〖伏暗②〗，以此法发动后不能再次选择；2.令其技能失效直至其下个回合结束。`,
	potyinxian: "引弦",
	potyinxian_info: "锁定技，①你对你攻击范围内与其距离最远的角色使用的【杀】造成的伤害+1。②当你于回合外使用一张牌后，你的攻击范围+1。",
};

export const rank = "bp";

export const rarity = "rare";
