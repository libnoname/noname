import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	huangjinleishi: {
		sex: "female",
		group: "qun",
		hp: 3,
		skills: ["fulu", "fuji"],
		names: "null|null-null|null",
	},
};

export const skill = {
	fulu: {
		trigger: { player: "useCard1" },
		filter(event, player) {
			if (event.card.name === "sha" && !game.hasNature(event.card)) {
				return true;
			}
		},
		audio: true,
		check(event, player) {
			let eff = 0;
			for (const target of event.targets) {
				const eff1 = get.damageEffect(target, player, player);
				const eff2 = get.damageEffect(target, player, player, "thunder");
				eff += eff2;
				eff -= eff1;
			}
			return eff >= 0;
		},
		async content(event, trigger, player) {
			game.setNature(trigger.card, "thunder");
			if (get.itemtype(trigger.card) === "card") {
				const next = game.createEvent("fulu_clear");
				next.card = trigger.card;
				event.next.remove(next);
				trigger.after.push(next);
				next.setContent(async ({ card }) => {
					game.setNature(card, []);
				});
			}
		},
	},
	fuji: {
		trigger: { global: "damageBegin1" },
		filter(event) {
			return event.source && event.source.isIn() && event.hasNature("thunder");
		},
		check(event, player) {
			return get.attitude(player, event.source) > 0 && get.attitude(player, event.player) < 0;
		},
		prompt(event) {
			return `${get.translation(event.source)}即将对${get.translation(event.player)}造成伤害，${get.prompt("fuji")}`;
		},
		logTarget: "source",
		async content(event, trigger, player) {
			trigger.source.judge().callback = lib.skill.fuji.callback;
		},
		async callback(event, trigger, player) {
			const evt = event.getParent(2);
			switch (event.judgeResult.color) {
				case "black":
					evt._trigger.num++;
					break;

				case "red":
					evt._trigger.source.gain(event.card, "gain2");
					break;
				default:
					break;
			}
		},
	},
};

export const translate = {
	huangjinleishi: "黄巾雷使",
	fulu: "符箓",
	fulu_info: "当你声明使用普通【杀】后，你可以将此【杀】改为雷【杀】。",
	fuji: "助祭",
	fuji_info: "当一名角色造成雷属性伤害时，你可以令其进行判定，若结果为黑色，此伤害+1；若结果为红色，该角色获得判定牌。",
};

export const characterTitle = {
	huangjinleishi: "雷祭之姝",
};

export const characterIntro = {
	huangjinleishi: "黄巾军中负责施法的女祭司二人组。",
};

export const rank = "bp";

export const rarity = "junk";
