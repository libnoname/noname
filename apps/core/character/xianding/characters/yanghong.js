import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	yanghong: {
		sex: "male",
		group: "qun",
		hp: 3,
		skills: ["dcjianji", "dcyuanmo"],
	},
};

export const skill = {
	//杨弘
	dcjianji: {
		audio: 2,
		enable: "phaseUse",
		usable: 1,
		filter(event, player) {
			return player.getAttackRange() >= 1;
		},
		selectTarget() {
			return [1, _status.event.player.getAttackRange()];
		},
		complexSelect: true,
		complexTarget: true,
		filterTarget(card, player, target) {
			const selected = ui.selected.targets;
			if (!selected.length) {
				return true;
			}
			for (const current of selected) {
				if (current.getNext() === target || current.getPrevious() === target) {
					return true;
				}
			}
			return false;
		},
		async content(event, trigger, player) {
			const { target } = event;
			if (target.countCards("he") > 0) {
				await target.chooseToDiscard(true, "he");
			}
		},
		async contentAfter(event, trigger, player) {
			const { targets } = event;
			const list = targets.filter(target => target.isMaxHandcard(false, current => targets.includes(current)));
			if (!list.length) {
				return;
			}
			let result =
				list.length === 1
					? { bool: true, targets: list }
					: await player
							.chooseTarget(
								`间计：请选择一名角色，令其选择是否对${get.translation(targets)}中一名不为你的角色视为使用一张【杀】`,
								(card, player, target) => {
									return get.event().targets?.includes(target);
								},
								true
							)
							.set("ai", target => {
								const player = get.player();
								return get.attitude(player, target);
							})
							.set("targets", list)
							.forResult();
			if (result?.bool) {
				const target = result.targets[0];
				result = await target
					.chooseTarget(`间计：是否视为对${get.translation(player)}以外被选择的一名角色使用一张杀？`, (card, player, target) => {
						const { owner, targets } = get.event();
						if (target === player || target === owner) {
							return false;
						}
						return targets.includes(target) && player.canUse("sha", target, false);
					})
					.set("owner", player)
					.set("targets", targets)
					.set("ai", target => {
						const player = get.player();
						return get.effect(target, { name: "sha" }, player, player);
					})
					.forResult();
				if (result?.bool) {
					const card = new lib.element.VCard({ name: "sha", isCard: true });
					if (target.canUse(card, result.targets[0], false)) {
						await target.useCard(card, result.targets[0], false);
					}
				}
			}
		},
		ai: {
			order: 7,
			result: {
				target(player, target) {
					const eff = get.effect(target, { name: "guohe_copy2" }, player, target) / 2;
					if (ui.selected.targets.length && eff < 0) {
						const len = target.countCards("h");
						if (
							ui.selected.targets.every(i => {
								return i.countCards("h") < len + 1;
							}) &&
							ui.selected.targets.some(i => {
								return get.effect(i, { name: "sha" }, target, player) > 0;
							})
						) {
							return 0.1;
						}
					}
					return ui.selected.targets.reduce((p, c) => p + get.effect(c, { name: "guohe_copy2" }, player, c) / 2, 0) + eff;
				},
			},
		},
	},
	dcyuanmo: {
		audio: 2,
		trigger: { player: ["damageEnd", "phaseZhunbeiBegin"] },
		group: "dcyuanmo_add",
		init(player) {
			player.storage.dcyuanmo_range = 0;
		},
		change(player, num) {
			player.addSkill("dcyuanmo_range");
			if (typeof player.storage.dcyuanmo_range !== "number") {
				player.storage.dcyuanmo_range = 0;
			}
			if (!num) {
				return;
			}
			player.storage.dcyuanmo_range += num;
			if (player.storage.dcyuanmo_range !== 0) {
				player.markSkill("dcyuanmo_range");
			} else {
				player.unmarkSkill("dcyuanmo_range");
			}
			game.log(player, "的攻击范围", `${num > 0 ? "+" : ""}${num}`);
		},
		async cost(event, trigger, player) {
			const previousTargets = game.filterPlayer(current => player.inRange(current));
			const choiceList = ["攻击范围+1。然后若你攻击范围内的角色数因此增加，你可以获得其中任意名角色的一张牌", "攻击范围-1。然后你摸两张牌"];
			let preferredChoice;
			if (
				trigger.name === "phaseZhunbei" &&
				player.getAttackRange() === 1 &&
				!player.hasCard(card => {
					if (get.subtype(card) !== "equip1" && !player.hasUseTarget(card)) {
						return false;
					}
					let range = 1;
					const info = get.info(card, false);
					if (info?.distance && typeof info.distance.attackFrom === "number") {
						range -= info.distance.attackFrom;
					}
					return range > 1;
				}, "hs")
			) {
				preferredChoice = "选项一";
			} else {
				const originalRange = player.storage.dcyuanmo_range;
				let expandedTargets;
				player.storage.dcyuanmo_range++;
				try {
					expandedTargets = game.filterPlayer(current => player.inRange(current));
				} finally {
					player.storage.dcyuanmo_range = originalRange;
				}
				expandedTargets.removeArray(previousTargets);
				const gainEffect = expandedTargets.reduce((sum, current) => sum + Math.max(0, get.effect(current, { name: "shunshou_copy2" }, player, player)), 0);
				preferredChoice = gainEffect > get.effect(player, { name: "draw" }, player, player) * 1.3 ? "选项一" : "选项二";
			}
			const { control } = await player
				.chooseControl({
					controls: ["cancel2"],
					prompt: get.prompt(event.skill),
					choiceList,
					ai: () => preferredChoice,
				})
				.forResult();
			event.result = {
				bool: control !== "cancel2",
				cost_data: control,
			};
		},
		async content(event, trigger, player) {
			const control = event.cost_data;
			const previousTargets = game.filterPlayer(current => player.inRange(current));
			if (control === "选项一") {
				lib.skill.dcyuanmo.change(player, 1);
				const newTargets = game.filterPlayer(current => player.inRange(current));
				if (newTargets.length <= previousTargets.length) {
					return;
				}
				newTargets.removeArray(previousTargets);
				const result = await player
					.chooseTarget({
						prompt: "远谟：获得任意名本次进入你攻击范围的角色的一张牌",
						selectTarget: [1, newTargets.length],
						filterTarget: (_card, player, target) => newTargets.includes(target) && target.hasGainableCards(player, "he"),
						ai: target => get.effect(target, { name: "shunshou_copy2" }, player, player),
					})
					.forResult();
				if (!result.bool) {
					return;
				}
				const targets = result.targets.sortBySeat();
				player.line(targets);
				for (const target of targets) {
					await player.gainPlayerCard({
						target,
						position: "he",
						forced: true,
					});
				}
			} else {
				lib.skill.dcyuanmo.change(player, -1);
				await player.draw(2);
			}
		},
		subSkill: {
			add: {
				audio: "dcyuanmo",
				trigger: { player: "phaseJieshuBegin" },
				filter(event, player) {
					return !game.hasPlayer(current => player.inRange(current));
				},
				prompt2: "令你的攻击范围+1",
				check: () => true,
				async content(event, trigger, player) {
					lib.skill.dcyuanmo.change(player, 1);
				},
			},
			range: {
				charlotte: true,
				intro: {
					content(storage, player) {
						const num = player.storage.dcyuanmo_range;
						return `攻击范围${num >= 0 ? "+" : ""}${num}`;
					},
				},
				mod: {
					attackRange(player, num) {
						return num + player.countMark("dcyuanmo_range");
					},
				},
			},
		},
	},
};

export const translate = {
	yanghong: "杨弘",
	dcjianji: "间计",
	dcjianji_info: "出牌阶段限一次。你可以令至多X名相邻的角色各弃置一张牌（X为你的攻击范围），然后你令其中手牌数最多的一名角色选择是否视为对其中的另一名角色使用一张【杀】。",
	dcyuanmo: "远谟",
	dcyuanmo_info: "①准备阶段或当你受到伤害后，你可以选择一项：1.攻击范围+1，然后若你攻击范围内的角色数因此增加，你可以获得任意名本次进入你攻击范围的角色各一张牌；2.攻击范围-1，然后摸两张牌。②结束阶段，若你的攻击范围内没有角色，你可以令你的攻击范围+1。",
	"#dcjianji1": "备枭雄也，布虓虎也，当间之。",
	"#dcjianji2": "二虎和则我亡，二虎斗则我兴。",
	"#dcyuanmo1": "强敌不可战，弱敌不可恕。",
	"#dcyuanmo2": "孙伯符羽翼已丰，主公当图刘备。",
	"#yanghong:die": "主公为何不听我一言？",
};

export const characterTitle = {
	yanghong: "柔迩驭远",
};

export const characterIntro = {
	yanghong: "杨弘，东汉末年袁术部将。袁术死后，杨弘等将其众欲归孙策，后庐江太守刘勋截击，转归于勋。",
};

export const rank = "bp";

export const rarity = "rare";
