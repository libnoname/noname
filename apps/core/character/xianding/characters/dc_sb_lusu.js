import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	dc_sb_lusu: {
		sex: "male",
		group: "wu",
		hp: 3,
		skills: ["dcsbmingshi", "dcsbmengmou"],
	},
};

export const skill = {
	//鲁肃
	dcsbmingshi: {
		audio: 2,
		audioname: ["dc_sb_lusu_shadow"],
		trigger: { player: "phaseDrawEnd" },
		frequent: true,
		async content(event, trigger, player) {
			await player.draw({ num: 2 });
			if (player.countCards("h") < 3 || !game.hasPlayer(current => player !== current)) {
				return;
			}
			const result = await player
				.chooseCardTarget({
					prompt: "明势：请展示三张手牌并令一名其他角色选择获得其中的一张牌",
					filterTarget: lib.filter.notMe,
					filterCard: true,
					selectCard: 3,
					position: "h",
					forced: true,
					ai1(card) {
						return -get.value(card);
					},
					ai2(target) {
						const player = _status.event.player;
						if (player.hasSkill("dcsbmengmou") && !get.is.blocked("dcsbmengmou", player) && player.storage.dcsbmengmou && get.attitude(player, target) < 0) {
							return get.effect(target, { name: "losehp" }, player, player);
						}
						return get.attitude(player, target);
					},
				})
				.forResult();
			if (!result?.bool || !result.targets?.length) {
				return;
			}
			const target = result.targets[0];
			const cards = result.cards;
			await player.showCards(cards, `${get.translation(player)}发动了【明势】`);
			const result2 = await target
				.chooseButton(["明势：请获得其中一张牌", cards], true)
				.set("ai", button => get.value(button.link))
				.set("source", player)
				.forResult();
			if (result2?.bool) {
				const card = result2.links[0];
				if (lib.filter.canBeGained(card, player, target)) {
					await target.gain({ cards: [card], giver: player, animate: "giveAuto" });
				} else {
					game.log("但", card, "不能被", player, "获得！");
				}
			}
			if (!player.isMaxHandcard()) {
				await player.draw({ num: 2 });
			}
		},
	},
	dcsbmengmou: {
		mark: true,
		marktext: "☯",
		zhuanhuanji(player, skill) {
			player.storage[skill] = !player.storage[skill];
			player.changeSkin({ characterName: "dc_sb_lusu" }, `dc_sb_lusu${player.storage[skill] ? "_shadow" : ""}`);
		},
		intro: {
			content(storage) {
				if (!storage) {
					return "每回合限一次，当你得到其他角色的牌后，或其他角色得到你的牌后，你可以令该角色使用至多X张【杀】，且其每以此法造成1点伤害，你与其回复1点体力。（X为你的体力上限）";
				}
				return "每回合限一次，当你得到其他角色的牌后，或其他角色得到你的牌后，你可令该角色打出至多X张【杀】，然后其失去Y点体力。（X为你的体力上限，Y为X-其打出【杀】数）";
			},
		},
		audio: 2,
		audioname: ["dc_sb_lusu_shadow"],
		trigger: { global: ["gainAfter", "loseAsyncAfter"] },
		filter(event, player) {
			if (typeof player.maxHp !== "number" || player.maxHp <= 0) {
				return false;
			}
			if (event.name === "loseAsync" && event.type !== "gain") {
				return false;
			}
			if (player.getStorage("dcsbmengmou_used").includes(player.storage.dcsbmengmou ? "yin" : "yang")) {
				return false;
			}
			const cards1 = event.getl?.(player)?.cards2;
			const cards2 = event.getg?.(player);
			return (
				game.hasPlayer(current => {
					if (current === player) {
						return false;
					}
					const cardsx = event.getg?.(current);
					return cardsx?.some(i => cards1?.includes(i));
				}) ||
				game.hasPlayer(current => {
					if (current === player) {
						return false;
					}
					const cardsx = event.getl?.(current)?.cards2;
					return cards2?.some(i => cardsx?.includes(i));
				})
			);
		},
		direct: true,
		async content(event, trigger, player) {
			const storage = player.storage.dcsbmengmou;
			player.addTempSkill("dcsbmengmou_effect", "dcsbmengmouAfter");
			const targets = [];
			let num = player.maxHp;
			const cards1 = trigger.getl?.(player)?.cards2;
			const cards2 = trigger.getg?.(player);
			targets.addArray(
				game.filterPlayer(current => {
					if (current === player) {
						return false;
					}
					const cardsx = trigger.getg?.(current);
					return cardsx?.some(i => cards1?.includes(i));
				})
			);
			targets.addArray(
				game.filterPlayer(current => {
					if (current === player) {
						return false;
					}
					const cardsx = trigger.getl?.(current)?.cards2;
					return cards2?.some(i => cardsx?.includes(i));
				})
			);
			targets.sortBySeat();
			const check_true = (player, target) => {
				if (get.attitude(player, target) > 0) {
					if (
						target.countCards("hs", card => {
							if (get.name(card) !== "sha") {
								return false;
							}
							return target.hasValueTarget(card);
						})
					) {
						return 4;
					}
					return 0.5;
				}
				if (get.attitude(player, target) < 0) {
					if (
						!target.countCards("hs", card => {
							if (get.name(card) !== "sha") {
								return false;
							}
							return target.hasValueTarget(card);
						})
					) {
						if (
							target.countCards("hs", card => {
								if (get.name(card) !== "sha") {
									return false;
								}
								return target.hasUseTarget(card);
							})
						) {
							return -3;
						}
						return -1;
					}
					return 0;
				}
				return 0;
			};
			const check_false = (player, target) => {
				if (get.attitude(player, target) < 0) {
					return get.effect(target, { name: "losehp" }, player, player);
				}
				return 0;
			};
			let result;
			let target;
			if (targets.length === 1) {
				target = targets[0];
				let str;
				if (storage) {
					str = `令${get.translation(target)}打出至多${get.cnNumber(num)}张【杀】，然后其失去Y点体力。（Y为${num}-其打出【杀】数）`;
				} else {
					str = `令${get.translation(target)}使用至多${get.cnNumber(num)}张【杀】，其每以此法造成1点伤害，你与其回复1点体力`;
				}
				result = await player
					.chooseBool(get.prompt("dcsbmengmou", target), str)
					.set("choice", (storage ? check_false(player, target) : check_true(player, target)) > 0)
					.forResult();
			} else {
				result = await player
					.chooseTarget(get.prompt("dcsbmengmou"), lib.skill.dcsbmengmou.intro.content(storage), (card, player, target) => _status.event.targets.includes(target))
					.set("ai", target => {
						return _status.event.check(_status.event.player, target);
					})
					.set("targets", targets)
					.set("check", storage ? check_false : check_true)
					.set("ainmate", false)
					.forResult();
			}
			if (result.bool) {
				if (!target) {
					target = result.targets[0];
				}
				await player.logSkill("dcsbmengmou", target);
				player.addTempSkill("dcsbmengmou_used");
				player.markAuto("dcsbmengmou_used", [storage ? "yin" : "yang"]);
				player.changeZhuanhuanji("dcsbmengmou");
				while (num > 0) {
					num--;
					let result2;
					if (storage) {
						result2 = await target
							.chooseToRespond((card, player) => {
								return get.name(card) === "sha";
							})
							.set("ai", card => {
								return 1 + Math.random();
							})
							.set("prompt", "盟谋：是否打出一张【杀】？")
							.set("prompt2", `当前进度:${3 - num}/3`)
							.forResult();
					} else {
						result2 = await target
							.chooseToUse(card => {
								if (!lib.filter.cardEnabled(card, _status.event.player, _status.event)) {
									return false;
								}
								return get.name(card) === "sha";
							})
							.set("prompt", "盟谋：是否使用一张【杀】？")
							.set("prompt2", `当前进度:${3 - num}/3`)
							.forResult();
					}
					if (!result2.bool) {
						if (storage) {
							target.popup("杯具");
							await target.loseHp(num + 1);
						}
						break;
					}
				}
			}
		},
		group: "dcsbmengmou_change",
		subSkill: {
			effect: {
				charlotte: true,
				trigger: { global: "damageSource" },
				filter(event, player) {
					if (!event.source || event.getParent().type !== "card") {
						return false;
					}
					if (event.source.isHealthy() || event.card.name !== "sha") {
						return false;
					}
					return event.getParent(4).name === "dcsbmengmou" && event.getParent(4).player === player;
				},
				forced: true,
				popup: false,
				firstDo: true,
				async content(event, trigger, player) {
					await player.recover(trigger.num);
					await trigger.source.recover(trigger.num);
				},
			},
			used: { charlotte: true, onremove: true },
			change: {
				audio: "dcsbmengmou",
				audioname: ["dc_sb_lusu_shadow"],
				trigger: {
					global: "phaseBefore",
					player: "enterGame",
				},
				filter(event, player) {
					return event.name !== "phase" || game.phaseNumber === 0;
				},
				prompt2(event, player) {
					return `切换【盟谋】为状态${player.storage.dcsbmengmou ? "阳" : "阴"}`;
				},
				check: () => Math.random() > 0.5,
				async content(event, trigger, player) {
					player.changeZhuanhuanji("dcsbmengmou");
				},
			},
		},
	},
};

export const translate = {
	dc_sb_lusu: "新杀谋鲁肃",
	dc_sb_lusu_prefix: "新杀谋",
	dcsbmingshi: "明势",
	dcsbmingshi_info: "摸牌阶段结束时，你可以摸两张牌，然后你展示三张手牌并令一名其他角色选择获得其中的一张牌，若你手牌数不为全场最多，你再摸两张牌。",
	dcsbmengmou: "盟谋",
	dcsbmengmou_info: "转换技。①游戏开始时，你可以转换此技能状态；②每回合每项各限一次，当你得到其他角色的牌后，或其他角色得到你的牌后：阳，你可以令该角色使用至多X张【杀】，且其每以此法造成1点伤害，你与其回复1点体力；阴，你可令该角色打出至多X张【杀】，然后其失去Y点体力。（X为你的体力上限，Y为X-其打出【杀】数）。",
	"#dcsbmingshi1": "联刘以抗曹，此可行之大势。",
	"#dcsbmingshi2": "强敌在北，唯协力可御之。",
	"#dcsbmengmou1": "南北同仇，请皇叔移驾江东，共观花火。",
	"#dcsbmengmou2": "孙刘一家，慕英雄之意，忾窃汉之敌。",
	"#dc_sb_lusu:die": "虎可为之用，亦可为之伤……",
	"#dcsbmingshi_dc_sb_lusu_shadow1": "今天下春秋已定，君不见南北沟壑乎？",
	"#dcsbmingshi_dc_sb_lusu_shadow2": "善谋者借势而为，其化万物为己用。",
	"#dcsbmengmou_dc_sb_lusu_shadow1": "合左抑右，定两家之盟。",
	"#dcsbmengmou_dc_sb_lusu_shadow2": "求同存异，邀英雄问鼎。",
	"#dc_sb_lusu_shadow:die": "青龙已巢，以何驱之？",
};

export const dynamicTranslate = {
	dcsbmengmou(player) {
		const bool = player.storage.dcsbmengmou;
		let yang = "你可以令该角色使用至多X张【杀】，且其每以此法造成1点伤害，你与其回复1点体力",
			yin = "你可令该角色打出至多X张【杀】，然后其失去Y点体力";
		if (bool) {
			yin = `<span class='bluetext'>${yin}</span>`;
		} else {
			yang = `<span class='firetext'>${yang}</span>`;
		}
		let start = "转换技。①游戏开始时，你可以转换此技能状态；②每回合每项各限一次，当你得到其他角色的牌后，或其他角色得到你的牌后：",
			end = "（X为你的体力上限，Y为X-其打出【杀】数）。";
		return `${start}阳：${yang}；阴：${yin}${end}`;
	},
};

export const characterTitle = {
	dc_sb_lusu: "鸿谋翼远",
};

export const rank = "b";

export const rarity = "rare";
