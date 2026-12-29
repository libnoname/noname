import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	dc_sb_caoang: {
		sex: "male",
		group: "wei",
		hp: 4,
		skills: ["dcsbfengmin", "dcsbzhiwang"],
	},
};

export const skill = {
	//曹昂
	dcsbfengmin: {
		audio: 2,
		trigger: { global: ["loseAfter", "equipAfter", "addJudgeAfter", "gainAfter", "loseAsyncAfter", "addToExpansionAfter"] },
		filter(event, player, name, target) {
			if (
				!target ||
				!target.isIn() ||
				!Array.from({ length: 5 })
					.map((_, i) => i + 1)
					.reduce((sum, i) => sum + target.countEmptySlot(i), 0)
			) {
				return false;
			}
			const evt = event.getl(target);
			return evt?.es?.length;
		},
		usable: 1,
		forced: true,
		getIndex(event, player) {
			return game.filterPlayer(target => {
				if (
					!target ||
					!target.isIn() ||
					!Array.from({ length: 5 })
						.map((_, i) => i + 1)
						.reduce((sum, i) => sum + target.countEmptySlot(i), 0)
				) {
					return false;
				}
				const evt = event.getl(target);
				return evt?.es?.length;
			});
		},
		logTarget: (_1, _2, _3, target) => target,
		async content(event, trigger, player) {
			player.addMark("dcsbfengmin", 1, false);
			const target = event.indexedData;
			await player.draw(
				Array.from({ length: 5 })
					.map((_, i) => i + 1)
					.reduce((sum, i) => sum + target.countEmptySlot(i), 0)
			);
			/*if (player.countMark("dcsbfengmin") > player.getDamagedHp()) {
				player.tempBanSkill("dcsbfengmin");
			}*/
		},
		//intro: { content: "本局游戏已发动过#次此技能" },
	},
	dcsbzhiwang: {
		audio: 2,
		trigger: { player: "phaseJieshuBegin" },
		forced: true,
		async content(event, trigger, player) {
			await player.discardPlayerCard("e", player, player.countCards("e"), true);
			if (
				player.hasHistory("lose", evt => {
					return evt.type === "discard" && evt.getParent(3) === event && evt?.es?.length;
				})
			) {
				const cards = Array.from(ui.discardPile.childNodes).filter(
					card =>
						get.is.damageCard(card) &&
						game.hasPlayer(current => {
							return current !== player && current.hasUseTarget(card, true);
						})
				);
				if (!cards?.length) {
					return;
				}
				const result = await player
					.chooseButtonTarget({
						createDialog: ["质亡：令一名其他角色使用一张牌", cards],
						forced: true,
						filterTarget(card, player, target) {
							if (player === target) {
								return false;
							}
							const buttons = ui.selected.buttons;
							return buttons?.length && target.hasUseTarget(buttons[0].link, true);
						},
						ai1(button) {
							let max = 0;
							game.filterPlayer(current => {
								if (current === player || !current.hasUseTarget(button.link, true)) {
									return false;
								}
								max = Math.max(max, current.getUseValue(button.link, true));
							});
							return max;
						},
						ai2(target) {
							const buttons = ui.selected.buttons;
							if (!buttons?.length) {
								return 0;
							}
							return target.getUseValue(buttons[0].link, true);
						},
					})
					.forResult();
				if (result?.bool) {
					const {
						links: [card],
						targets: [target],
					} = result;
					target.addTempSkill("dcsbzhiwang_nosource");
					const map = target.getStorage("dcsbzhiwang_nosource", new Map());
					map.set(player, card);
					target.setStorage("dcsbzhiwang_nosource", map);
					if (target.hasUseTarget(card, true)) {
						await target.chooseUseTarget(card, true, false).set("oncard", (card, target) => {
							const map = target.getStorage("dcsbzhiwang_nosource", new Map());
							map.forEach((cardx, player) => {
								if (card.cards?.includes(cardx)) {
									map.set(player, card);
								}
							});
							target.setStorage("dcsbzhiwang_nosource", map);
						});
					}
				}
			}
		},
		subSkill: {
			nosource: {
				charlotte: true,
				onremove: true,
				trigger: {
					source: "damageBefore",
				},
				silent: true,
				filter(event, player) {
					const list = player.getStorage("dcsbzhiwang_nosource", new Map());
					const card = list.get(event.player);
					return event.source && card && get.autoViewAs(card) === event.card;
				},
				async content(event, trigger, player) {
					delete trigger.source;
				},
			},
		},
	},
};

export const translate = {
	dc_sb_caoang: "新杀谋曹昂",
	dc_sb_caoang_prefix: "新杀谋",
	dcsbfengmin: "丰愍",
	dcsbfengmin_info: "锁定技，每回合限一次，一名角色失去装备区的牌后，你摸等同于其装备区空缺装备栏数的牌。",
	dcsbzhiwang: "质亡",
	dcsbzhiwang_info: "锁定技，结束阶段，你弃置装备区里的所有牌。若你以此法弃置了牌，选择弃牌堆里的一张伤害牌并令一名其他角色使用之（此牌对你造成的伤害视为无来源）。",
	"#dcsbfengmin1": "今至绝地，何存偷生之心。",
	"#dcsbfengmin2": "我曹子脩，岂是贪生怕死之人！",
	"#dcsbzhiwang1": "宁为玉碎，不为瓦全！",
	"#dcsbzhiwang2": "生义相左，唯舍生而取忠孝！",
	"#dc_sb_caoang:die": "青草明年绿，王孙不再归。",
};

export const characterTitle = {
	dc_sb_caoang: "两全忠孝",
};

export const rank = "bp";

export const rarity = "epic";
