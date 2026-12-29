import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	ahuinan: {
		sex: "male",
		group: "qun",
		hp: 4,
		skills: ["jueman"],
		names: "null|null",
	},
};

export const skill = {
	//阿会喃
	jueman: {
		audio: 2,
		trigger: { global: "phaseEnd" },
		forced: true,
		direct: true,
		filter(event, player) {
			var history = game.getGlobalHistory("useCard", evt => {
				return get.type(evt.card) == "basic";
			});
			if (history.length < 2) {
				return false;
			}
			var users = history.slice(0, 2).map(i => i.player);
			var list = users.filter(user => user == player);
			if (list.length == 1) {
				return true;
			}
			if (list.length == 0) {
				var evtx = history[2];
				if (evtx) {
					var name = evtx.card.name,
						nature = evtx.card.nature;
					if (evtx && player.hasUseTarget({ name: name, nature: nature, isCard: true })) {
						return true;
					}
				}
			}
			return false;
		},
		async content(event, trigger, player) {
			const history = game.getGlobalHistory("useCard", evt => {
				return get.type(evt.card) == "basic";
			});
			const list = history
				.slice(0, 2)
				.map(i => i.player)
				.filter(user => user == player);
			if (list.length == 1) {
				player.logSkill("jueman");
				await player.draw();
			} else if (list.length == 0) {
				const evtx = history[2],
					name = evtx.card.name,
					nature = evtx.card.nature;
				await player.chooseUseTarget({ name: name, nature: nature, isCard: true }, true).set("logSkill", "jueman");
			}
		},
	},
};

export const translate = {
	ahuinan: "阿会喃",
	jueman: "蟨蛮",
	jueman_info: "锁定技，一名角色的回合结束时，若本回合被使用过的基本牌数不小于2，且前两张基本牌的使用者：均不为你，你视为使用本回合被使用的第三张基本牌；有且仅有其中之一为你，你摸一张牌。",
	"#jueman1": "伤人之蛇蝎，向来善藏行。",
	"#jueman2": "我不欲伤人，奈何人自伤。",
	"#ahuinan:die": "什么？大王要杀我？",
};

export const characterTitle = {
	ahuinan: "维绳握雾",
};

export const characterIntro = {
	ahuinan: "阿会喃，小说《三国演义》及其衍生作品中的角色，南蛮王孟获属下大将，第三洞元帅；与董荼那等人一起担任孟获的援军出征，但是被俘虏，又被诸葛亮释放，再次出战时，被唾骂不知羞耻，面红耳赤的退军。后同董荼那共同绑架孟获献于蜀军，却被诸葛亮在其二人与孟获的重要性间权衡后出卖了他们，放走了孟获，使其为孟获所杀。",
};

export const rank = "d";

export const rarity = "junk";
