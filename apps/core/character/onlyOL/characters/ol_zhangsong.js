import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	ol_zhangsong: {
		sex: "male",
		group: "shu",
		hp: 3,
		skills: ["olqiangzhi", "olxiantu"],
	},
};

export const skill = {
	//界张松
	olqiangzhi: {
		audio: 2,
		trigger: {
			player: "phaseUseBegin",
		},
		filter(event, player) {
			return game.hasPlayer(function (current) {
				return current != player && current.countCards("h") > 0;
			});
		},
		subfrequent: ["draw"],
		async cost(event, trigger, player) {
			event.result = await player
				.chooseTarget({
					prompt: get.prompt2(event.skill),
					filterTarget(card, player, target) {
						return target != player && target.countCards("h") > 0;
					},
					ai: () => Math.random(),
				})
				.forResult();
		},
		async content(event, trigger, player) {
			const {
				targets: [target],
			} = event;
			await player.viewHandcards(target);
			const check = card => player.hasUseTarget(card, void 0, true) || (get.info(card).notarget && lib.filter.cardEnabled(card, player));
			const hs = player.getCards("h", card => check(card));
			const map = Object.groupBy(hs, card => get.type2(card));
			const types = Object.keys(map).sort((a, b) => map[a] - map[b]);
			const result = await player
				.choosePlayerCard({
					prompt: "强识：请选择要展示的牌",
					visible: true,
					target,
					forced: true,
					position: "h",
					ai(button) {
						const { types } = get.event();
						return types.indexOf(get.type2(button.link)) + 2;
					},
				})
				.set("types", types)
				.forResult();
			if (result.cards?.length) {
				const {
					cards: [card],
				} = result;
				await player.showCards(card, `${get.translation(player)}发动了【强识】`);
				player.addTempSkill(`${event.name}_draw`, "phaseChange");
				player.markAuto(`${event.name}_draw`, get.type2(card));
			}
		},
		subSkill: {
			draw: {
				trigger: {
					player: "useCard",
				},
				frequent: true,
				popup: false,
				charlotte: true,
				prompt: "是否执行【强识】的效果摸一张牌？",
				filter(event, player) {
					return player.getStorage("olqiangzhi_draw").includes(get.type2(event.card));
				},
				async content(event, trigger, player) {
					await player.draw({ nodelay: true });
				},
				onremove: true,
				mark: true,
				intro: {
					content: "使用$牌时，可以摸一张牌",
				},
			},
		},
	},
	olxiantu: {
		audio: 2,
		trigger: {
			global: "phaseUseBegin",
		},
		filter(event, player) {
			return event.player != player;
		},
		logTarget: "player",
		check(event, player) {
			if (get.attitude(_status.event.player, event.player) < 1) {
				return false;
			}
			return player.hp > 1 || player.hasCard(card => (get.name(card) === "tao" || get.name(card) === "jiu") && lib.filter.cardEnabled(card, player), "hs");
		},
		async cost(event, trigger, player) {
			const target = trigger.player;
			const result = await player
				.chooseControl({
					prompt: get.prompt2(event.skill, target),
					controls: ["一张", "两张", "cancel2"],
					choice: (() => {
						if (get.attitude(player, target) < 1) {
							return 2;
						}
						if (player.hp > 1 || player.hasCard(card => (get.name(card) === "tao" || get.name(card) === "jiu") && lib.filter.cardEnabled(card, player), "hs")) {
							return 1;
						}
						return 2;
					})(),
				})
				.forResult();
			event.result = {
				bool: result.control != "cancel2",
				cost_data: { num: result.index + 1 },
			};
		},
		async content(event, trigger, player) {
			const {
				targets: [target],
				cost_data: { num },
			} = event;
			await player.draw({ num });
			await player.chooseToGive({
				target,
				selectCard: num,
				position: "he",
				forced: true,
				ai(card) {
					if (ui.selected.cards.length && card.name == ui.selected.cards[0].name) {
						return -1;
					}
					if (get.is.damageCard(card)) {
						return 1;
					}
					if (get.type(card) == "equip") {
						return 1;
					}
					return 0;
				},
			});
			player
				.when({ global: "phaseAnyEnd" })
				.filter(evt => evt == trigger)
				.then(async (event, trigger, player) => {
					const numx = target.getHistory("sourceDamage", evt => evt.num > 0).reduce((sum, evt) => sum + evt.num, 0);
					if (numx < num) {
						player.popup("杯具");
						await player.loseHp();
					}
				});
		},
		ai: {
			threaten(player, target) {
				return (
					1 +
					game.countPlayer(current => {
						if (current != target && get.attitude(target, current) > 0) {
							return true;
						}
						return false;
					})
				);
			},
			expose: 0.3,
		},
	},
};

export const translate = {
	ol_zhangsong: "OL界张松",
	ol_zhangsong_prefix: "OL界",
	olqiangzhi: "强识",
	olqiangzhi_info: "出牌阶段开始时，你可观看并展示一名其他角色的一张手牌，然后你本阶段使用此类别的牌后可摸一张牌。",
	olxiantu: "献图",
	olxiantu_info: "其他角色出牌阶段开始时，你可以摸至多两张牌然后交给其等量牌。此阶段结束时，若其造成伤害小于你以此法交给其的牌数，你失去1点体力。",
	"#olqiangzhi1": "今观丞相之威，可比当年董卓英雄十倍。",
	"#olqiangzhi2": "丞相有情有义，吾等西川陋人岂敢鄙之？",
	"#olxiantu1": "即入汉中，皇叔得川乃是天意。",
	"#olxiantu2": "入川在即，皇叔何惧吾等仁义之见？",
	"#ol_zhangsong:die": "在下真是庄松啊！",
};

export const characterTitle = {
	ol_zhangsong: "跻路踌躇",
};

export const rank = "b";

export const rarity = "rare";
