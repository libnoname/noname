import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	dc_jiangwan: {
		sex: "male",
		group: "shu",
		hp: 4,
		skills: ["dcfangzheng", "dcjuzhen"],
	},
};

export const skill = {
	//蒋琬
	dcfangzheng: {
		audio: 2,
		trigger: { player: ["phaseZhunbeiBegin", "phaseJieshuBegin"] },
		filter(event, player) {
			return (
				player
					.getCards("h")
					.map(card => get.suit(card))
					.unique().length %
					2 ==
				0
			);
		},
		frequent: true,
		async cost(event, trigger, player) {
			if (trigger.name == "phaseZhunbei") {
				event.result = await player
					.chooseBool({
						prompt: get.prompt(event.skill),
						prompt2: "观看牌堆顶四张牌并以任意顺序置于牌堆顶或牌堆底",
						ai: () => true,
						frequentSkill: event.skill,
					})
					.forResult();
			} else {
				event.result = { bool: true };
			}
		},
		async content(event, trigger, player) {
			if (trigger.name == "phaseZhunbei") {
				await player.chooseToGuanxing(4);
			} else {
				const cards = [];
				const numbers = Array.from(ui.discardPile.childNodes).map(card => get.number(card));
				if (!numbers.length) return;
				const max = Math.max(...numbers),
					min = Math.min(...numbers);
				[max, min].forEach(num => {
					const card = get.discardPile(card => get.number(card) == num && !cards.includes(card), "random");
					if (card) cards.push(card);
				});
				if (cards.length) {
					await player.gain({ cards, animate: "gain2" });
				}
			}
		},
		init(player, skill) {
			player.addSkill(skill + "_mark");
		},
		onremove(player, skill) {
			player.removeSkill(skill + "_mark");
		},
		group: "dcfangzheng_draw",
		subSkill: {
			//孩子们，这是我的极限了，看谁能优化一下下
			mark: {
				charlotte: true,
				init(player, skill) {
					if (player.isPhaseUsing() && player.countCards("h") % 2 == 0 && !player.getStorage(skill).includes(player.countCards("h"))) {
						player.addTip(skill, "方整 可摸牌");
					}
				},
				onremove(player, skill) {
					player.removeStorage(skill, true);
					player.removeTip(skill);
				},
				intro: { content: "本阶段已触发数字：$" },
				trigger: {
					player: ["phaseUseBefore", "phaseUseAfter", "loseAfter", "useCardBefore"],
					global: ["loseAsyncAfter", "addJudgeAfter", "equipAfter", "gainAfter", "addToExpansionAfter"],
				},
				silent: true,
				firstDo: true,
				filter(event, player, name) {
					if (name == "phaseUseAfter") return true;
					else if (name == "phaseUseBefore") return player.countCards("h") % 2 == 0;
					else if (!player.isPhaseUsing()) return false;
					else if (event.name == "useCard") return !player.getStorage("dcfangzheng_mark").includes(player.countCards("h"));
					return event.getl?.(player)?.cards2?.length || event.getg?.(player)?.length;
				},
				async content(event, trigger, player) {
					const bool1 = player.countCards("h") % 2 == 0,
						bool2 = !player.getStorage(event.name).includes(player.countCards("h"));
					if (event.triggername == "phaseUseAfter") {
						get.info(event.name).onremove(player, event.name);
					} else if (event.triggername == "phaseUseBefore") {
						player.addTip(event.name, "方整 可摸牌");
					} else if (trigger.name == "useCard") {
						trigger.set("dcfangzheng", player.countCards("h"));
					} else {
						if (bool1 && bool2) {
							player.addTip(event.name, "方整 可摸牌");
						} else {
							player.removeTip(event.name);
						}
					}
				},
			},
			draw: {
				audio: "dcfangzheng",
				trigger: { player: "useCard" },
				filter(event, player) {
					if (!player.isPhaseUsing()) return false;
					const num = event.dcfangzheng;
					return typeof num == "number" && num % 2 == 0 && !player.getStorage("dcfangzheng_mark").includes(num);
				},
				async cost(event, trigger, player) {
					event.result = await player
						.chooseTarget({
							prompt: get.prompt(event.skill),
							prompt2: "令至多两名角色各摸两张牌",
							selectTarget: [1, 2],
							ai: target => get.effect(target, { name: "draw" }, get.player(), get.player()),
						})
						.forResult();
				},
				async content(event, trigger, player) {
					const num = trigger.dcfangzheng;
					player.markAuto("dcfangzheng_mark", [num]);
					const { targets } = event;
					await game.doAsyncInOrder(targets.sortBySeat(), async target => {
						target.addTempSkill("dcfangzheng_tag");
						await target.draw({ num: 2, nodelay: true, gaintag: ["dcfangzheng_tag"] });
					});
				},
			},
			tag: {
				charlotte: true,
				onremove(player, skill) {
					player.removeGaintag(skill);
				},
				mod: {
					ignoredHandcard(card, player) {
						if (card.hasGaintag("dcfangzheng_tag")) {
							return true;
						}
					},
					cardDiscardable(card, player, name) {
						if (name == "phaseDiscard" && card.hasGaintag("dcfangzheng_tag")) {
							return false;
						}
					},
				},
			},
		},
	},
	dcjuzhen: {
		audio: 2,
		trigger: { global: "useCardAfter" },
		filter(event, player) {
			if (player == _status.currentPhase || player == event.player || player.countCards("h") < player.getHp()) return false;
			if (!event.targets?.includes(player)) return false;
			if (!["basic", "trick"].includes(get.type(event.card))) return false;
			return player.hasCards("he");
		},
		async cost(event, trigger, player) {
			event.result = await player
				.chooseCard({
					prompt: get.prompt(event.skill),
					prompt2: `将一张手牌当${trigger.card.nature ? get.translation(trigger.card.nature) : ""}【${get.translation(trigger.card.name)}】对${get.translation(trigger.player)}使用`,
					position: "h",
					filterCard(card, player) {
						const trigger = get.event().triggerx;
						const cardx = get.autoViewAs({ name: trigger.card.name, nature: trigger.card.nature, cards: [card] }, [card]);
						const info = get.info(cardx);
						if (info.multicheck && !info.multicheck(cardx, player)) return false;
						if (!lib.filter.cardEnabled(cardx, player)) return false;
						const mod2 = game.checkMod(card, player, "unchanged", "cardEnabled2", player);
						if (mod2 !== "unchanged" && !mod2) return false;
						return lib.filter.targetEnabled2(cardx, player, trigger.player);
					},
					ai: card => {
						const player = get.player();
						const triggerx = get.event().triggerx;
						const cardx = get.autoViewAs({ name: triggerx.card.name, nature: triggerx.card.nature, cards: [card] }, [card]);
						return get.effect(triggerx.player, cardx, player, player);
					},
				})
				.set("triggerx", trigger)
				.forResult();
		},
		logTarget: "player",
		async content(event, trigger, player) {
			const {
				cards,
				targets: [target],
			} = event;
			const card = get.autoViewAs({ name: trigger.card.name, nature: trigger.card.nature, cards }, cards);
			if (!lib.filter.targetEnabled2(card, player, target)) return;
			const next = player.useCard({ card, cards, targets: [target], addCount: false });
			player
				.when({ global: "changeHpAfter" })
				.filter(evt => evt.player == target && next == evt.getParent("useCard"))
				.step(async () => await player.recover());
			await next;
		},
	},
};

export const translate = {
	dc_jiangwan: "新杀蒋琬",
	dc_jiangwan_prefix: "新杀",
	dcfangzheng: "方整",
	dcfangzheng_info: "准备/结束阶段，若你手牌中的花色数为偶数，你可观看牌堆顶四张牌并以任意顺序置于牌堆顶或牌堆底/你随机获得弃牌堆中点数最大和最小的牌各一张。出牌阶段每个数字限一次，若你的手牌数为偶数，你使用下一张牌时可令至多两名角色各摸两张牌且这些牌本回合不计入手牌上限。",
	dcjuzhen: "举阵",
	dcjuzhen_info: "你的回合外，其他角色对你使用的基本牌或普通锦囊牌结算完成后，若你的手牌数不小于体力值，你可以将一张手牌当做此牌对该角色使用。若其体力值因此发生变化，你回复1点体力。",
	"#dcfangzheng1": "己身不端，何以正人？",
	"#dcfangzheng2": "一身系众望，不敢以私动公。",
	"#dcjuzhen1": "敛兵聚谷，使敌野无所掠，彼疲而我逸。",
	"#dcjuzhen2": "贼魏举兵而来，我何不可吞之？",
	"#dc_jiangwan:die": "咳咳，病体沉疴，难堪社稷之重……",
};

export const characterTitle = {
	dc_jiangwan: "社稷之器",
};

export const rank = "ap";

export const rarity = "legend";
