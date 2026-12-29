import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	zhaoang: {
		sex: "male",
		group: "wei",
		hp: 3,
		maxHp: 4,
		skills: ["dczhongjie", "dcsushou"],
	},
};

export const skill = {
	//赵昂
	dczhongjie: {
		audio: 2,
		round: 1,
		trigger: { global: "dying" },
		logTarget: "player",
		filter(event, player) {
			return event.player.hp < 1 && event.reason && event.reason.name === "loseHp";
		},
		check(event, player) {
			return get.attitude(player, event.player) > 2;
		},
		async content(event, trigger, player) {
			trigger.player.recover();
			trigger.player.draw();
		},
		ai: {
			combo: "dcsushou",
		},
	},
	dcsushou: {
		audio: 2,
		trigger: { global: "phaseUseBegin" },
		filter(event, player) {
			return player.hp > 0 && event.player.isMaxHandcard(true);
		},
		logTarget: "player",
		check(event, player) {
			let num = player.hp;
			if (player.hasSkill("dczhongjie") && (player.storage.dczhongjie_roundcount || 0) < game.roundNumber) {
				num++;
			}
			return num > 1;
		},
		async content(event, trigger, player) {
			await player.loseHp();
			if (player.isDead() || !player.isIn()) {
				return;
			}
			const target = trigger.player;
			const num = player.getDamagedHp();
			if (num > 0) {
				await player.draw(num);
			}
			if (player === target) {
				return;
			}
			let targetCards = target.getCards("h");
			if (targetCards.length < 2) {
				return;
			}
			const handCards = player.getCards("h");
			targetCards = targetCards.randomGets(Math.floor(targetCards.length / 2));
			if (!handCards.length) {
				await player.viewCards(`${get.translation(target)}的部分手牌`, targetCards);
				return;
			}
			const max = Math.min(handCards.length, targetCards.length, player.getDamagedHp());
			const result = await player
				.chooseToMove({
					prompt: `夙守：交换至多${get.cnNumber(max)}张牌`,
					list: [
						[`${get.translation(target)}的部分手牌`, targetCards, "dcsushou_tag"],
						["你的手牌", handCards],
					],
					processAI: list => {
						const { max, target } = get.event();
						const player = get.player();
						const att = get.attitude(player, target);
						if (max <= 0) {
							return [list[0][1], list[1][1]];
						}
						let gain;
						let give;
						if (att <= 1) {
							gain = list[0][1].sort((a, b) => player.getUseValue(b, null, true) - player.getUseValue(a, null, true)).slice(0, max);
							give = list[1][1].sort((a, b) => get.value(a, player) - get.value(b, player)).slice(0, max);
						} else {
							give = list[1][1].sort((a, b) => target.getUseValue(b, null, true) - target.getUseValue(a, null, true)).slice(0, max);
							gain = list[0][1].sort((a, b) => get.value(a, target) - get.value(b, target)).slice(0, max);
						}
						for (const card of gain) {
							if (att <= 1 && get.value(card, player) < get.value(give[0], player)) {
								continue;
							}
							const replacement = give.shift();
							list[0][1].remove(card);
							list[0][1].push(replacement);
							list[1][1].remove(replacement);
							list[1][1].push(card);
							if (!give.length) {
								break;
							}
						}
						return [list[0][1], list[1][1]];
					},
				})
				.set("filterMove", (from, to, moved) => {
					if (typeof to === "number") {
						return false;
					}
					const player = _status.event.player;
					const handCards = player.getCards("h");
					const changed = handCards.filter(card => !moved[1].includes(card));
					const changed2 = moved[1].filter(card => !handCards.includes(card));
					if (changed.length < player.getDamagedHp()) {
						return true;
					}
					const pos1 = moved[0].includes(from.link) ? 0 : 1;
					const pos2 = moved[0].includes(to.link) ? 0 : 1;
					if (pos1 === pos2) {
						return true;
					}
					if (pos1 !== 0) {
						if (changed2.includes(from.link)) {
							return true;
						}
						return changed.includes(to.link);
					}
					if (changed.includes(from.link)) {
						return true;
					}
					return changed2.includes(to.link);
				})
				.set("max", max)
				.set("target", target)
				.forResult();
			const currentHandCards = player.getCards("h");
			const currentTargetCards = target.getCards("h");
			const cards1 = [];
			const cards2 = [];
			for (const card of result.moved[0]) {
				if (!currentTargetCards.includes(card)) {
					cards1.push(card);
				}
			}
			for (const card of result.moved[1]) {
				if (!currentHandCards.includes(card)) {
					cards2.push(card);
				}
			}
			if (cards1.length) {
				await player.swapHandcards(target, cards1, cards2);
			}
		},
	},
};

export const translate = {
	zhaoang: "赵昂",
	dczhongjie: "忠节",
	dczhongjie_info: "每轮限一次。当有角色因失去体力而进入濒死状态时，你可令其回复1点体力并摸一张牌。",
	dcsushou: "夙守",
	dcsushou_tag: "对方手牌",
	dcsushou_info: "一名角色的出牌阶段开始时，若其手牌数为全场唯一最多，则你可以失去1点体力并摸X张牌。然后若该角色不是你，则你可以观看其一半的手牌（向下取整），且用至多X张手牌替换其中等量的牌。（X为你已损失的体力值）",
	"#dczhongjie1": "气节之士，不可不救。",
	"#dczhongjie2": "志士遭祸，应施以援手。",
	"#dcsushou1": "敌众我寡，怎可少谋？",
	"#dcsushou2": "临城据守，当出奇计。",
	"#zhaoang:die": "援军为何迟迟不至？",
};

export const characterTitle = {
	zhaoang: "剜心筑城",
};

export const characterIntro = {
	zhaoang: "赵昂，字伟章（一作伟璋），天水冀人。汉末时曹操部下。初为羌道令，建安中转参军事徒居州治冀城。建安十八年，马超围冀城多天，城中饥困，凉州刺史韦康不愿百姓再受苦而打算投降，赵昂进劝但不为所纳。后马超背信弃义杀韦康并劫其子赵月为人质，把他送至南郑。欲以此要迫使赵昂为己所用。后与梁宽、赵衢、庞恭、杨阜等结谋为康报仇，并举兵讨伐马超。马超兵败遂弃城，投奔张鲁。得张鲁之援后马超于建安十九年复寇，赵昂与妻子王异坚守祁山三十天至夏侯渊的救兵解围，其子赵月终为马超斩杀。自冀城之难，至于祁山，赵昂出九奇策。",
};

export const rank = "bp";

export const rarity = "rare";
