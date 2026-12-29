import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	ol_lisu: {
		sex: "male",
		group: "qun",
		hp: 3,
		skills: ["qiaoyan", "xianzhu"],
	},
};

export const skill = {
	//李肃
	qiaoyan: {
		audio: 2,
		trigger: { player: "damageBegin2" },
		forced: true,
		filter(event, player) {
			return player !== _status.currentPhase && event.source && event.source !== player;
		},
		logTarget: "source",
		async content(event, trigger, player) {
			const expansionCards = player.getExpansions("qiaoyan");
			if (expansionCards.length) {
				const source = trigger.source;
				await source.gain({
					cards: expansionCards,
					source: player,
					animate: "give",
					bySelf: true,
				});
				return;
			}
			trigger.cancel();
			await player.draw();
			const handCards = player.getCards("he");
			if (!handCards.length) {
				return;
			}
			const result =
				handCards.length === 1
					? { bool: true, cards: handCards }
					: await player
							.chooseCard({
								prompt: "将一张牌作为“珠”置于武将牌上",
								position: "he",
								forced: true,
							})
							.forResult();
			if (!result.bool || !result.cards?.length) {
				return;
			}
			await player.addToExpansion({
				cards: result.cards,
				source: player,
				animate: "give",
				gaintag: ["qiaoyan"],
			});
		},
		marktext: "珠",
		intro: { content: "expansion", markcount: "expansion" },
		onremove(player, skill) {
			const cards = player.getExpansions(skill);
			if (cards.length) {
				player.loseToDiscardpile({ cards });
			}
		},
		ai: {
			filterDamage: true,
			skillTagFilter(player, tag, arg) {
				if (!player.getExpansions("qiaoyan").length) {
					return false;
				}
				if (arg && arg.player) {
					if (arg.player.hasSkillTag("jueqing", false, player)) {
						return false;
					}
				}
			},
		},
	},
	xianzhu: {
		audio: 2,
		trigger: { player: "phaseUseBegin" },
		locked: true,
		filter(event, player) {
			return player.getExpansions("qiaoyan").length > 0;
		},
		async cost(event, trigger, player) {
			event.cards = player.getExpansions("qiaoyan");
			event.result = await player
				.chooseTarget({
					prompt: "请选择【献珠】的目标",
					prompt2: `将${get.translation(event.cards)}交给一名角色。若该角色不为你自己，则你令其视为对其攻击范围内的另一名角色使用【杀】`,
					forced: true,
					ai(target) {
						const player = get.player();
						const evt = get.event().getParent();
						if (evt == null) {
							return 0;
						}

						let eff = get.sgn(get.attitude(player, target)) * get.value(evt.cards[0], target);
						if (player !== target) {
							eff += Math.max(...game.filterPlayer(current => current !== target && player.inRange(current) && target.canUse("sha", current, false)).map(current => get.effect(current, { name: "sha" }, target, player)));
						}
						return eff;
					},
				})
				.forResult();
		},
		async content(event, trigger, player) {
			const cards = player.getExpansions("qiaoyan");
			const target = event.targets[0];
			await player.give(cards, target, true);
			if (player === target || !target.isIn() || !player.isIn()) {
				return;
			}
			if (!game.hasPlayer(current => current !== target && player.inRange(current) && target.canUse("sha", current, false))) {
				return;
			}
			const str = get.translation(target);
			const result = await player
				.chooseTarget({
					prompt: `选择攻击范围内的一名角色，视为${str}对其使用【杀】`,
					filterTarget(card, player, current) {
						return player.inRange(current) && get.event().target.canUse("sha", current, false);
					},
					forced: true,
					ai(current) {
						const { player, target } = get.event();
						return get.effect(current, { name: "sha" }, target, player);
					},
				})
				.set("target", target)
				.forResult();
			if (!result.bool || !result.targets?.length) {
				return;
			}
			const card = get.autoViewAs({ name: "sha", isCard: true });
			await target.useCard({
				card,
				targets: result.targets,
				addCount: false,
			});
		},
		ai: { combo: "qiaoyan" },
	},
};

export const translate = {
	ol_lisu: "OL李肃",
	ol_lisu_prefix: "OL",
	qiaoyan: "巧言",
	qiaoyan_info: "锁定技，当你于回合外受到其他角色造成的伤害时，若你：有“珠”，则你令伤害来源获得“珠”；没有“珠”，则你防止此伤害，然后摸一张牌，并将一张牌正面朝上置于武将牌上，称为“珠”。",
	xianzhu: "献珠",
	xianzhu_info: "锁定技，出牌阶段开始时，你令一名角色A获得“珠”。若A不为你自己，则你选择你攻击范围内的一名角色B，视为A对B使用一张【杀】。",
	"#qiaoyan1": "此事不宜迟，在于速决。",
	"#qiaoyan2": "公若到彼，贵不可言。",
	"#xianzhu1": "馈珠之恩，望将军莫忘。",
	"#xianzhu2": "愿以珠为礼，与卿交好，而休刀兵。",
	"#ol_lisu:die": "忘恩负义之徒！",
};

export const characterTitle = {
	ol_lisu: "巧言令色",
};

export const rank = "bp";

export const rarity = "rare";
