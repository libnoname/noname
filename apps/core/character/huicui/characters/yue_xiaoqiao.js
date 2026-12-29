import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	yue_xiaoqiao: {
		sex: "female",
		group: "wu",
		hp: 3,
		skills: ["dcqiqin", "dcweiwan"],
		names: "桥|null",
	},
};

export const skill = {
	dcweiwan: {
		audio: 2,
		enable: "phaseUse",
		filter(event, player) {
			return (
				player.hasCards(lib.skill.dcweiwan.position, card => {
					return lib.skill.dcweiwan.filterCard(card, player);
				}) &&
				game.hasPlayer(target => {
					return lib.skill.dcweiwan.filterTarget(null, player, target);
				})
			);
		},
		filterCard(card, player) {
			return card.hasGaintag("eternal_dcqiqin_tag") && lib.filter.cardDiscardable(card, player);
		},
		filterTarget(card, player, target) {
			return target != player && target.hasCards("hej");
		},
		position: "he",
		check(card) {
			const player = _status.event.player;
			const target = game.players.reduce(
				(result, current) => {
					if (current === player) {
						return result;
					}
					const effect = Math.abs(lib.skill.dcweiwan.ai.result.target(player, current));
					return effect > result[1] ? [current, effect] : result;
				},
				[null, 0]
			)[0];
			return target ? lib.skill.dcweiwan.getWeiWanEffect(player, card, target) : 0;
		},
		usable: 1,
		async content(event, trigger, player) {
			const target = event.target;
			let suit = get.suit(event.cards[0], player);
			let cards = target.getCards("hej", card => get.suit(card, target) != suit && lib.filter.canBeGained(card, player, target));
			if (!cards.length) {
				player.chat("无牌可得！！");
				return;
			}
			let suits = lib.suit.slice();
			suits.reverse();
			suits.add("none");
			suits.forEach(suit2 => {
				let cards2 = cards.filter(card => get.suit(card, target) == suit2);
				if (cards2.length) {
					cards2.randomRemove();
					cards.removeArray(cards2);
				}
			});
			if (!cards.length) {
				player.chat("无牌可得！！");
				return;
			}
			await player.gain(cards, target, "give");
			switch (cards.length) {
				case 1:
					await target.loseHp();
					break;
				case 2:
					player.addTempSkill("dcweiwan_buff");
					player.markAuto("dcweiwan_buff", [target]);
					break;
				case 3:
					player.addTempSkill("dcweiwan_debuff");
					player.markAuto("dcweiwan_debuff", [target]);
					break;
			}
		},
		ai: {
			order: 9,
			result: {
				target: (player, target) => {
					const att = get.sgn(get.attitude(player, target)) - 1;
					const cards = player.getCards(lib.skill.dcweiwan.position, card => lib.skill.dcweiwan.filterCard(card, player));
					return (
						att *
						cards.reduce((result, card) => {
							const effect = lib.skill.dcweiwan.getWeiWanEffect(player, card, target);
							return effect > result ? effect : result;
						}, 0)
					);
				},
			},
			combo: "dcqiqin",
		},
		getWeiWanEffect(player, cardx, target) {
			const suit = get.suit(cardx, player);
			const cards = target.getCards("hej", card => get.suit(card, target) !== suit && lib.filter.canBeGained(card, player, target));
			const num = lib.suits.filter(suit => cards.some(card => get.suit(card, target) === suit)).length;
			switch (num) {
				case 1:
					return num + Math.max(0, get.sgn(get.effect(target, { name: "losehp" }, player, player)));
				case 2:
					return num + player.countCards("he", card => player.canUse(card, target, false) && get.effect(target, card, player, player) > 0);
				case 3:
					return Math.ceil(num / 2);
				default:
					return num;
			}
		},
		subSkill: {
			buff: {
				charlotte: true,
				onremove: true,
				intro: { content: "本回合对$使用牌无距离和次数限制" },
				mod: {
					targetInRange(card, player, target) {
						if (player.getStorage("dcweiwan_buff").includes(target)) {
							return true;
						}
					},
					cardUsableTarget(card, player, target) {
						if (player.getStorage("dcweiwan_buff").includes(target)) {
							return true;
						}
					},
				},
			},
			debuff: {
				charlotte: true,
				onremove: true,
				intro: { content: "本回合不能对$使用牌" },
				mod: {
					playerEnabled(card, player, target) {
						if (player.getStorage("dcweiwan_debuff").includes(target)) {
							return false;
						}
					},
				},
			},
		},
	},
};

export const translate = {
	yue_xiaoqiao: "乐小乔",
	yue_xiaoqiao_prefix: "乐",
	dcweiwan: "媦婉",
	dcweiwan_info: "出牌阶段限一次，你可以弃置一张“琴”并随机获得一名其他角色区域内花色与此牌不相同的牌各一张，若你获得了：一张牌，其失去1点体力；两张牌，本回合你对其使用牌无距离和次数限制；三张牌，本回合你不能对其使用牌。",
	"#dcweiwan1": "繁花初成，所幸未晚于桑榆。",
	"#dcweiwan2": "群胥泛舟，共载佳期若瑶梦。",
	"#yue_xiaoqiao:die": "独寄人间白首，曲误周郎难顾……",
};

export const characterTitle = {
	yue_xiaoqiao: "绿绮嫒媛",
};

export const rank = "bp";

export const rarity = "epic";
