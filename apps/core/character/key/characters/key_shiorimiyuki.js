import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	key_shiorimiyuki: {
		sex: "female",
		group: "key",
		hp: 3,
		skills: ["shiorimiyuki_banyin", "shiorimiyuki_tingxian"],
		names: "关根|诗织-入江|美雪",
	},
};

export const skill = {
	//关根诗织&入江美雪
	shiorimiyuki_banyin: {
		audio: 2,
		trigger: { player: ["damageEnd", "recoverEnd"] },
		filter(event, player) {
			return game.hasPlayer(current => {
				return current != player && current.isDamaged();
			});
		},
		async cost(event, trigger, player) {
			event.result = await player
				.chooseTarget(get.prompt(event.skill), "令一名其他角色回复1点体力", lib.filter.notMe)
				.set("ai", target => {
					let player = _status.event.player;
					return get.recoverEffect(target, player, player);
				})
				.forResult();
		},
		async content(event, trigger, player) {
			const target = event.targets[0];
			target.recover();
		},
	},
	shiorimiyuki_tingxian: {
		audio: 2,
		trigger: { player: "phaseUseBegin" },
		async cost(event, trigger, player) {
			const { control, index } = await player
				.chooseControl("一张", "两张", "三张", "cancel2")
				.set("prompt", get.prompt2(event.skill))
				.set("ai", () => {
					let player = _status.event.player;
					let max = Math.min(player.hp + 1, player.maxHp);
					let min = Math.min(Math.max(max - 2, max - player.hp), 3);
					if (min) {
						return min - 1;
					}
					return 3;
				})
				.forResult();
			if (control != "cancel2") {
				event.result = { bool: true, cost_data: index };
			}
		},
		async content(event, trigger, player) {
			let num = 1 + event.cost_data;
			await player.draw(num).set("gaintag", ["shiorimiyuki_tingxian"]);
			await player.recover();
			player.addTempSkill("shiorimiyuki_tingxian2", "phaseUseAfter");
		},
		group: "shiorimiyuki_tingxian1",
	},
	shiorimiyuki_tingxian1: { audio: true },
	shiorimiyuki_tingxian2: {
		audio: true,
		trigger: { player: "phaseUseEnd" },
		forced: true,
		charlotte: true,
		mod: {
			aiOrder(player, card, num) {
				if (get.itemtype(card) == "card" && card.hasGaintag("shiorimiyuki_tingxian")) {
					return num + 2;
				}
			},
			aiValue(player, card, num) {
				if (get.itemtype(card) == "card" && card.hasGaintag("shiorimiyuki_tingxian")) {
					return 0;
				}
			},
		},
		filter(event, player) {
			return (
				player.countCards("h", card => {
					return card.hasGaintag("shiorimiyuki_tingxian");
				}) > 0
			);
		},
		async content(event, trigger, player) {
			player.removeGaintag("shiorimiyuki_tingxian");
			await player.loseHp(player.countCards("h", card => card.hasGaintag("shiorimiyuki_tingxian")));
		},
	},
};

export const translate = {
	key_shiorimiyuki: "关根诗织&入江美雪",
	key_shiorimiyuki_ab: "关根入江",
	shiorimiyuki_banyin: "伴音",
	shiorimiyuki_banyin_info: "当你受到伤害或回复体力后，你可令一名其他角色回复1点体力。",
	shiorimiyuki_tingxian: "铤险",
	shiorimiyuki_tingxian_info: "出牌阶段开始时，你可以摸至多三张牌。若如此做，你回复1点体力，且此阶段结束时你失去X点体力。（X为你得到的牌中仍在手牌区的牌的数量）",
	shiorimiyuki_tingxian2: "铤险",
	"#shiorimiyuki_banyin1": "おふたり、おめでとうございまーす！！",
	"#shiorimiyuki_banyin2": "お二人ともすごく素敵です！！",
	"#shiorimiyuki_tingxian1": "ですよねー！では、みゆきちで／え？　あたしが何！？",
	"#shiorimiyuki_tingxian2": "うわっ、こいつひさ子先輩にキレたっ！／逃げたほうがいいよ！",
	"#key_shiorimiyuki:die": "呜啊啊啊啊啊啊——",
};

export const rank = "bp";

export const rarity = "legend";
