import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	tw_xiahoushang: {
		sex: "male",
		group: "wei",
		hp: 4,
		skills: ["twtanfeng"],
		names: "夏侯|尚",
	},
};

export const skill = {
	//夏侯尚
	twtanfeng: {
		audio: 2,
		trigger: { player: "phaseZhunbeiBegin" },
		filter(event, player) {
			return game.hasPlayer(current => current !== player && current.hasDiscardableCards(player, "hej"));
		},
		async cost(event, trigger, player) {
			event.result = await player
				.chooseTarget({
					prompt: get.prompt2(event.skill),
					filterTarget: (card, player, target) => target !== player && target.hasDiscardableCards(player, "hej"),
					ai: target => {
						const player = _status.event.player;
						let num = 1;
						if (get.attitude(player, target) > 0) {
							num = 3;
						} else if (!target.hasCards("he") || !target.canUse("sha", player)) {
							if (target.hp + target.countCards("hs", { name: ["tao", "jiu"] }) <= 1) {
								num = 2;
							} else {
								num = 1.2;
							}
						}
						return get.effect(target, { name: "guohe" }, player, player) * num * (player.hp <= 1 && get.attitude(player, target) <= 0 ? 0 : 1);
					},
				})
				.setHiddenSkill(event.skill)
				.forResult();
		},
		async content(event, trigger, player) {
			const target = event.targets[0];
			await player.discardPlayerCard({ target, position: "hej", forced: true });
			const useResult = await target
				.chooseCardTarget({
					position: "hes",
					prompt: `选择一张牌当做【杀】对${get.translation(player)}使用`,
					prompt2: "或点击“取消”，受到其造成的1点火焰伤害，并令其跳过本回合的一个阶段（准备阶段和结束阶段除外）",
					filterCard(card, player) {
						return player.canUse(get.autoViewAs({ name: "sha" }, [card]), _status.event.getParent().player, false);
					},
					filterTarget(card, player, target) {
						const source = _status.event.getParent().player;
						if (target !== source && !ui.selected.targets.includes(source)) {
							return false;
						}
						card = get.autoViewAs({ name: "sha" }, [card]);
						return lib.filter.filterTarget.apply(this, arguments);
					},
					selectTarget() {
						let card = get.card();
						const player = get.player();
						if (!card) {
							return;
						}
						card = get.autoViewAs({ name: "sha" }, [card]);
						const range = [1, 1];
						game.checkMod(card, player, range, "selectTarget", player);
						return range;
					},
					ai1(card) {
						const player = _status.event.player;
						const target = _status.event.getParent().player;
						const eff = get.effect(target, get.autoViewAs({ name: "sha" }, [card]), player, player);
						const eff2 = get.damageEffect(player, target, player, "fire");
						if (eff < 0 || eff2 > 0 || eff2 > eff || get.tag(card, "recover")) {
							return 0;
						}
						return (player.hp === 1 ? 10 : 6) - get.value(card);
					},
					ai2(target) {
						if (target === _status.event.getParent().player) {
							return 100;
						}
						return get.effect(target, { name: "sha" }, _status.event.player);
					},
				})
				.forResult();
			if (useResult.bool) {
				const card = get.autoViewAs({ name: "sha" }, useResult.cards);
				await target.useCard({ card, cards: useResult.cards, targets: useResult.targets, addCount: false });
				return;
			}

			player.line(target, "fire");
			await target.damage({ num: 1, nature: "fire" });
			if (!target.isIn()) {
				return;
			}

			const list = [];
			const list2 = [];
			const phaseMap = {
				phaseJudge: "判定阶段",
				phaseDraw: "摸牌阶段",
				phaseUse: "出牌阶段",
				phaseDiscard: "弃牌阶段",
			};
			for (const phase of ["phaseJudge", "phaseDraw", "phaseUse", "phaseDiscard"]) {
				if (player.skipList.includes(phase)) {
					continue;
				}
				const phaseName = phaseMap[phase];
				list.push(phaseName);
				if (phaseName !== "判定阶段" && phaseName !== "弃牌阶段") {
					list2.push(phaseName);
				}
			}
			const attitude = get.attitude(target, player);
			let choice;
			if (attitude > 0) {
				choice = list.includes("判定阶段") && player.hasCards("j") ? "判定阶段" : "弃牌阶段";
			} else if (list.includes("摸牌阶段") && player.hasJudge("lebu")) {
				choice = "摸牌阶段";
			} else if ((list.includes("出牌阶段") && player.hasJudge("bingliang")) || player.needsToDiscard() > 0) {
				choice = "出牌阶段";
			} else {
				choice = list2.randomGet();
			}
			const controlResult = await target
				.chooseControl({
					controls: list,
					prompt: `探锋：令${get.translation(player)}跳过一个阶段`,
					ai: () => _status.event.choice,
				})
				.set("choice", choice)
				.forResult();
			for (const phase in phaseMap) {
				if (phaseMap[phase] === controlResult.control) {
					player.skip(phase);
				}
			}
			target.popup(controlResult.control);
			target.line(player);
			game.log(player, "跳过了", `#y${controlResult.control}`);
		},
	},
};

export const translate = {
	tw_xiahoushang: "夏侯尚",
	twtanfeng: "探锋",
	twtanfeng_info: "准备阶段，你可以弃置一名其他角色区域内的一张牌，然后其选择一项：1.受到你造成的1点火焰伤害，然后令你跳过本回合的一个阶段（准备阶段和结束阶段除外）；2.将一张牌当做【杀】对你使用（有距离限制）。",
	"#twtanfeng1": "探敌薄防之地，夺敌不备之间。",
	"#twtanfeng2": "探锋之锐，以待进取之机。",
	"#tw_xiahoushang:die": "陛下垂怜至此，臣纵死无憾……",
};

export const characterTitle = {
	tw_xiahoushang: "魏胤前驱",
};

export const rank = "ap";

export const rarity = "legend";
