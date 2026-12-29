import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	huatuo: {
		sex: "male",
		group: "qun",
		hp: 3,
		skills: ["qingnang", "jijiu"],
	},
};

export const skill = {
	qingnang: {
		audio: 2,
		audioname: ["sxrm_guanyu"],
		enable: "phaseUse",
		filterCard: true,
		usable: 1,
		check(card) {
			return 9 - get.value(card);
		},
		filterTarget(card, player, target) {
			if (target.hp >= target.maxHp) {
				return false;
			}
			return true;
		},
		async content(event, trigger, player) {
			await event.target.recover();
		},
		ai: {
			order: 9,
			result: {
				target(player, target) {
					if (target.hp === 1) {
						return 5;
					}
					if (player === target && player.countCards("h") > player.hp) {
						return 5;
					}
					return 2;
				},
			},
			threaten: 2,
		},
	},
	jijiu: {
		mod: {
			aiValue(player, card, num) {
				if (get.name(card) !== "tao" && get.color(card) !== "red") {
					return;
				}
				const cards = player.getCards("hs", card => get.name(card) === "tao" || get.color(card) === "red");
				cards.sort((a, b) => (get.name(a) === "tao" ? 1 : 2) - (get.name(b) === "tao" ? 1 : 2));
				const geti = () => {
					if (cards.includes(card)) {
						cards.indexOf(card);
					}
					return cards.length;
				};
				return Math.max(num, [6.5, 4, 3, 2][Math.min(geti(), 2)]);
			},
			aiUseful(...args) {
				return lib.skill.jijiu.mod?.aiValue?.(...args);
			},
		},
		locked: false,
		audio: 2,
		audioname: ["re_huatuo"],
		audioname2: { old_huatuo: "jijiu_re_huatuo" },
		enable: "chooseToUse",
		viewAsFilter(player) {
			return player !== _status.currentPhase && player.hasCards("hes", { color: "red" });
		},
		filterCard(card) {
			return get.color(card) === "red";
		},
		position: "hes",
		viewAs: { name: "tao" },
		prompt: "将一张红色牌当桃使用",
		check(card) {
			return 15 - get.value(card);
		},
		ai: {
			threaten: 1.5,
		},
	},
	jijiu_re_huatuo: { audio: 2 },
};

export const translate = {
	huatuo: "华佗",
	qingnang: "青囊",
	jijiu: "急救",
	qingnang_info: "出牌阶段限一次，你可以弃置一张手牌并令一名角色回复1点体力。",
	jijiu_info: "你的回合外，你可以将一张红色牌当做【桃】使用。",
	"#qingnang1": "早睡早起，方能养生。",
	"#qingnang2": "越老越要补啊。",
	"#jijiu1": "别紧张，有老夫呢。",
	"#jijiu2": "救人一命，胜造七级浮屠。",
	"#huatuo:die": "医者……不能自医啊……",
	"#puji1": "悬壶济世，普渡众生。",
	"#puji2": "祛病除魔，妙手回春。",
};

export const characterTitle = {
	huatuo: "神医",
};

export const characterIntro = {
	huatuo: "字元化，一名旉，沛国谯人，“建安三神医”之一。集平生之所得著《青囊经》，现已失传。",
};

export const rank = "c";

export const rarity = "junk";
