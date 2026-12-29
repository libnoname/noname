import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	chentai: {
		sex: "male",
		group: "wei",
		hp: 4,
		skills: ["dcctjiuxian", "dcchenyong"],
		clans: ["颍川陈氏"],
	},
};

export const skill = {
	//陈泰
	dcctjiuxian: {
		audio: 2,
		enable: "phaseUse",
		usable: 1,
		filterCard: lib.filter.cardRecastable,
		selectCard() {
			return Math.ceil(_status.event.player.countCards("h") / 2);
		},
		check(card) {
			return 8 - get.value(card);
		},
		discard: false,
		lose: false,
		delay: false,
		async content(event, trigger, player) {
			const cards = event.cards;
			await player.recast(cards);
			player.addTempSkill("dcctjiuxian_help");
			await player.chooseUseTarget({
				card: {
					name: "juedou",
					isCard: true,
					storage: { dcctjiuxian: true },
				},
				forced: true,
			});
		},
		ai: {
			order() {
				return 0.9 * get.order({ name: "juedou" });
			},
			tag: {
				respond: 2,
				respondSha: 2,
				damage: 1,
			},
			result: {
				player(player) {
					let target = null;
					let maxval = 0;
					for (const i of game.players) {
						const jdeff = get.effect(
							i,
							{
								name: "juedou",
								isCard: true,
								cards: ui.selected.cards,
								storage: { dcctjiuxian: true },
							},
							player,
							player
						);
						if (
							i === player ||
							!player.canUse(
								{
									name: "juedou",
									isCard: true,
									cards: ui.selected.cards,
									storage: { dcctjiuxian: true },
								},
								i
							) ||
							jdeff < 0
						) {
							continue;
						}
						let receff = 0;
						game.filterPlayer(current => {
							if (player !== current && i.inRange(current) && current.isDamaged()) {
								receff = Math.max(receff, get.recoverEffect(current, i, i));
							}
						});
						if (jdeff + receff / 5 > maxval) {
							target = i;
							maxval = jdeff + receff / 5;
						}
					}
					if (target) {
						return maxval / 80;
					}
					return 0;
				},
			},
		},
		subSkill: {
			help: {
				audio: "dcctjiuxian",
				trigger: { global: "damageSource" },
				filter(event, player) {
					return event.card && event.card.storage && event.card.storage.dcctjiuxian && event.player.isIn() && event.getParent(2).targets.includes(event.player) && game.hasPlayer(current => current !== player && event.player.inRange(current) && current.isDamaged());
				},
				charlotte: true,
				async cost(event, trigger, player) {
					event.result = await player
						.chooseTarget({
							prompt: "救陷：是否令其攻击范围内的一名其他角色回复1点体力？",
							filterTarget: (card, player, target) => player !== target && target.isDamaged() && trigger.player.inRange(target),
							ai: target => get.recoverEffect(target, get.player(), get.player()),
						})
						.forResult();
				},
				async content(event, trigger, player) {
					const target = event.targets[0];
					await target.recover({ source: player });
				},
			},
		},
	},
	dcchenyong: {
		audio: 2,
		trigger: { player: "phaseJieshuBegin" },
		frequent: true,
		filter(event, player) {
			return player.getHistory("useCard").length;
		},
		async content(event, trigger, player) {
			const types = [];
			const history = player.getHistory("useCard");
			for (const evt of history) {
				types.add(get.type2(evt.card));
			}
			const num = types.length;
			player.draw(num);
		},
		ai: { threaten: 2.2 },
	},
};

export const translate = {
	chentai: "陈泰",
	dcctjiuxian: "救陷",
	dcctjiuxian_info: "出牌阶段限一次。你可以重铸一半数量的手牌（向上取整），然后视为使用一张【决斗】。当此牌对目标角色造成伤害后，你可以令其攻击范围内的一名其他角色回复1点体力。",
	dcchenyong: "沉勇",
	dcchenyong_info: "结束阶段，你可以摸X张牌（X为本回合你使用过的牌的类型数）。",
	"#dcctjiuxian1": "救袍泽于水火，返清明于天下。",
	"#dcctjiuxian2": "与君共扼王旗，焉能见死不救。",
	"#dcchenyong1": "将者，当泰山崩于前而不改色。",
	"#dcchenyong2": "救将陷之城，焉求益兵之助。",
	"#chentai:die": "公非旦，我非勃……",
};

export const characterTitle = {
	chentai: "岳峙渊渟",
};

export const rank = "bp";

export const rarity = "epic";
