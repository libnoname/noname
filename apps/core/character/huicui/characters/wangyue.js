import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	wangyue: {
		sex: "female",
		group: "shu",
		hp: 3,
		skills: ["huguan", "mingluan"],
	},
};

export const skill = {
	mingluan: {
		audio: 2,
		trigger: { global: "phaseJieshuBegin" },
		direct: true,
		filter(event, player) {
			const bool = game.getGlobalHistory("changeHp", evt => evt.getParent().name == "recover" && evt.changedHp > 0).length;
			return player != event.player && event.player.isIn() && bool && player.hasCards("he");
		},
		async content(event, trigger, player) {
			let he = player.getCards("he"),
				disval = 0,
				dis = 0,
				spare = 30,
				use = true;
			for (let i of he) {
				let val = get.value(i, player);
				if (val < 6 && get.position(i) == "h") {
					dis++;
					disval += val;
				} else if (val < spare) {
					spare = val;
				}
			}
			if (!dis) {
				dis = 1;
				disval = spare;
				spare = -1;
			}
			let draw = Math.min(trigger.player.countCards("h"), 5 + dis - player.countCards("h"));
			if (6 * draw < disval) {
				use = false;
			}
			const next = player.chooseToDiscard("he", get.prompt("mingluan"), "弃置任意张牌，并摸等同于" + get.translation(trigger.player) + "手牌数的牌（至多摸至五张）", [1, Infinity], "allowChooseAll");
			next.set("ai", function (card) {
				let val = get.value(card, player);
				if (val < 0 && card.name !== "du") {
					return 30;
				}
				if (!_status.event.use) {
					return 0;
				}
				if (ui.selected.cards.length) {
					if (get.position(card) !== "h") {
						return 0;
					}
					return 6 - val;
				}
				if (_status.event.spare < 0 || get.position(card) === "h") {
					return 30 - val;
				}
				return 0;
			})
				.set("spare", spare)
				.set("use", use);
			next.logSkill = ["mingluan", trigger.player];
			const result = await next.forResult();
			if (result.bool) {
				const num = trigger.player.countCards("h"),
					num2 = 5 - player.countCards("h");
				if (num > 0 && num2 > 0) {
					await player.draw(Math.min(num, num2));
				}
			}
		},
	},
};

export const translate = {
	wangyue: "王悦",
	mingluan: "鸣鸾",
	mingluan_info: "其他角色的结束阶段开始时，若有角色于本回合内回复过体力，则你可以弃置任意张牌，然后摸X张牌（X为当前角色的手牌数，且至多摸至五张）。",
	"#mingluan1": "鸾笺寄情，笙歌动心。",
	"#mingluan2": "鸾鸣轻歌，声声悦耳。",
	"#wangyue:die": "这次比试不算，再来……",
	"#huguan_wangyue1": "此战虽险，悦亦可助之。",
	"#huguan_wangyue2": "葭萌关外，同君携手。",
};

export const characterTitle = {
	wangyue: "温乎如莹",
};

export const characterIntro = {
	wangyue: "王悦是在《花关索传》中登场的虚拟人物，盗贼王令公的两个女儿之一，王桃的妹妹，与姐姐都是关索之妻。姐妹俩原为卢塘寨山贼，以武艺与美貌而闻名，被众多男性求婚却皆不与理睬。她们在关索回西川认父途中与关索交手时不敌，因意气投合而一齐下嫁。虽为架空之人物，但四川省内有记述夫妻三人共同守护葭萌关一事，民间亦流传如夫妻三人曾共同参与诸葛亮之南蛮征伐等轶事。",
};

export const rank = "b";

export const rarity = "rare";
