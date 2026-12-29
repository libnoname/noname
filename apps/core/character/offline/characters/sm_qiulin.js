import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	sm_qiulin: {
		sex: "female",
		group: "wei",
		hp: 3,
		skills: ["sm_hualiu", "sm_dianteng", "qiulin_jipao"],
		names: "null|null",
	},
};

export const skill = {
	sm_hualiu: {
		audio: 2,
		trigger: {
			player: "phaseDrawBegin2",
		},
		filter(event, player) {
			return !event.numFixed;
		},
		forced: true,
		async content(event, trigger, player) {
			trigger.num += Math.max(1, player.countMark("qiulin_jipao"));
		},
		mod: {
			globalTo(from, to, distance) {
				return distance + Math.max(1, to.countMark("qiulin_jipao"));
			},
			maxHandcard(player, num) {
				return num + Math.max(1, player.countMark("qiulin_jipao"));
			},
		},
	},
	sm_dianteng: {
		audio: 2,
		trigger: {
			global: "damageSource",
		},
		usable: 1,
		filter(event, player) {
			if (!player.countMark("qiulin_jipao")) {
				return false;
			}
			return event.source?.isIn() && event.source !== player;
		},
		check(event, player) {
			return get.attitude(player, event.source) > 0;
		},
		logTarget: "source",
		async content(event, trigger, player) {
			player.removeMark("qiulin_jipao", 1, false);
			game.log(player, "消耗了1点", "<span style='color: #42f0f6'>速度</span>");
			const selected = [];
			const target = trigger.source;
			const list = [
				["draw", "摸两张牌"],
				["recover", "回复1点体力"],
				["useCard", "使用一张牌"],
				["recast", "重铸两张牌"],
			];
			let other = false;
			while (selected.length < list.length) {
				let type;
				if (other) {
					type = list.find(info => !selected.includes(info[0]))?.[0];
				} else {
					const canSelect = list
						.map(info => info[0])
						.filter(name => {
							if (selected.includes(name)) {
								return false;
							}
							if (name === "recover") {
								return target.isDamaged();
							}
							if (name === "useCard") {
								return target.countCards("hs", card => target.hasUseTarget(card));
							}
							if (name === "recast") {
								return target.countCards("he") > 1;
							}
							return true;
						});
					const result = await target
						.chooseButton({
							createDialog: [`典滕：选择至多两项（${selected.length + 1}/2）`, [list, "textbutton"]],
							filterButton: button => get.event().canSelect.includes(button.link),
							ai: button => {
								const player = get.player();
								switch (button.link) {
									case "draw": {
										return 2;
									}
									case "recover": {
										return get.recoverEffect(player);
									}
									case "useCard": {
										const getE = card => player.getUseValue(card);
										return getE(player.getCards("hs").maxBy(getE));
									}
								}
								return 0.6;
							},
						})
						.set("canSelect", canSelect)
						.forResult();
					if (result?.bool && result.links?.length) {
						type = result.links[0];
					} else {
						other = true;
						continue;
					}
				}
				if (!type) {
					break;
				}
				selected.add(type);
				const user = other ? player : target;
				switch (type) {
					case "draw": {
						await user.draw(2);
						break;
					}
					case "recover": {
						await user.recover();
						break;
					}
					case "recast": {
						if (user.countCards("he", lib.filter.cardRecastable) > 1) {
							const result = await user
								.chooseCard({
									position: "he",
									selectCard: 2,
									filterCard: lib.filter.cardRecastable,
									forced: true,
									prompt: "典滕：重铸两张牌",
									ai: card => 7 - get.value(card),
								})
								.forResult();
							if (result?.bool && result.cards?.length) {
								await user.recast(result.cards);
							}
						}
						break;
					}
					default: {
						await user.chooseToUse({
							filterCard(card, player, event) {
								if (get.itemtype(card) !== "card") {
									return false;
								}
								return lib.filter.filterCard.call(this, card, player, event);
							},
							prompt: "典滕：使用一张牌",
							addCount: false,
						});
						break;
					}
				}
				if (selected.length > 1) {
					other = true;
				}
			}
		},
		ai: {
			expose: 0.3,
		},
	},
	qiulin_jipao: {
		inherit: "chixia_jipao",
		intro: {
			name: "速度·璆琳",
			content(storage, player) {
				return `当前速度：${storage}/5`;
			},
		},
		filter(event, player) {
			const num = player.countMark("qiulin_jipao");
			if (event.name === "die") {
				return num >= 3;
			}
			return player?.isIn() && num < 5;
		},
	},
};

export const translate = {
	sm_qiulin: "骅骝·璆琳",
	sm_hualiu: "华琉",
	sm_hualiu_info: "锁定技，其他角色计算与你的距离+X，你摸牌阶段摸牌数和你的手牌上限+X（X为你的速度且至少为1）。",
	sm_dianteng: "典滕",
	sm_dianteng_info: "每回合限一次，一名其他角色造成伤害后，你可消耗1点速度，令其选择至多两项：1.摸两张牌；2.回复1点体力；3.使用一张牌；4.重铸两张牌。然后你执行剩余项。",
	qiulin_jipao_append: "<span style='font-family: yuanli'>你的步伐有些乱了，请调整呼吸。</span>",
};

export const characterTitle = {
	sm_qiulin: "赛马娘",
};

export const characterIntro = {
	sm_qiulin: "传承自异世界的光辉姓名与竞跑能力，自久以来与人类共存。她们继承名留青史的异世界灵魂，身上长着“尾巴和耳朵”，拥有超越人类的奔跑能力，以奔跑为命运。",
};

export const rank = "bp";

export const rarity = "rare";
