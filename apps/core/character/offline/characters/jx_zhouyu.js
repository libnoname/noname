import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	jx_zhouyu: {
		sex: "male",
		group: "wu",
		hp: 4,
		skills: ["jxxiongzi", "jxzhanyan"],
	},
};

export const skill = {
	//荆襄风云
	jxxiongzi: {
		audio: "reyingzi",
		trigger: {
			player: "phaseDrawBegin2",
		},
		forced: true,
		preHidden: true,
		filter(event, player) {
			return !event.numFixed;
		},
		async content(event, trigger, player) {
			trigger.num += player.hp;
		},
		ai: {
			threaten: 1.5,
		},
		mod: {
			maxHandcard(player, num) {
				return num + player.hp;
			},
		},
	},
	jxzhanyan: {
		enable: "phaseUse",
		usable: 1,
		audio: "dcsbronghuo",
		filter(event, player) {
			return player.hasCards("h");
		},
		filterTarget: lib.filter.notMe,
		async content(event, trigger, player) {
			const target = event.targets[0];
			const list = Array.from(Array(player.countCards("h") + 1)).map((i, p) => p);
			const dialog = [`猜测${get.translation(player)}拥有的红色手牌数量`];
			while (list.length) {
				const nums = list.slice(0, Math.min(10, list.length));
				list.removeArray(nums);
				dialog.push([nums, "tdnodes"]);
			}
			const result = await target
				.chooseButton(dialog, true)
				.set("ai", () => Math.random())
				.forResult();
			if (result.bool) {
				target.chat(`我猜你有${result.links[0]}张红色牌！`);
				game.log(target, "猜测", player, "有红色牌", `#g${result.links[0]}张`);
				if (event.isMine() && !event.isOnline()) {
					await game.delay();
				}
				await player.showHandcards(`${get.translation(player)}发动了【绽焰】`);
				const num = Math.min(3, Math.abs(result.links[0] - player.countCards("h", card => get.color(card, player) === "red")));
				const redCards = player.getCards("he", card => get.color(card, player) === "red");
				if (redCards.length) {
					await player.give(redCards, target);
				}
				if (num > 0) {
					await target.damage("fire", num);
				}
			}
		},
		ai: {
			order: 3,
			result: {
				target(player, target) {
					return get.damageEffect(target, player, target) + player.countCards("he", { color: "red" });
				},
			},
		},
	},
};

export const translate = {
	jx_zhouyu: "荆周瑜",
	jx_zhouyu_prefix: "荆",
	jxxiongzi: "雄姿",
	jxxiongzi_info: "锁定技，摸牌阶段你额外摸X张牌，你的手牌上限+X（X为你的体力值）。",
	jxzhanyan: "绽焰",
	jxzhanyan_info: "出牌阶段限一次，你可以令一名其他角色猜测你的红色手牌数量，然后你展示手牌并将所有红色牌交给其，对其造成X点火焰伤害（X为其猜测值与红色手牌数之差，至多为3）。",
};

export const characterTitle = {
	jx_zhouyu: "雄姿英发",
};

export const rank = "am";

export const rarity = "epic";
