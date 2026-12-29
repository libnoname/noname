import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	sp_jiangqing: {
		sex: "male",
		group: "wu",
		hp: 4,
		skills: ["spjianyi", "spshangyi"],
	},
};

export const skill = {
	//蒋钦
	spjianyi: {
		audio: 2,
		trigger: { global: "phaseEnd" },
		forced: true,
		filter(event, player) {
			return player !== event.player && game.getGlobalHistory("cardMove", evt => evt.name === "lose" && evt.type === "discard" && evt.cards.some(card => get.subtype(card, false) === "equip2" && get.position(card, true) === "d")).length > 0;
		},
		async content(event, trigger, player) {
			const cards = [];
			for (const evt of game.getGlobalHistory("cardMove")) {
				if (evt.name !== "lose" || evt.type !== "discard") {
					continue;
				}
				for (const card of evt.cards) {
					if (get.subtype(card, false) === "equip2" && get.position(card, true) === "d") {
						cards.push(card);
					}
				}
			}
			const result = await player
				.chooseButton({
					createDialog: ["俭衣：获得一张防具牌", cards],
					forced: true,
					ai(button) {
						const player = get.player();
						return get.value(button.link, player);
					},
				})
				.forResult();
			if (!result.bool || !result.links?.length) {
				return;
			}
			await player.gain({
				cards: result.links,
				animate: "gain2",
			});
		},
	},
	spshangyi: {
		audio: 2,
		enable: "phaseUse",
		usable: 1,
		filter(event, player) {
			return player.hasCards("he") && game.hasPlayer(current => lib.skill.spshangyi.filterTarget(null, player, current));
		},
		filterCard: true,
		position: "he",
		check(card) {
			return 6 - get.value(card);
		},
		filterTarget(card, player, target) {
			return target !== player && target.hasCards("h");
		},
		async content(event, trigger, player) {
			const target = event.target;
			await target.viewHandcards(player);
			await player.gainPlayerCard({ target, position: "h", forced: true, visible: true });
		},
		ai: {
			order: 6,
			result: {
				player: 0.5,
				target(player, target) {
					if (target.hasSkillTag("noh")) {
						return 0;
					}
					return -1;
				},
			},
		},
	},
};

export const translate = {
	sp_jiangqing: "蒋钦",
	spjianyi: "俭衣",
	spjianyi_info: "锁定技，其他角色的回合结束时，若弃牌堆中有于本回合内因弃置而进入弃牌堆的防具牌，则你获得其中一张。",
	spshangyi: "尚义",
	spshangyi_info: "出牌阶段限一次。你可以弃置一张牌并选择一名有手牌的其他角色。其观看你的手牌，然后你观看其手牌并获得其中的一张。",
	"#spjianyi1": "今虽富贵，亦不可浪费。",
	"#spjianyi2": "缩衣克俭，才是兴家之道。",
	"#spshangyi1": "国士，当以义为先！",
	"#spshangyi2": "豪侠尚义，何拘俗礼！",
	"#sp_jiangqing:die": "奋敌护主，成吾忠名……",
};

export const characterTitle = {
	sp_jiangqing: "折节尚义",
};

export const rank = "am";

export const rarity = "epic";
