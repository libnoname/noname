import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	ol_peiyuanshao: {
		sex: "male",
		group: "qun",
		hp: 4,
		skills: ["olfulve"],
	},
};

export const skill = {
	//OL裴元绍
	olfulve: {
		audio: 2,
		trigger: { player: "useCardToPlayered" },
		filter(event, player) {
			if (event.targets.length != 1 || player.getStorage("olfulve_used").length > 1) {
				return false;
			}
			return event.card.name == "sha" || (get.type(event.card) == "trick" && get.tag(event.card, "damage"));
		},
		async cost(event, trigger, player) {
			const target = trigger.target;
			const list = [
				["damage", "此牌造成伤害+1"],
				["gain", "获得其一张牌"],
			];
			const result = await player
				.chooseButton([get.prompt2(event.skill, target), [list, "textbutton"]], 1)
				.set("filterButton", function (button) {
					if (get.player().getStorage("olfulve_used").includes(button.link)) {
						return false;
					}
					if (button.link == "gain") {
						return get.event().target.countGainableCards(get.player(), "he") > 0;
					}
					return true;
				})
				.set("target", target)
				.set("ai", button => {
					if (button.link == "gain") {
						return get.effect(get.event().target, { name: "shunshou_copy2" }, get.player(), get.player());
					}
					return get.damageEffect(get.event().target, get.player(), get.player());
				})
				.forResult();
			if (result.bool) {
				event.result = {
					bool: true,
					cost_data: result.links[0],
				};
			}
		},
		logTarget: "target",
		async content(event, trigger, player) {
			const target = trigger.target;
			let choice = event.cost_data;
			const map = {
				damage: async (player, target, trigger) => {
					game.log(trigger.card, "造成的伤害+1");
					trigger.baseDamage++;
				},
				gain: async (player, target, trigger) => {
					if (!target.countGainableCards(player, "he")) {
						return;
					}
					await player.gainPlayerCard(target, "he", true);
				},
			};
			player.addTempSkill("olfulve_used");
			player.markAuto("olfulve_used", [choice]);
			await map[choice](player, target, trigger.getParent());
			choice = choice == "damage" ? "gain" : "damage";
			const sourcex = player;
			target
				.when({ global: "useCardAfter" })
				.filter(evt => {
					return evt === trigger.getParent();
				})
				.step(async (event, trigger, player) => {
					if (
						game.hasPlayer(current => {
							return current.hasHistory("damage", evt => evt.getParent(2) == trigger);
						})
					) {
						return;
					}
					player
						.chooseToUse(
							function (card, player, event) {
								if (get.name(card) != "sha") {
									return false;
								}
								return lib.filter.filterCard.apply(this, arguments);
							},
							"复掠：是否对" + get.translation(sourcex) + "使用一张【杀】"
						)
						.set("targetRequired", true)
						.set("complexSelect", true)
						.set("complexTarget", true)
						.set("filterTarget", function (card, player, target) {
							if (target != get.event().sourcex && !ui.selected.targets.includes(get.event().sourcex)) {
								return false;
							}
							return lib.filter.filterTarget.apply(this, arguments);
						})
						.set("sourcex", sourcex)
						.set("func", map[choice])
						.set("oncard", (card, player) => {
							const event = get.event(),
								evt = event.getParent();
							evt.func(player, evt.sourcex, event);
						});
				});
		},
		subSkill: {
			used: {
				onremove: true,
				charlotte: true,
			},
		},
	},
};

export const translate = {
	ol_peiyuanshao: "OL裴元绍",
	ol_peiyuanshao_prefix: "OL",
	olfulve: "复掠",
	olfulve_info: `你使用【杀】或伤害锦囊牌仅指定唯一目标后，你可选择本回合未执行过的一项:1.此牌造成伤害+1；2.获得目标角色一张牌。然后此牌结算完成后，若未造成过伤害，其可对你使用一张【杀】并执行${get.poptip("olfulve")}的另一项。`,
	"#olfulve1": "吹牛呢？这马日行千里，只有关将军才能骑！",
	"#olfulve2": "子什么？什么龙？没听说过！还不速速离去！",
	"#ol_peiyuanshao:die": "莫伸手，伸手必被捉！",
};

export const characterTitle = {
	ol_peiyuanshao: "仰恶抑武",
};

export const rank = "b";

export const rarity = "rare";
