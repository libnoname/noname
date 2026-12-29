import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	re_xiahoushi: {
		sex: "female",
		group: "shu",
		hp: 3,
		skills: ["reqiaoshi", "reyanyu"],
		names: "夏侯|null",
	},
};

export const skill = {
	//夏侯氏
	reqiaoshi: {
		audio: 2,
		trigger: { global: "phaseJieshuBegin" },
		filter(event, player) {
			return event.player != player && event.player.countCards("h") == player.countCards("h") && event.player.isIn();
		},
		check(event, player) {
			return get.attitude(player, event.player) >= 0;
		},
		logTarget: "player",
		async content(event, trigger, player) {
			const {
				targets: [target],
			} = event;
			while (player.isIn() && target.isIn()) {
				const list1 = (await player.draw("nodelay").forResult()).cards;
				const list2 = (await target.draw().forResult()).cards;
				await game.delayx();
				if (
					[list1, list2].every(cards => get.itemtype(cards) == "cards") &&
					list1.length == list2.length &&
					list1
						.map(card => get.suit(card, player))
						.toUniqued()
						.every(suit => list2.some(card => get.suit(card, target) == suit))
				) {
					const result = await player.chooseBool("是否继续发动【樵拾】？", `和${get.translation(target)}各摸一张牌`).forResult();
					if (!result?.bool) {
						break;
					}
				} else {
					break;
				}
			}
		},
		ai: { expose: 0.1 },
	},
	reyanyu: {
		audio: 2,
		enable: "phaseUse",
		filter(event, player) {
			return player.hasCard(card => lib.skill.reyanyu.filterCard(card, player), "h");
		},
		filterCard: (card, player) => get.name(card) == "sha" && player.canRecast(card),
		discard: false,
		lose: false,
		delay: false,
		async content(event, trigger, player) {
			const { cards } = event;
			await player.recast(cards);
		},
		ai: {
			basic: {
				order: 1,
			},
			result: {
				player: 1,
			},
		},
		group: "reyanyu2",
	},
	reyanyu2: {
		trigger: { player: "phaseUseEnd" },
		direct: true,
		sourceSkill: "reyanyu",
		filter: (event, player) => player.hasHistory("useSkill", evt => evt.skill == "reyanyu" && evt.event.getParent(2) == event) && game.hasPlayer(target => target.hasSex("male") && target != player),
		async content(event, trigger, player) {
			let result;

			// step 0
			const num = Math.min(3, player.getHistory("useSkill", evt => evt.skill == "reyanyu" && evt.event.getParent(2) == trigger).length);
			result = await player
				.chooseTarget(get.prompt("reyanyu"), "令一名男性角色摸" + get.cnNumber(num) + "张牌", function (card, player, target) {
					return target.hasSex("male") && target != player;
				})
				.set("ai", function (target) {
					return get.attitude(_status.event.player, target);
				})
				.forResult();

			// step 1
			if (result.bool) {
				player.logSkill("reyanyu", result.targets);
				await result.targets[0].draw(num).forResult();
			}
		},
	},
};

export const translate = {
	re_xiahoushi: "界夏侯氏",
	re_xiahoushi_prefix: "界",
	reqiaoshi: "樵拾",
	reqiaoshi_info: "其他角色的结束阶段开始时，若你的手牌数与其相等，则你可以与其各摸一张牌。若这两张牌花色相同，则你可以重复此步骤。",
	reyanyu: "燕语",
	reyanyu2: "燕语",
	reyanyu_info: "①出牌阶段，你可以重铸【杀】。②出牌阶段结束时，你可以令一名其他男性角色摸X张牌（X为你本阶段内发动过〖燕语①〗的次数且至多为3）。",
	"#reqiaoshi1": "暖风细雨，心有灵犀。",
	"#reqiaoshi2": "樵采城郭外，忽见郎君来。",
	"#reyanyu1": "边功未成，还请郎君努力。",
	"#reyanyu2": "郎君有意倾心诉，妾身心中相思埋。",
	"#re_xiahoushi:die": "天气渐寒，郎君如今安在？",
};

export const characterTitle = {
	re_xiahoushi: "疾冲之恋",
};

export const rank = "bp";

export const rarity = "rare";
