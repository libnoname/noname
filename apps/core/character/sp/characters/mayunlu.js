import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	mayunlu: {
		sex: "female",
		group: "shu",
		hp: 4,
		skills: ["fengpo", "mashu"],
	},
};

export const skill = {
	fengpo: {
		audio: 2,
		trigger: {
			player: "useCardToPlayered",
		},
		filter(event, player) {
			if (event.targets.length != 1 || !["sha", "juedou"].includes(event.card.name)) {
				return false;
			}
			var evtx = event.getParent();
			return !player.hasHistory(
				"useCard",
				function (evt) {
					return evt != evtx && evt.card.name == event.card.name;
				},
				evtx
			);
		},
		async cost(event, trigger, player) {
			const str1 = get.translation(trigger.card),
				str2 = get.translation(trigger.target);
			const result = await player
				.chooseControl("摸X加1伤", "摸1加X伤", "cancel2")
				.set("prompt", get.prompt(event.skill, trigger.target))
				.set("prompt2", "你可以选择一项：1.摸X张牌，令" + str1 + "的伤害+1；2.摸一张牌，令" + str1 + "的伤害+X（X为" + str2 + "的♦牌的数量）。")
				.forResult();
			if (result.control != "cancel2") {
				event.result = {
					bool: true,
					cost_data: result.index,
				};
			}
		},
		logTarget: "target",
		async content(event, trigger, player) {
			const {
				cost_data: index,
				targets: [target],
			} = event;
			const nd = target.countCards("he", { suit: "diamond" });
			let draw = 1,
				damage = 1;
			if (index == 0) {
				draw = nd;
			} else {
				damage = nd;
			}
			await player.draw(draw);
			const evt = trigger.getParent();
			if (typeof evt.baseDamage != "number") {
				evt.baseDamage = 1;
			}
			evt.baseDamage += damage;
		},
	},
	fengpo2: {
		trigger: { source: "damageBegin1" },
		sourceSkill: "fengpo",
		filter(event) {
			return event.card && (event.card.name == "sha" || event.card.name == "juedou") && event.notLink();
		},
		forced: true,
		audio: false,
		async content(event, trigger, player) {
			if (typeof player.storage.fengpo === "number") {
				trigger.num += player.storage.fengpo;
			}
		},
	},
	fengpo3: { charlotte: true },
};

export const translate = {
	mayunlu: "马云騄",
	fengpo: "凤魄",
	fengpo_info: "当你每回合首次使用【杀】或【决斗】指定唯一目标后，你可以选择一项：1.摸X张牌，令此牌的伤害值基数+1；2.摸一张牌，令此牌的伤害值基数+X（X为其♦牌的数量）。",
	"#fengpo1": "对付你，用不着我家哥哥亲自上阵！",
	"#fengpo2": "等我提枪上马，打你个落花流水！",
	"#mayunlu:die": "呜呜……是你们欺负人……",
};

export const characterTitle = {
	mayunlu: "剑胆琴心",
};

export const characterIntro = {
	mayunlu: "马腾之女，马超之妹，赵云之妻。父亲令其自幼习武，枪术非凡，寻常男子也是难以匹敌。",
};

export const rank = "bm";

export const rarity = "rare";
