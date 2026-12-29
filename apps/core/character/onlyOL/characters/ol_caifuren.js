import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	ol_caifuren: {
		sex: "female",
		group: "qun",
		hp: 3,
		skills: ["olqieting", "xianzhou"],
		names: "蔡|null",
	},
};

export const skill = {
	//OL界蔡夫人
	olqieting: {
		audio: 2,
		trigger: {
			global: "phaseEnd",
		},
		filter(event, player) {
			const target = event.player;
			if (target == player || !target.isIn()) {
				return false;
			}
			return !target.hasHistory("sourceDamage", evt => evt.player != target) || !target.hasHistory("useCard", evt => evt.targets && evt.targets.some(i => i != target));
		},
		async cost(event, trigger, player) {
			const target = trigger.player;
			let num = 0;
			if (!target.hasHistory("useCard", evt => evt.targets && evt.targets.some(i => i != target))) {
				num += 2;
			}
			if (!target.hasHistory("sourceDamage", evt => evt.player != target)) {
				num += 1;
			}
			const next = player.chooseButton([
				"窃听：请选择" + (num > 1 ? "一至两" : "一") + "项",
				[
					[
						["move", "将" + get.translation(target) + "装备区的一张牌置于你的装备区"],
						["draw", "摸一张牌"],
					],
					"textbutton",
				],
			]);
			next.set("selectButton", [1, num]);
			next.set("filterButton", button => {
				if (
					button.link == "move" &&
					!get
						.event()
						.getTrigger()
						.player.countCards("e", card => {
							return get.player().canEquip(card);
						})
				) {
					return false;
				}
				return true;
			});
			next.set("ai", button => {
				const target = get.event().getTrigger().player,
					val = target.hasSkillTag("noe") ? 6 : 0,
					player = get.player();
				if (
					button.link == "move" &&
					(get.attitude(player, target) > 0 ||
						!target.countCards("e", function (card) {
							return player.canEquip(card) && get.value(card, target) > val && get.effect(player, card, player, player) > 0;
						}))
				) {
					return 0;
				}
				return 1;
			});
			const { bool, links } = await next.forResult();
			event.result = {
				bool: bool,
				cost_data: links,
			};
		},
		logTarget: "player",
		async content(event, trigger, player) {
			const target = trigger.player,
				choices = event.cost_data;
			if (choices.includes("move")) {
				const { cards } = await player
					.choosePlayerCard(target, "e", true)
					.set("filterButton", button => {
						return get.player().canEquip(button.link);
					})
					.set("ai", button => {
						const player = get.player();
						return get.effect(player, button.link, player, player);
					})
					.forResult();
				const card = cards[0];
				target.$give(card, player, false);
				await game.delay(0.5);
				await player.equip(card);
			}
			if (choices.includes("draw")) {
				await player.draw();
			}
		},
	},
};

export const translate = {
	ol_caifuren: "OL界蔡夫人",
	ol_caifuren_prefix: "OL界",
	olqieting: "窃听",
	olqieting_info: "其他角色的回合结束后，若其本回合未对其他角色造成伤害/使用过牌，你可以选择一项/至多两项：1.将其装备区的一张牌置入你的装备区；2.摸一张牌。",
	"#olqieting1": "好你个刘玄德，敢坏我儿大事。",
	"#olqieting2": "两个大男人窃窃私语，定没有好事。",
	"#ol_caifuren:die": "这哪里是青州，分明是黄泉……",
	"#xianzhou_ol_caifuren1": "今献州以降，请丞相善待我孤儿寡母。",
	"#xianzhou_ol_caifuren2": "我儿志短才疏，只求方寸之地安享富贵。",
};

export const characterTitle = {
	ol_caifuren: "襄江的蒲苇",
};

export const rank = "bp";

export const rarity = "rare";
