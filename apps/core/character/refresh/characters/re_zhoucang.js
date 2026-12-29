import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	re_zhoucang: {
		sex: "male",
		group: "shu",
		hp: 4,
		skills: ["rezhongyong"],
	},
};

export const skill = {
	rezhongyong: {
		trigger: { player: "useCardAfter" },
		audio: 2,
		direct: true,
		filter(event, player) {
			return event.card.name == "sha";
		},
		async content(event, trigger, player) {
			const { cards } = event;
			const usedCards = trigger.cards.filterInD();
			let allCards = usedCards.slice();
			game.countPlayer2(function (current) {
				current.getHistory("useCard", function (evt) {
					if (evt.card.name == "shan" && evt.getParent(3) == trigger) {
						allCards.addArray(evt.cards.filterInD("od"));
					}
				});
			});
			if (!allCards.length) {
				return;
			}
			const targetResult = await player
				.chooseTarget(get.prompt2("rezhongyong"), "令一名其他角色获得" + get.translation(allCards), function (card, player, target) {
					return !_status.event.source.includes(target) && target != player;
				})
				.set("ai", function (target) {
					return get.attitude(_status.event.player, target);
				})
				.set("source", trigger.targets)
				.forResult();
			if (targetResult.bool) {
				const target = targetResult.targets[0];
				player.logSkill("rezhongyong", target);
				target.gain(allCards, "gain2");
				let red = false,
					black = false;
				for (const i of allCards) {
					const color = get.color(i, false);
					if (color == "red") {
						red = true;
					}
					if (color == "black") {
						black = true;
					}
					if (red && black) {
						break;
					}
				}
				if (red) {
					target
						.chooseToUse("是否使用一张杀？", { name: "sha" })
						.set("filterTarget", function (card, player, target) {
							return target != _status.event.sourcex && _status.event.sourcex.inRange(target) && lib.filter.targetEnabled.apply(this, arguments);
						})
						.set("sourcex", player)
						.set("addCount", false);
				}
				if (black) {
					target.draw();
				}
			}
		},
	},
};

export const translate = {
	re_zhoucang: "界周仓",
	re_zhoucang_prefix: "界",
	rezhongyong: "忠勇",
	rezhongyong_info: "当你使用【杀】后，你可以将此【杀】以及目标角色使用的【闪】交给另一名其他角色，若其获得的牌中有红色，则其可以对你攻击范围内的角色使用一张【杀】。若其获得的牌中有黑色，其摸一张牌。",
	"#rezhongyong1": "赤兔北奔，马踏鼠胆之辈！",
	"#rezhongyong2": "青龙夜照，刀斩悖主之贼！",
	"#re_zhoucang:die": "愿随将军赴死！",
};

export const characterTitle = {
	re_zhoucang: "披肝沥胆",
};

export const rank = "bm";

export const rarity = "rare";
