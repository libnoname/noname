import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	ol_re_xinxianying: {
		sex: "female",
		group: "wei",
		hp: 3,
		skills: ["olcaishi", "olzhongjian"],
	},
};

export const skill = {
	//界辛宪英
	olcaishi: {
		audio: 2,
		forced: true,
		locked: false,
		trigger: {
			player: "useCardAfter",
		},
		filter(event, player) {
			const type = get.type2(event.card);
			return player.getRoundHistory("useCard", evt => get.type2(evt.card) == type).indexOf(event) == 0;
		},
		async content(event, trigger, player) {
			player.addTempSkill(`${event.name}_effect`, "roundStart");
			player.addMark(`${event.name}_effect`, 1, false);
			if (!get.info("clanmuyin").isMax(player) && game.hasPlayer(target => target.isDamaged())) {
				const result = await player
					.chooseTarget({
						prompt: "才识：你可以令一名角色回复1点体力，然后此技能本回合失效",
						filterTarget(card, player, target) {
							return target.isDamaged();
						},
						ai(target) {
							return get.recoverEffect(target, get.player(), get.player());
						},
					})
					.forResult();
				if (result?.bool && result.targets?.length) {
					const {
						targets: [target],
					} = result;
					player.line(target, "green");
					await target.recover();
					player.tempBanSkill(event.name);
				}
			}
		},
		subSkill: {
			effect: {
				charlotte: true,
				onremove: true,
				markimage: "image/card/handcard.png",
				intro: {
					content: "手牌上限+#",
				},
				mod: {
					maxHandcard(player, num) {
						return num + player.countMark("olcaishi_effect");
					},
				},
			},
		},
	},
	olzhongjian: {
		audio: 2,
		enable: "phaseUse",
		usable(skill, player) {
			return 1 + player.countMark(skill);
		},
		filterTarget(card, player, target) {
			return player != target && target.countCards("h") > 0 && target.getHp() > 0;
		},
		async content(event, trigger, player) {
			const { target, name } = event;
			const result = await player.choosePlayerCard(target, "h", target.getHp(), true).forResult();
			const { cards: shown } = result;
			await player.showCards(shown, `${get.translation(player)}发动了【${get.translation(event.name)}】`);
			if (!player.countCards("h")) {
				return;
			}
			const result2 = await player
				.chooseCard(`忠鉴：请你展示一张手牌`, "h", true)
				.set("shown", shown)
				.set("ai", card => {
					let val = 0;
					const { shown } = get.event();
					if (shown.some(i => get.color(i) == get.color(card))) {
						val += 1;
					}
					if (shown.some(i => get.name(i) == get.name(card))) {
						val += 2;
					}
					return val;
				})
				.forResult();
			const {
				cards: [card],
			} = result2;
			await player.showCards(card);
			if (shown.some(i => get.color(i) == get.color(card))) {
				const result = await player
					.discardPlayerCard({
						prompt: `忠鉴：弃置${get.translation(target)}一张牌或取消你摸一张牌`,
						target,
						position: "he",
					})
					.forResult();
				if (!result?.bool) {
					await player.draw();
				}
			}
			if (shown.some(i => get.name(i) == get.name(card)) && !player.hasMark(name)) {
				player.addMark(name, 1, false);
				player.when({ global: "phaseChange" }).step(async (event, trigger, player) => {
					player.clearMark(name, false);
				});
			}
		},
		ai: {
			order: 7,
			result: {
				target(player, target) {
					return -Math.min(target.getHp(), target.countCards("h"));
				},
			},
		},
	},
};

export const translate = {
	ol_re_xinxianying: "OL界辛宪英",
	ol_re_xinxianying_prefix: "OL界",
	olcaishi: "才识",
	olcaishi_info: "当你每轮首次使用一种类型的牌后，本轮你的手牌上限+1，若你的手牌上限不为全场最大，你可以令一名角色回复1点体力，然后本回合此技能失效。",
	olzhongjian: "忠鉴",
	olzhongjian_info: "出牌阶段限一次，你可展示一名其他角色X张手牌（X为其体力值），然后你展示一张手牌。若展示其的牌包含与你展示牌：颜色相同的牌，你摸一张牌或弃置其一张牌；牌名相同的牌，本阶段此技能改为限两次。",
	"#olcaishi1": "入则致孝於亲，出则致节於国。",
	"#olcaishi2": "在职思其所司，在义思其所立。",
	"#olzhongjian1": "见微知著，观其行可窥其心。",
	"#olzhongjian2": "一叶知秋，查其言而觉其志。",
	"#ol_re_xinxianying:die": "虽无文景之惠，后亦不至天下慜怀。",
};

export const characterTitle = {
	ol_re_xinxianying: "识人读心",
};

export const rank = "b";

export const rarity = "rare";
