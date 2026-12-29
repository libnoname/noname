import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	liutan: {
		sex: "female",
		group: "shu",
		hp: 3,
		skills: ["dcjingyin", "dcchixing"],
	},
};

export const skill = {
	//柳婒
	dcjingyin: {
		audio: 2,
		trigger: { global: "useCardAfter" },
		filter(event, player) {
			if (_status.currentPhase === event.player) {
				return false;
			}
			if (!game.hasPlayer(target => target !== event.player)) {
				return false;
			}
			return event.card.name === "sha" && event.cards && event.cards.someInD();
		},
		async cost(event, trigger, player) {
			event.result = await player
				.chooseTarget(get.prompt(event.skill), `令一名角色获得${get.translation(trigger.cards.filterInD())}`, (card, player, target) => {
					return target !== get.event().getTrigger().player;
				})
				.set("ai", target => {
					const player = get.event().player;
					const cards = get.event().cards;
					return get.attitude(player, target) * cards.reduce((sum, card) => sum + get.value(card, target), 0);
				})
				.set("cards", trigger.cards.filterInD())
				.forResult();
		},
		usable: 1,
		async content(event, trigger, player) {
			const target = event.targets[0];
			target.addSkill("dcjingyin_tag");
			target.gain(trigger.cards.filterInD(), "gain2").set("gaintag", ["dcjingyin_tag"]);
		},
		subSkill: {
			tag: {
				charlotte: true,
				mod: {
					/*
					targetInRange(card, player, target) {
						if (!card.cards) return;
						if (card.cards.some(i => i.hasGaintag("dcjingyin_tag"))) return true;
					},
					*/
					cardUsable(card, player, target) {
						if (!card.cards) {
							return;
						}
						if (card.cards.some(i => i.hasGaintag("dcjingyin_tag"))) {
							return Infinity;
						}
					},
					aiOrder(player, card, num) {
						if (get.itemtype(card) === "card" && card.hasGaintag("dcjingyin_tag")) {
							return num - 0.1;
						}
					},
				},
			},
		},
	},
	dcchixing: {
		audio: 2,
		trigger: { global: "phaseUseEnd" },
		filter(event, player) {
			return lib.skill.dcchixing.getNum(event).length;
		},
		frequent: true,
		async content(event, trigger, player) {
			const result = (await player.draw(lib.skill.dcchixing.getNum(trigger).length).forResult()).cards;
			if (Array.isArray(result) && result.some(card => get.name(card, false) === "sha")) {
				await player
					.chooseToUse(card => {
						const evt = _status.event;
						if (!lib.filter.cardEnabled(card, evt.player, evt)) {
							return false;
						}
						const cards = [card];
						if (Array.isArray(card.cards)) {
							cards.addArray(card.cards);
						}
						return get.itemtype(evt.cards) === "cards" && cards.containsSome(...evt.cards) && get.name(card, false) === "sha";
					}, "迟行：是否使用一张【杀】？")
					.set("cards", result);
			}
		},
		getNum(event) {
			return game
				.getGlobalHistory("everything", evt => {
					if (evt.getParent("phaseUse") !== event) {
						return false;
					}
					return evt.name === "cardsDiscard" || (evt.name === "lose" && evt.position === ui.discardPile);
				})
				.reduce((list, evt) => list.addArray(evt.cards.filter(i => i.name === "sha")), []);
		},
	},
};

export const translate = {
	liutan: "柳婒",
	dcjingyin: "经音",
	dcjingyin_info: "每回合限一次，一名角色于其回合外使用【杀】结算完毕后，你可以令一名使用者外的角色获得此【杀】对应的所有实体牌，且其使用这些牌无次数限制。",
	dcchixing: "迟行",
	dcchixing_info: "一名角色的出牌阶段结束时，若本阶段有【杀】进入弃牌堆，则你可以摸X张牌（X为本阶段进入弃牌堆的【杀】数），若你以此法获得了【杀】，则你可以使用其中的一张。",
	"#dcjingyin1": "金柝越关山，唯送君于南。",
	"#dcjingyin2": "燕燕于飞，寒江照孤影。",
	"#dcchixing1": "孤鸿鸣晚林，泪垂大江流。",
	"#dcchixing2": "若路的尽头是离别，妾宁愿蹒跚一世。",
	"#liutan:die": "孤灯照长夜，羹熟唤何人？",
};

export const characterTitle = {
	liutan: "维情所止",
};

export const characterIntro = {
	liutan: "柳氏，姜维之妻。唯一的记载来自《大唐敕修烈山四岳天水郡姜姓古谱总世系》：“维字伯约，初仕魏中郎将，后归蜀汉，封大将军、平襄侯，夫人柳氏。”",
};

export const rank = "bm";

export const rarity = "junk";
