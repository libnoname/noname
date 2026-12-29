import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	tangtang: {
		sex: "female",
		group: "qun",
		hp: 3,
		skills: ["zexing", "ttzhiyi"],
	},
};

export const skill = {
	// 唐棠：by weiqiaocode
	zexing: {
		audio: 2,
		enable: "phaseUse",
		usable: 1,
		position: "he",
		selectCard: 1,
		filterCard: true,
		discard: false,
		lose: false,
		delay: false,
		filter(event, player) {
			return player.countCards("he") > 0 && game.hasPlayer(target => lib.skill.zexing.filterTarget(null, player, target));
		},
		filterTarget(card, player, target) {
			return target !== player && target.isIn() && !player.getStorage("zexing_refused").includes(target);
		},
		gainable(player, target, suit) {
			return target.getCards("h", card => get.suit(card, target) !== suit && lib.filter.canBeGained(card, player, target));
		},
		attitudeWeight(viewer, target) {
			return viewer === target ? 1 : Math.max(-1, Math.min(1, get.attitude(viewer, target) / 5));
		},
		pickValue(source, target, card) {
			const relation = lib.skill.zexing.attitudeWeight(source, target);
			return get.value(card, source) - relation * get.value(card, target) * 0.6;
		},
		async content(event, trigger, player) {
			let shown = event.cards[0],
				target = event.target;
			while (player.isIn() && target?.isIn()) {
				if (get.owner(shown) !== player || !["h", "e"].includes(get.position(shown))) break;
				const suit = get.suit(shown, player);
				await player.showCards([shown], "择行");
				if (!player.isIn() || !target.isIn()) break;
				const canExchange = lib.skill.zexing.gainable(player, target, suit).length >= 2;
				const choice = await target
					.chooseButton(
						[
							"择行：请选择一项",
							[
								[
									["exchange", "其观看你的手牌并获得两张与展示牌花色不同的牌，然后你获得展示牌"],
									["loseHp", "失去1点体力，其可沿用展示牌重新选择其他角色"],
								],
								"textbutton",
							],
						],
						true
					)
					.set("canExchange", canExchange)
					.set("zexingSource", player)
					.set("zexingShown", shown)
					.set("zexingSuit", suit)
					.set("filterButton", button => button.link !== "exchange" || get.event().canExchange)
					.set("ai", button => {
						const evt = get.event();
						const target = get.player();
						const source = evt.zexingSource;
						const shown = evt.zexingShown;
						const skill = lib.skill.zexing;
						const cards = skill.gainable(source, target, evt.zexingSuit);
						let value;
						if (button.link === "exchange") {
							if (cards.length < 2) return 0;
							const picked = cards
								.slice()
								.sort((a, b) => skill.pickValue(source, target, b) - skill.pickValue(source, target, a))
								.slice(0, 2);
							const loss = picked.reduce((sum, card) => sum + get.value(card, target), 0);
							const sourceGain = picked.reduce((sum, card) => sum + get.value(card, source), 0) - get.value(shown, source);
							let zhiyiValue = 0;
							if (source.hasSkill("ttzhiyi") && (source.getStat("triggerSkill").ttzhiyi || 0) < 1) {
								const colors = [...new Set(picked.map(card => get.color(card, false)).filter(color => ["red", "black"].includes(color)))];
								const shownColor = get.color(shown, source);
								const shownInHand = get.position(shown) === "h";
								// 展示牌仍在手中时，其他未知手牌仅按数量估计颜色匹配率。
								const unknown = Math.max(0, source.countCards("h") - (shownInHand ? 1 : 0));
								const first = shownInHand && colors.includes(shownColor) ? 1 : colors.length === 2 ? (unknown > 0 ? 1 : 0) : colors.length === 1 ? 1 - Math.pow(0.5, unknown) : 0;
								const second = ["red", "black"].includes(shownColor) ? (colors.includes(shownColor) ? 1 : 1 - Math.pow(0.5, unknown)) : 0;
								const probability = first + (1 - first) * second;
								let best = null,
									bestEffect = 0;
								for (const current of game.filterPlayer()) {
									const effect = get.effect(current, { name: "draw" }, source, source);
									if (effect > bestEffect) {
										bestEffect = effect;
										best = current;
									}
								}
								zhiyiValue = best ? probability * 4 * skill.attitudeWeight(target, best) : 0;
							}
							value = get.value(shown, target) - loss + 0.6 * skill.attitudeWeight(target, source) * sourceGain + zhiyiValue;
						} else {
							const hpCost = target.hp <= 1 ? 100 : target.hp === 2 ? 16 : target.hp === 3 ? 9 : 6;
							const effect = get.effect(target, { name: "losehp" }, target, target);
							// 仅评估失去体力，不将受伤触发的卖血收益计入。
							value = effect === 0 ? 0 : effect > 0 ? Math.min(8, effect) : -hpCost;
							if (target.hp <= 1) value = Math.min(value, -hpCost);
							if (source.countCards("he") > 0) {
								const options = game
									.filterPlayer()
									.filter(current => current !== target && skill.filterTarget(null, source, current))
									.map(current => {
										// 后续角色仅使用公开体力和手牌数量进行估计。
										const hpRisk = current.hp <= 1 ? 18 : current.hp === 2 ? 10 : 6;
										const harm = current.countCards("h") < 2 ? hpRisk : Math.min(hpRisk, 6);
										return {
											sourceValue: -skill.attitudeWeight(source, current) * harm,
											viewerValue: -skill.attitudeWeight(target, current) * harm,
										};
									})
									.filter(option => option.sourceValue > 0)
									.sort((a, b) => b.sourceValue - a.sourceValue);
								// 后续两名候选目标分别赋予 0.65 和 0.2 权重。
								value += Math.max(-12, Math.min(12, (options[0]?.viewerValue || 0) * 0.65 + (options[1]?.viewerValue || 0) * 0.2));
							}
						}
						return 1 / (1 + Math.exp(-Math.max(-100, Math.min(100, value)) / 8));
					})
					.forResult();
				if (!choice.bool) break;
				// 记录本回合已选择的目标，两个选项均计入。
				player.addTempSkill("zexing_refused", "phaseAfter");
				player.markAuto("zexing_refused", [target]);
				if (choice.links[0] === "exchange") {
					const allowed = lib.skill.zexing.gainable(player, target, suit);
					const result = await player
						.chooseButton(["择行：观看其手牌，选择两张牌获得", target.getCards("h")], 2, true)
						.set("allowed", allowed)
						.set("zexingSource", player)
						.set("zexingTarget", target)
						.set("filterButton", button => get.event().allowed.includes(button.link))
						.set("ai", button => {
							const evt = get.event();
							return 30 + lib.skill.zexing.pickValue(evt.zexingSource, evt.zexingTarget, button.link);
						})
						.forResult();
					if (result.bool) {
						// 等待获得牌及知意结算完毕，再交出展示牌。
						await player.gain(result.links, target, "giveAuto");
						if (player.isIn() && target.isIn() && get.owner(shown) === player && ["h", "e"].includes(get.position(shown))) {
							await player.give(shown, target);
						}
					}
					break;
				}
				await target.loseHp();
				if (!player.isIn() || !lib.skill.zexing.filter(event, player)) break;
				if (get.owner(shown) !== player || !["h", "e"].includes(get.position(shown))) break;
				// 选项二沿用最初展示的牌，仅重新选择目标。
				const next = await player
					.chooseTarget("择行：沿用展示牌，可重新选择一名其他角色", lib.skill.zexing.filterTarget)
					.set("ai", target => -get.attitude(get.player(), target))
					.forResult();
				if (!next.bool) break;
				target = next.targets[0];
			}
		},
		check: card => 6 - get.value(card),
		ai: { order: 7, result: { target: -1 } },
		subSkill: {
			refused: { charlotte: true, onremove: true },
		},
	},
	ttzhiyi: {
		audio: 2,
		trigger: { global: ["gainAfter", "loseAsyncAfter"] },
		usable: 1,
		filter(event, player) {
			// 多人获得事件由 loseAsync 汇总，避免其子 gain 事件重复触发。
			if (event.name === "gain" && event.getParent().name === "loseAsync") return false;
			const own = event.getg(player) || [];
			const lost = event.getl(player)?.cards2 || [];
			const cards = own.slice();
			for (const target of game.filterPlayer()) {
				if (target === player) continue;
				for (const card of event.getg(target) || []) {
					if (lost.includes(card) && !cards.includes(card)) cards.push(card);
				}
			}
			const colors = cards.map(card => get.color(card, false)).filter(color => color === "red" || color === "black");
			return colors.length > 0 && player.hasCard(card => !cards.includes(card) && colors.includes(get.color(card, player)), "h");
		},
		async cost(event, trigger, player) {
			event.result = await player
				.chooseTarget(get.prompt("ttzhiyi"), "令一名角色摸一张牌", (card, player, target) => target.isIn())
				.set("ai", target => get.effect(target, { name: "draw" }, get.player(), get.player()))
				.forResult();
		},
		async content(event, trigger, player) {
			if (event.targets[0].isIn()) await event.targets[0].draw();
		},
	},
	// OL孙寒华 by WeiqiaoCode
	ol_cailian_skill: {
		equipSkill: true,
		forced: true,
		trigger: {
			source: "damageBegin1",
			global: "recoverBegin",
		},
		filter(event, player) {
			if (event.name === "damage") {
				return !player.getRoundHistory("sourceDamage", evt => evt.num > 0).length;
			}
			return event.source === player && event.num > 0 && game.getRoundHistory("everything", evt => evt.name === "recover" && evt.source === player && evt.num > 0)[0] === event;
		},
		async content(event, trigger, player) {
			trigger.num++;
		},
		mod: {
			ignoredHandcard(card, player) {
				const cailian = player.getCards("e", cardx => cardx.name === "ol_cailian")[0];
				if (!cailian) return;
				const suit = get.suit(cailian, player);
				if (lib.suit.includes(suit) && get.suit(card, player) === suit) return true;
			},
			cardDiscardable(card, player, name) {
				if (name !== "phaseDiscard") return;
				const cailian = player.getCards("e", cardx => cardx.name === "ol_cailian")[0];
				if (!cailian) return;
				const suit = get.suit(cailian, player);
				if (lib.suit.includes(suit) && get.suit(card, player) === suit) return false;
			},
		},
	},
};

export const translate = {
	tangtang: "唐棠",
	zexing: "择行",
	zexing_info: "出牌阶段限一次，你可展示一张牌并选择一名其他角色，令其选择一项：1.你观看其手牌并获得两张与展示牌花色不同的牌，然后其获得展示牌；2.其失去1点体力，然后你可重新选择一名其他角色并重复此流程（本回合每名角色限一次）。",
	ttzhiyi: "知意",
	ttzhiyi_info: "每回合限一次，当你获得牌后或其他角色获得你的牌后，若你手牌中有其他此颜色的牌，你可令一名角色摸一张牌。",
	ol_cailian_skill: "彩莲",
	ol_cailian_skill_info: "锁定技，你每轮首次造成的伤害与回复+1，且你与此牌花色相同的手牌不计入手牌上限。",
	"#zexing1": "荒山也出贵女，宦家何不可择良人？",
	"#zexing2": "姻缘契定于己心，安能委诸媒妁。",
	"#ttzhiyi1": "君心自系天下，然惜君劳苦者，唯妾一人。",
	"#ttzhiyi2": "庙堂风波起，阖归此户，自有清安。",
	"#tangtang:die": "院中棠华，不复四时荣盛。",
};

export const characterTitle = {
	tangtang: "伊侍佐佑",
};

export const rank = "am";

export const rarity = "rare";
