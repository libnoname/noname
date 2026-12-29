import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	xin_chengpu: {
		sex: "male",
		group: "wu",
		hp: 4,
		skills: ["relihuo", "chunlao"],
	},
};

export const skill = {
	relihuo: {
		audio: 2,
		group: ["relihuo_baigei", "relihuo_damage"],
		trigger: { player: "useCard1" },
		filter(event, player) {
			if (event.card.name == "sha" && !game.hasNature(event.card)) {
				return true;
			}
		},
		check(event, player) {
			return false;
		},
		async content(event, trigger, player) {
			game.setNature(trigger.card, "fire");
			trigger.relihuo = true;
		},
	},
	relihuo_damage: {
		trigger: { source: "damageBegin1" },
		forced: true,
		audio: "relihuo",
		sourceSkill: "relihuo",
		filter(event, player) {
			return event.getParent(2).relihuo == true && event.player.isLinked();
		},
		async content(event, trigger, player) {
			trigger.num++;
		},
	},
	relihuo_baigei: {
		trigger: { player: "useCardAfter" },
		forced: true,
		audio: "relihuo",
		sourceSkill: "relihuo",
		filter(event, player) {
			if (event.card.name != "sha" || !game.hasNature(event.card, "fire")) {
				return false;
			}
			var num = 0;
			player.getHistory("sourceDamage", function (evt) {
				if (evt.card == event.card) {
					num += evt.num;
				}
			});
			return num > 1;
		},
		async content(event, trigger, player) {
			var num = 0;
			player.getHistory("sourceDamage", function (evt) {
				if (evt.card == trigger.card) {
					num += evt.num;
				}
			});
			player.loseHp(Math.floor(num / 2));
		},
	},
};

export const translate = {
	xin_chengpu: "手杀界程普",
	xin_chengpu_prefix: "手杀界",
	relihuo: "疠火",
	relihuo_damage: "疠火",
	relihuo_baigei: "疠火",
	relihuo_info: "当你使用普【杀】时，你可以将此【杀】改为火属性。若如此做，当你因执行此【杀】的效果而对横置角色造成伤害时，此伤害+1；当你使用的火【杀】结算完成后，你失去X点体力（X为你因此【杀】造成的伤害总点数的一半且向下取整）。",
	"#relihuo1": "此火只为全歼敌寇，无需妇人之仁。",
	"#relihuo2": "战胜攻取，以火修功。",
	"#xin_chengpu:die": "以暴讨贼，竟遭报应么……",
	"#chunlao_xin_chengpu1": "备下佳酿，以做庆功之用。",
	"#chunlao_xin_chengpu2": "饮此壮行酒，当立先头功。",
};

export const characterTitle = {
	xin_chengpu: "三朝虎臣",
};

export const rank = "s";

export const rarity = "legend";
