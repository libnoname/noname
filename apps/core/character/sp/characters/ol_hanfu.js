import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	ol_hanfu: {
		sex: "male",
		group: "qun",
		hp: 4,
		skills: ["olshuzi", "olkuangshou"],
		clans: ["颍川韩氏"],
	},
};

export const skill = {
	//韩馥
	olshuzi: {
		audio: 2,
		enable: "phaseUse",
		filter(event, player) {
			return game.hasPlayer(target => target !== player) && player.countCards("he") >= 2;
		},
		filterCard: true,
		selectCard: 2,
		position: "he",
		filterTarget: lib.filter.notMe,
		check(card) {
			return 7 - get.value(card);
		},
		usable: 1,
		lose: false,
		discard: false,
		delay: false,
		async content(event, trigger, player) {
			const { cards, target } = event;
			await player.give(cards, target);
			const names = cards
				.slice()
				.map(i => get.name(i, false))
				.unique();
			const resultx = await target.chooseToGive(player, "h", true).forResult();
			if (resultx?.bool && resultx.cards?.length) {
				if (names.includes(get.name(resultx.cards[0], false))) {
					const str = get.translation(target);
					let choices = ["造成伤害"],
						choiceList = ["对" + str + "造成1点伤害"];
					if (
						player.canMoveCard(
							null,
							null,
							game.filterPlayer(i => i != target),
							target
						)
					) {
						choices.push("给其移牌");
						choiceList.push("将场上的一张牌移动至" + str + "的对应区域");
					}
					choices.push("cancel2");
					const result = await player
						.chooseControl(choices)
						.set("ai", () => {
							const { player, target } = get.event().getParent(),
								choices = get.event().controls;
							if (get.damageEffect(target, player, player) > 0) {
								return "造成伤害";
							}
							if (
								player.canMoveCard(
									true,
									null,
									game.filterPlayer(i => i != target),
									target
								) &&
								choices.includes("给其移牌")
							) {
								return "给其移牌";
							}
							return "cancel2";
						})
						.set("prompt", "束辎：是否选择一项执行？")
						.set("choiceList", choiceList)
						.forResult();
					if (result.control !== "cancel2") {
						if (result.index === 0) {
							await target.damage();
						} else {
							await player.moveCard(
								true,
								game.filterPlayer(i => i != target),
								target
							);
						}
					}
				}
			}
		},
		ai: {
			order: 7,
			result: {
				player(player, target) {
					return (
						get.damageEffect(target, player, player) +
						player.canMoveCard(
							true,
							null,
							game.filterPlayer(i => i != target),
							target
						)
					);
				},
			},
		},
	},
	olkuangshou: {
		audio: 2,
		trigger: { player: "damageEnd" },
		forced: true,
		async content(event, trigger, player) {
			await player.draw(3);
			await player.chooseToDiscard(
				"he",
				true,
				game.countPlayer2(target => target.hasHistory("damage"))
			);
		},
		ai: {
			maixie: true,
			maixie_hp: true,
			effect: {
				target(card, player, target) {
					if (get.tag(card, "damage")) {
						if (player.hasSkillTag("jueqing", false, target)) {
							return [1, -2];
						}
						if (!target.hasFriend()) {
							return;
						}
						const limit = game.countPlayer2(i => i === target || i.getHistory("sourceDamage").length);
						return [1, 2.5 - limit];
					}
				},
			},
		},
	},
};

export const translate = {
	ol_hanfu: "OL韩馥",
	ol_hanfu_prefix: "OL",
	olshuzi: "束辎",
	olshuzi_info: "出牌阶段限一次，你可以交给一名其他角色两张牌，然后其交给你一张手牌，若你交给其的牌包含其交给你的牌的牌名，则你可以选择一项：①对其造成1点伤害；②将场上一张牌移动至其对应区域。",
	olkuangshou: "恇守",
	olkuangshou_info: "锁定技，当你受到伤害后，你摸三张牌，然后弃置X张牌（X为本回合受到过伤害的角色数）。",
	"#olshuzi1": "本初啊，冀州虽大，却也没有余粮！",
	"#olshuzi2": "不是韩某小气，是实在没有一粒米了。",
	"#olkuangshou1": "常言道以和为贵，打打杀杀作甚？",
	"#olkuangshou2": "诸位都是体面人，不可妄动刀兵。",
	"#ol_hanfu:die": "本初，我可是请你吃过饭的！",
};

export const characterTitle = {
	ol_hanfu: "挈瓶之知",
};

export const rank = "b";

export const rarity = "rare";
