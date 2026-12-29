import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	wuban: {
		sex: "male",
		group: "shu",
		hp: 4,
		skills: ["jintao"],
		clans: ["陈留吴氏"],
	},
};

export const skill = {
	jintao: {
		mod: {
			cardUsable(card, player, num) {
				if (card.name == "sha") {
					return num + 1;
				}
			},
			targetInRange(card) {
				if (card.name == "sha") {
					return true;
				}
			},
		},
		audio: 2,
		trigger: { player: "useCard" },
		forced: true,
		filter(event, player) {
			if (event.card.name != "sha") {
				return false;
			}
			var evt = event.getParent("phaseUse");
			if (!evt || evt.player != player) {
				return false;
			}
			var index = player
				.getHistory("useCard", function (evtx) {
					return evtx.card.name == "sha" && evtx.getParent("phaseUse") == evt;
				})
				.indexOf(event);
			return index == 0 || index == 1;
		},
		async content(event, trigger, player) {
			const evt = trigger.getParent("phaseUse");
			const index = player
				.getHistory("useCard", evtx => {
					return evtx.card.name === "sha" && evtx.getParent("phaseUse") === evt;
				})
				.indexOf(trigger);
			if (index === 0) {
				game.log(trigger.card, "伤害+1");
				if (typeof trigger.baseDamage !== "number") {
					trigger.baseDamage = 1;
				}
				trigger.baseDamage++;
			} else {
				game.log(trigger.card, "不可被响应");
				trigger.directHit.addArray(game.players);
			}
		},
	},
};

export const translate = {
	wuban: "TW吴班",
	wuban_prefix: "TW",
	jintao: "进讨",
	jintao_info: "锁定技，你使用【杀】无距离限制且次数上限+1。你于出牌阶段内使用的第一张【杀】伤害+1，第二张【杀】不可被响应。",
	"#jintao1": "一雪前耻，誓报前仇！",
	"#jintao2": "量敌而进，直讨吴境！",
	"#wuban:die": "恨，杀不尽吴狗！",
};

export const characterTitle = {
	wuban: "碧血的英豪",
};

export const characterIntro = {
	wuban: "吴班，字元雄，生卒年不详，兖州陈留郡（治今河南省开封市）人。三国时期蜀汉将领。为领军，随刘备参加伐吴之战，后又随蜀汉丞相诸葛亮参加北伐曹魏的战争，并于公元231年（建兴九年）的北伐中大破司马懿。官至骠骑将军，封绵竹侯。吴班以豪爽侠义著称于当时，又因族妹吴氏是蜀汉穆皇后，在蜀汉将领中有较高的地位。",
};

export const rank = "bp";

export const rarity = "epic";
