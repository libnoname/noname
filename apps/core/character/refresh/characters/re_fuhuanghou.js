import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	re_fuhuanghou: {
		sex: "female",
		group: "qun",
		hp: 3,
		skills: ["rezhuikong", "reqiuyuan"],
	},
};

export const skill = {
	rezhuikong: {
		audio: 2,
		audioname: ["ol_fuhuanghou"],
		audioname2: { tw_fuhuanghou: "xinzhuikong" },
		trigger: { global: "phaseZhunbeiBegin" },
		check(event, player) {
			if (get.attitude(player, event.player) < -2) {
				var cards = player.getCards("h");
				if (cards.length > player.hp) {
					return true;
				}
				for (var i = 0; i < cards.length; i++) {
					var useful = get.useful(cards[i]);
					if (useful < 5) {
						return true;
					}
					if (get.number(cards[i]) > 7 && useful < 7) {
						return true;
					}
				}
			}
			return false;
		},
		logTarget: "player",
		filter(event, player) {
			return player.hp < player.maxHp && player.canCompare(event.player);
		},
		async content(event, trigger, player) {
			const { player: target } = trigger;
			const result = await player
				.chooseToCompare(target)
				.set("small", player.hp > 1 && get.effect(player, { name: "sha" }, target, player) > 0 && Math.random() < 0.9)
				.forResult();
			if (result.bool) {
				target.addTempSkill("zishou2");
			} else {
				if (result.target && get.position(result.target) == "d") {
					await player.gain(result.target, "gain2", "log");
				}
				const card = { name: "sha", isCard: true };
				if (target.canUse(card, player, false)) {
					await target.useCard(card, player, false);
				}
			}
		},
	},
	reqiuyuan: {
		inherit: "qiuyuan",
		async content(event, trigger, player) {
			const {
				targets: [target],
			} = event;
			const { card } = trigger;
			const result = await target
				.chooseToGive(
					(card, player) => {
						const name = get.name(card, player);
						return name != "sha" && get.type(name) == "basic";
					},
					`交给${get.translation(player)}一张不为【杀】的基本牌，或成为${get.translation(card)}的额外目标且不可响应此牌`,
					player
				)
				.set("ai", card => {
					const { player, target } = get.event();
					return get.attitude(player, target) >= 0 ? 1 : -1;
				})
				.forResult();
			if (!result?.bool) {
				trigger.getParent().targets.push(target);
				trigger.getParent().triggeredTargets2.push(target);
				trigger.directHit.push(target);
				game.log(target, "成为了", card, "的额外目标");
			}
		},
	},
};

export const translate = {
	re_fuhuanghou: "界伏寿",
	re_fuhuanghou_prefix: "界",
	reqiuyuan: "求援",
	reqiuyuan_info: "当你成为【杀】的目标时，你可选择另一名其他角色。除非该角色交给你一张除【杀】以外的基本牌，否则其也成为此【杀】的目标且该角色不能响应此【杀】。",
	rezhuikong: "惴恐",
	rezhuikong_info: "其他角色的准备阶段开始时，若你已受伤，你可与其拼点：若你赢，本回合该角色只能对自己使用牌；若你没赢，你获得其拼点的牌，然后其视为对你使用一张【杀】。",
	"#rezhuikong1": "曹贼！你怎可如此不尊汉室！",
	"#rezhuikong2": "密信之事，不可被曹贼知晓。",
	"#reqiuyuan1": "陛下，我不想离开。",
	"#reqiuyuan2": "将军此事，可有希望。",
	"#re_fuhuanghou:die": "这幽禁之地，好冷……",
};

export const characterTitle = {
	re_fuhuanghou: "孤注一掷",
};

export const rank = "bp";

export const rarity = "rare";
