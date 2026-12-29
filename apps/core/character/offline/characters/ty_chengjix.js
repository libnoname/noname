import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	ty_chengjix: {
		sex: "male",
		group: "shu",
		hp: 3,
		skills: ["tyzhongen", "tyliebao"],
	},
};

export const skill = {
	//程畿
	tyzhongen: {
		trigger: {
			global: "phaseJieshuBegin",
		},
		filter(event, player) {
			return player.getHistory("gain").length + player.getHistory("lose", evt => evt.hs?.length).length;
		},
		async cost(event, trigger, player) {
			const target = trigger.player;
			const goon = player.hasCard(card => {
				if (_status.connectMode) {
					return true;
				}
				return get.name(card, player) === "sha" && game.checkMod(card, player, "unchanged", "cardEnabled2", player) !== false && lib.filter.targetEnabled2(get.autoViewAs({ name: "wuzhong" }, [card]), player, target);
			}, "hs");
			const list = [];
			if (goon) {
				list.push("选项一");
			}
			list.addArray(["选项二", "cancel2"]);
			const result = await player
				.chooseControl(list)
				.set("choiceList", [`将一张【杀】当【无中生有】对${get.translation(target)}使用`, `使用一张无距离限制的【杀】`])
				.set("ai", () => {
					const player = get.event().player;
					const target = get.event().getTrigger().player;
					return get.effect(target, { name: "wuzhong" }, player, player) > player.getUseValue({ name: "sha" }) ? 0 : 1;
				})
				.forResult();
			event.result = {
				bool: result.control !== "cancel2",
				skill_popup: false,
				cost_data: result.control,
			};
		},
		async content(event, trigger, player) {
			const index = event.cost_data;
			const target = trigger.player;
			if (index === "选项一") {
				const { bool, cards } = await player
					.chooseCard(
						"hes",
						true,
						(card, player) => {
							if (get.name(card, player) !== "sha") {
								return false;
							}
							if (!game.checkMod(card, player, "unchanged", "cardEnabled2", player)) {
								return false;
							}
							return lib.filter.targetEnabled2(get.autoViewAs({ name: "wuzhong" }, [card]), player, get.event().target);
						},
						`将一张【杀】当作【无中生有】对${get.translation(target)}使用`
					)
					.set("ai", card => {
						const player = get.event().player;
						const target = get.event().target;
						return get.effect(target, get.autoViewAs({ name: "wuzhong" }, [card]), player, player) / Math.max(1, get.value(card));
					})
					.set("target", target)
					.forResult();
				if (bool) {
					player.logSkill(event.name, target);
					await player.useCard({ name: "wuzhong" }, cards, target, false);
				}
			} else {
				await player
					.chooseToUse(function (card, player, event) {
						if (get.name(card) !== "sha") {
							return false;
						}
						return lib.filter.filterCard.apply(this, arguments);
					}, "忠恩：是否使用一张【杀】？")
					.set("targetRequired", true)
					.set("complexSelect", true)
					.set("filterTarget", function (card, player, target) {
						return lib.filter.targetEnabled.apply(this, arguments);
					})
					.set("logSkill", event.name)
					.set("addCount", false)
					.forResult();
			}
		},
	},
	tyliebao: {
		trigger: { global: "useCardToTarget" },
		filter(event, player) {
			if (event.card.name !== "sha" || event.targets?.includes(player)) {
				return false;
			}
			if (!event.target.isMinHandcard()) {
				return false;
			}
			return lib.filter.targetEnabled(event.card, event.player, player);
		},
		check(event, player) {
			return get.attitude(player, event.target) > 0 && (player.hp > 2 || player.countCards("h", "shan"));
		},
		logTarget: "target",
		async content(event, trigger, player) {
			const target = event.targets[0];
			const evt = trigger.getParent();
			evt.triggeredTargets2.remove(target);
			evt.targets.remove(target);
			evt.targets.push(player);
			await player.draw();
			target
				.when({ global: "useCardAfter" })
				.filter(evt => evt.card === trigger.card)
				.step(async () => {
					if (!player.hasHistory("damage", evtx => evtx.getParent("useCard") === evt) && target.isDamaged()) {
						await target.recover();
					}
				});
		},
	},
};

export const translate = {
	ty_chengjix: "程畿",
	tyzhongen: "忠恩",
	tyzhongen_info: "一名角色的结束阶段，若你的手牌本回合发生过变化，你可以将一张【杀】当【无中生有】对其使用，或使用一张无距离限制的【杀】。",
	tyliebao: "烈报",
	tyliebao_info: "手牌数最少的角色成为【杀】的目标后，你可以摸一张牌并代替其成为目标，若你未因此【杀】受到伤害，其回复1点体力。",
};

export const characterTitle = {
	ty_chengjix: "大义之诚",
};

export const rank = "bp";

export const rarity = "rare";
