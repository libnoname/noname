import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	zhangwen: {
		sex: "male",
		group: "wu",
		hp: 3,
		skills: ["songshu", "sibian"],
	},
};

export const skill = {
	//上兵伐谋
	//伊籍在标包 不会移动
	songshu: {
		audio: 2,
		enable: "phaseUse",
		filter(event, player) {
			return player.hasCards("h");
		},
		filterTarget(card, player, target) {
			return target !== player && player.canCompare(target);
		},
		async content(event, trigger, player) {
			const target = event.target;
			const result = await player
				.chooseToCompare(target)
				.set("small", get.attitude(player, target) > 0)
				.forResult();
			if (result.bool) {
				target.addTempSkill("songshu_ai");
				return;
			}
			const playerDrawEvent = player.draw({
				num: 2,
				nodelay: true,
			});
			const targetDrawEvent = target.draw(2);
			player.tempBanSkill("songshu", "phaseUseAfter");
			await playerDrawEvent;
			await targetDrawEvent;
		},
		ai: {
			basic: {
				order: 1,
			},
			expose: 0.2,
			result: {
				target(player, target) {
					if (target.hasSkill("songshu_ai", null, null, false)) {
						return 0;
					}
					let maxNumber = 0;
					const targetCards = target.getCards("h");
					for (const card of targetCards) {
						if (get.number(card) > maxNumber) {
							maxNumber = get.number(card);
						}
					}
					if (maxNumber > 10) {
						maxNumber = 10;
					}
					if (maxNumber < 5 && targetCards.length > 1) {
						maxNumber = 5;
					}
					const cards = player.getCards("h");
					for (const card of cards) {
						if (get.number(card) < maxNumber) {
							return 1;
						}
					}
					return 0;
				},
			},
		},
	},
	songshu_ai: { charlotte: true },
	sibian: {
		audio: 2,
		trigger: { player: "phaseDrawBegin1" },
		filter(event, player) {
			return !event.numFixed;
		},
		async content(event, trigger, player) {
			trigger.changeToZero();
			const cards = get.cards(4);
			await game.cardsGotoOrdering(cards);
			await player.showCards(cards);
			cards.sort((a, b) => b.number - a.number);
			const gains = [];
			const remainingCards = [];
			const extremeNumbers = [cards[0].number, cards[3].number];
			for (const card of cards) {
				if (extremeNumbers.includes(card.number)) {
					gains.push(card);
				} else {
					remainingCards.push(card);
				}
			}
			await player.gain({
				cards: gains,
				animate: "gain2",
			});
			if (!remainingCards.length) {
				return;
			}

			const result = await player
				.chooseTarget({
					prompt: `是否令一名手牌数最少的角色获得${get.translation(remainingCards)}`,
					filterTarget: (_card, _player, target) => target.isMinHandcard(),
					ai: target => get.attitude(_status.event.player, target),
				})
				.forResult();
			if (!result.bool) {
				return;
			}

			const target = result.targets[0];
			player.line(target);
			player.addExpose(0.2);
			await target.gain({
				cards: remainingCards,
				animate: "gain2",
			});
		},
	},
};

export const translate = {
	zhangwen: "张温",
	songshu: "颂蜀",
	songshu_info: `出牌阶段，你可以和其他角色拼点。若你没赢，你与其各摸两张牌，且你本阶段内不能再发动此技能。`,
	sibian: "思辩",
	sibian_info: "摸牌阶段，你可以放弃摸牌，改为亮出牌堆顶的四张牌，然后获得其中所有点数最大与点数最小的牌，且可以将剩余的牌交给手牌数最少的角色。",
	"#songshu1": "称颂蜀汉，以表诚心。",
	"#songshu2": "吴蜀两和，方可安稳。",
	"#sibian1": "弘雅之素，英秀之德。",
	"#sibian2": "才藻俊茂，辨思如涌。",
	"#zhangwen:die": "暨艳过错，强牵吾罪……",
};

export const characterTitle = {
	zhangwen: "	冲天孤鹭",
};

export const characterIntro = {
	zhangwen: "张温（193年—230年），字惠恕，吴郡吴县（今江苏苏州）人。少修节操，容貌奇伟。孙权召拜议郎、选曹尚书，徙太子太傅。黄武三年（224），以辅义中郎将身份出使蜀汉，孙权原先害怕诸葛亮会有意留难张温，但张温不担心。在呈上蜀汉朝廷的文书刻意称颂蜀汉，以表明和解的诚意，重建两国关系。他在蜀汉表现出色，得蜀汉朝廷重视。回东吴后不久，被调进豫章的军队，事业上再无进展。孙权一方面介怀他出使蜀汉时称颂蜀汉，又嫌他声名太盛，恐怕张温不会尽忠地由他任用。当时正好碰上暨艳事件，暨艳是张温引荐的臣子，但他滥用职权，升迁评定等只看自己喜恶。事件被揭发后暨艳及同党徐彪都自杀。孙权见此，于是以张温与暨艳、徐彪等人多有来往而下罪张温，后更将张温发还到家乡吴郡。将军骆统曾上书为张温辩解，但孙权不理会。六年后，张温病逝。",
};

export const rank = "b";

export const rarity = "rare";
