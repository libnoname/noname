import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	weiwenzhugezhi: {
		sex: "male",
		group: "wu",
		hp: 4,
		skills: ["xinfu_fuhai"],
		names: "卫|温-诸葛|直",
	},
};

export const skill = {
	xinfu_fuhai: {
		audio: 2,
		enable: "phaseUse",
		filter(event, player) {
			return player.hasCards("h") && game.hasPlayer(target => get.info("xinfu_fuhai").filterTarget(null, player, target));
		},
		filterTarget(card, player, target) {
			return [player.next, player.previous].includes(target) && !player.getStorage("xinfu_fuhai_used").includes(target);
		},
		line: false,
		async content(event, trigger, player) {
			const { target } = event;
			let current, result;
			const side = target == player.next ? "next" : "previous";
			player.addTempSkill(event.name + "_used", "phaseAnyAfter");
			player.addTempSkill(event.name + "_mark");
			while (true) {
				current = !current ? target : current[side];
				if (!player.hasCards("h") || !current.hasCards("h") || player == current || player.getStorage(event.name + "_used").includes(current)) {
					return;
				}
				player.line(current, "green");
				player.markAuto(event.name + "_used", [current]);
				player.markAuto(event.name + "_mark", [current]);
				const next = current[side];
				let stopm = false,
					stopt = false;
				if (get.attitude(current, player) > 0) {
					if (get.attitude(next, target) <= 0 || !next.hasCards("h") || player.countCards("h") == 1) {
						stopm = true;
						stopt = true;
					}
				} else {
					if (get.attitude(next, target) >= 0) {
						stopt = true;
						stopm = false;
					}
				}
				result = await player
					.chooseCard({
						prompt: "浮海：请展示一张牌",
						forced: true,
						ai(card) {
							if (get.event().stopm) {
								return 14 - get.number(card);
							}
							return get.number(card);
						},
					})
					.set("stopm", stopm)
					.forResult();
				if (result?.bool && result.cards?.length) {
					const cards = result.cards;
					await player.showCards(cards);
					result = await current
						.chooseCard({
							prompt: "浮海：请展示一张牌",
							forced: true,
							ai(card) {
								if (get.event().stopt) {
									return 14 - get.number(card);
								}
								return get.number(card);
							},
						})
						.set("stopt", stopt)
						.forResult();
					if (result?.bool && result.cards?.length) {
						const cardx = result.cards;
						await current.showCards(cardx);
						const num1 = get.number(cards[0]);
						const num2 = get.number(cardx[0]);
						if (num1 < num2) {
							await current.modedDiscard({ cards: cardx });
							await game.asyncDraw([player, current], player.getStorage(event.name + "_mark").length);
							player.tempBanSkill(event.name, "phaseAnyAfter");
							break;
						} else {
							await player.modedDiscard({ cards });
						}
					}
				}
			}
		},
		ai: {
			order: 1,
			result: {
				player(player, target) {
					const hs = player.countCards("h");
					const side = target == player.next ? "next" : "previous";
					let current = player;
					for (let i = 0; i < hs; i++) {
						current = current[side];
						if (current == player || !current.countCards("h")) {
							return 0;
						}
						if (get.attitude(current, player) > 0) {
							return 1;
						}
					}
					return 0;
				},
			},
		},
		subSkill: {
			used: { charlotte: true, onremove: true, intro: { content: "本阶段$已成为过浮海的目标" } },
			mark: { charlotte: true, onremove: true },
		},
	},
};

export const translate = {
	weiwenzhugezhi: "卫温诸葛直",
	xinfu_fuhai: "浮海",
	xinfu_fuhai_info: `出牌阶段对每名角色限一次，你可以展示一张手牌并选择上家或下家，该角色展示一张手牌。若你展示的牌点数大于等于其展示的牌点数，你弃置你展示的牌，然后继续对其上家或下家重复此流程；若你展示的牌点数小于该展示角色牌的点数，则该角色弃置其展示的牌，然后你与其各摸X张牌（X为你此回合内发动此技能选择的角色数），且你此阶段内此技能失效。`,
	"#xinfu_fuhai1": "跨海南征，波涛起浮。",
	"#xinfu_fuhai2": "宦海沉浮，生死难料！",
	"#weiwenzhugezhi:die": "吾皆海岱清士，岂料生死易逝……",
};

export const characterTitle = {
	weiwenzhugezhi: "帆至夷洲",
};

export const characterIntro = {
	weiwenzhugezhi: "卫温 （？—231年），三国时期东吴将领，曾任将军职。诸葛直（？—231年），三国时期东吴将领。黄龙二年（230年）正月，孙权派卫温、诸葛直带领上万士兵出海寻找夷洲、亶洲，想要俘获那里的民众以充实东吴的人口，陆逊和全琮都谏言反对，孙权不听。230年和卫温一起登上台湾（当时的台湾叫做夷洲），他们是中国历史上记载的最早登陆台湾的人。卫温和诸葛直花费了约一年时间行军，士兵们因为疾病死去了十分之八到十分之九，因为亶洲太过遥远，卫温和诸葛直最终没能到达那里，只带了几千名夷洲的人返回。黄龙三年（231年），孙权认为诸葛直违背诏令，劳财伤民，无功而返，和卫温一同入狱被处死。",
};

export const rank = "bm";

export const rarity = "junk";
