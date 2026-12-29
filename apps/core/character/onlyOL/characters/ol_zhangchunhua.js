import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	ol_zhangchunhua: {
		sex: "female",
		group: "wei",
		hp: 3,
		skills: ["jueqing", "shangshi", "oljianmie"],
	},
};

export const skill = {
	//OL张春华
	oljianmie: {
		audio: 2,
		enable: "phaseUse",
		filterTarget: lib.filter.notMe,
		usable: 1,
		async content(event, trigger, player) {
			const target = event.target,
				targets = [player, target];
			const map = await game.chooseAnyOL(targets, get.info(event.name).chooseControl, [targets]).forResult();
			const getColor = result => {
					return result.control == "none2" ? "none" : result.control;
				},
				cards_player = player.getDiscardableCards(player, "h", card => get.color(card) == getColor(map.get(player))),
				cards_target = target.getDiscardableCards(target, "h", card => get.color(card) == getColor(map.get(target)));
			if (cards_player.length && cards_target.length) {
				await game
					.loseAsync({
						lose_list: [
							[player, cards_player],
							[target, cards_target],
						],
					})
					.setContent("discardMultiple");
			} else if (cards_player.length) {
				await player.discard(cards_player);
			} else if (cards_target.length) {
				await target.discard(cards_target);
			}
			if (cards_player.length != cards_target.length) {
				const user = cards_player.length > cards_target.length ? player : target;
				const aim = user == player ? target : player;
				const juedou = new lib.element.VCard({ name: "juedou", isCard: true });
				if (user.canUse(juedou, aim, false)) {
					await user.useCard(juedou, aim, false);
				}
			}
		},
		ai: {
			order: 1,
			result: {
				player(player, target) {
					let num = (player.hasSkill("shangshi") ? Math.max(0, player.getDamagedHp() - player.countCards("h") / 2) : 0) - player.countDiscardableCards(player, "h") / 2;
					return get.effect(player, { name: "juedou" }, target, player) + get.effect(player, { name: "draw" }, player, player) * num;
				},
				target(player, target) {
					return get.effect(target, { name: "juedou" }, player, target) - (get.effect(target, { name: "draw" }, target, target) * target.countDiscardableCards(target, "h")) / 2;
				},
			},
		},
		chooseControl(player, targets, eventId) {
			let colors = ["red", "black"];
			if (player.getDiscardableCards(player, "h").some(card => get.color(card) == "none")) {
				colors.push("none2");
			}
			const str = get.translation(targets[0] == player ? targets[1] : targets[0]);
			return player
				.chooseControl(colors)
				.set("prompt", "翦灭：请选择一个颜色")
				.set("prompt2", "弃置选择颜色的手牌，然后若你/" + str + "弃置的牌更多，则你/" + str + "视为对" + str + "/你使用【决斗】")
				.set("ai", () => {
					const player = get.event().player;
					let controls = get.event().controls.slice();
					return controls.sort((a, b) => {
						return (
							player
								.getDiscardableCards(player, "h")
								.filter(card => {
									return get.color(card) == (a == "none2" ? "none" : a);
								})
								.reduce((sum, card) => sum + get.value(card, player), 0) -
							player
								.getDiscardableCards(player, "h")
								.filter(card => {
									return get.color(card) == (b == "none2" ? "none" : b);
								})
								.reduce((sum, card) => sum + get.value(card, player), 0)
						);
					})[0];
				})
				.set("id", eventId)
				.set("_global_waiting", true);
		},
	},
};

export const translate = {
	ol_zhangchunhua: "OL界张春华",
	ol_zhangchunhua_prefix: "OL界",
	oljianmie: "翦灭",
	oljianmie_info: "出牌阶段限一次，你可以选择一名其他角色，你与其同时选择一个颜色，然后弃置各自选择颜色的手牌，若你/其以此法弃置了更多手牌，则你/其视为对其/你使用一张【决斗】。",
	"#oljianmie1": "莫说是你，天潢贵胄亦可杀得！",
	"#oljianmie2": "你我不到黄泉，不复相见！",
	"#ol_zhangchunhua:die": "我不负懿，懿负我。",
	"#jueqing_ol_zhangchunhua1": "情丝如雪，难当暖阳。",
	"#jueqing_ol_zhangchunhua2": "有情总被无情负，绝情方无软肋生。",
	"#shangshi_ol_zhangchunhua1": "伤我最深的，竟是你司马懿。",
	"#shangshi_ol_zhangchunhua2": "世间刀剑数万，何以情字伤人？",
};

export const characterTitle = {
	ol_zhangchunhua: "翦草除根",
};

export const rank = "b";

export const rarity = "rare";
