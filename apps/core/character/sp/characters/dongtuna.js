import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	dongtuna: {
		sex: "male",
		group: "qun",
		hp: 4,
		skills: ["oljianman"],
		names: "null|null",
	},
};

export const skill = {
	//董荼那
	oljianman: {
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
				var target = users.filter(user => user != player)[0];
				return target && target.isIn() && target.countDiscardableCards(player, "he");
			}
			if (list.length == 2) {
				return history.slice(0, 2).some(evt => {
					var card = evt.card;
					return player.hasUseTarget({
						name: card.name,
						nature: card.nature,
						isCard: true,
					});
				});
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
				const users = history.slice(0, 2).map(i => i.player);
				const target = users.filter(user => user != player)[0];
				player.logSkill("oljianman", target);
				await player.discardPlayerCard(target, "he", true);
				event.finish();
				return;
			} else if (list.length == 2) {
				const evts = history.slice(0, 2);
				const vcard = [];
				for (const evt of evts) {
					const card = evt.card;
					if (vcard.length && vcard[0][2] == card.name && vcard[0][3] == card.nature) {
						continue;
					}
					if (player.hasUseTarget({ name: card.name, nature: card.nature, isCard: true })) {
						vcard.push(["基本", "", card.name, card.nature]);
					}
				}
				let result;
				if (vcard.length == 1) {
					event._result = { bool: true, links: [vcard[0]] };
					result = event._result;
				} else {
					result = await player
						.chooseButton(["鹣蛮：视为使用其中一张牌", [vcard, "vcard"]])
						.set("ai", function (button) {
							return _status.event.player.getUseValue({
								name: button.link[2],
								nature: button.link[3],
							});
						})
						.forResult();
				}
				if (result.bool) {
					const card = { name: result.links[0][2], nature: result.links[0][3], isCard: true };
					await player
						.chooseUseTarget(card, true)
						.set("logSkill", "oljianman")
						.set("prompt", "鹣蛮：选择" + get.translation(card) + "的目标");
				}
			} else {
				event.finish();
			}
		},
	},
};

export const translate = {
	dongtuna: "董荼那",
	oljianman: "鹣蛮",
	oljianman_info: "锁定技，一名角色的回合结束时，若本回合被使用过的基本牌数不小于2，且前两张基本牌的使用者：均为你，你视为使用其中的一张牌；有且仅有其中之一为你，你弃置另一名使用者一张牌。",
	"#oljianman1": "鹄巡山野，见腐羝而聒鸣！",
	"#oljianman2": "我蛮夷也，进退可无矩。",
	"#dongtuna:die": "孟获小儿，安敢杀我！",
};

export const characterTitle = {
	dongtuna: "铅刀拿云",
};

export const characterIntro = {
	dongtuna: "董荼那，小说《三国演义》及其衍生作品中的角色，南蛮王孟获属下大将，第二洞元帅；与阿会喃等人一起担任孟获的援军出征，但是被俘虏，又被诸葛亮释放，再次出战时，被唾骂不知羞耻，面红耳赤的退军。后同阿会喃共同绑架孟获献于蜀军，却被诸葛亮在其二人与孟获的重要性间权衡后出卖了他们，放走了孟获，使其为孟获所杀。",
};

export const rank = "d";

export const rarity = "junk";
