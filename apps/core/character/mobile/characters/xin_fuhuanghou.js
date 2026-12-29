import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	xin_fuhuanghou: {
		sex: "female",
		group: "qun",
		hp: 3,
		skills: ["xinzhuikong", "xinqiuyuan"],
	},
};

export const skill = {
	//界伏寿
	xinzhuikong: {
		audio: 2,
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
					if (cards[i].number > 7 && useful < 7) {
						return true;
					}
				}
			}
			return false;
		},
		logTarget: "player",
		filter(event, player) {
			return !player.hasSkill("xinzhuikong2") && player.hp <= event.player.hp && player.canCompare(event.player);
		},
		async content(event, trigger, player) {
			player.addTempSkill("xinzhuikong2", "roundStart");
			const result = await player
				.chooseToCompare(trigger.player)
				.set("small", player.hp > 1 && get.effect(player, { name: "sha" }, trigger.player, player) > 0 && Math.random() < 0.9)
				.forResult();
			if (result.bool) {
				trigger.player.addTempSkill("zishou2");
				return;
			}
			if (result.target && get.position(result.target) == "d") {
				await player.gain(result.target, "gain2", "log");
			}
			const card = { name: "sha", isCard: true };
			if (trigger.player.canUse(card, player, false)) {
				await trigger.player.useCard(card, player, false);
			}
		},
	},
	xinzhuikong2: { charlotte: true },
	xinqiuyuan: {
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
					`交给${get.translation(player)}一张不为【杀】的基本牌，或成为${get.translation(card)}的额外目标`,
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
				game.log(target, "成为了", card, "的额外目标");
			}
		},
	},
};

export const translate = {
	xin_fuhuanghou: "手杀界伏寿",
	xin_fuhuanghou_prefix: "手杀界",
	xinzhuikong: "惴恐",
	xinzhuikong_info: "每轮限一次，其他角色的回合开始时，若其体力值不小于你，你可与其拼点。若你赢，其本回合无法使用牌指定除其以外的角色为目标；若你没赢，你获得其拼点的牌，然后其视为对你使用一张【杀】。",
	xinqiuyuan: "求援",
	xinqiuyuan_info: "当你成为【杀】的目标时，你可以令另一名其他角色交给你一张除【杀】以外的基本牌，否则其也成为此【杀】的目标。",
	"#xinzhuikong1": "万事必须小心为妙。",
	"#xinzhuikong2": "我虽妇人，亦当铲除曹贼。",
	"#xinqiuyuan1": "这是最后的希望了。",
	"#xinqiuyuan2": "诛此国贼者，加官进爵！",
	"#xin_fuhuanghou:die": "父亲大人，你竟如此优柔寡断……",
};

export const characterTitle = {
	xin_fuhuanghou: "孤注一掷",
};

export const rank = "bp";

export const rarity = "rare";
