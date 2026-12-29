import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	zhangheng: {
		sex: "male",
		group: "qun",
		hp: 8,
		skills: ["dangzai", "liangjue"],
	},
};

export const skill = {
	//张横
	dangzai: {
		audio: 2,
		trigger: { player: "phaseUseBegin" },
		filter(event, player) {
			return (
				!player.isDisabledJudge() &&
				game.hasPlayer(function (current) {
					return (
						current != player &&
						current.countCards("j", function (card) {
							return player.canAddJudge(card);
						}) > 0
					);
				})
			);
		},
		async cost(event, trigger, player) {
			event.result = await player
				.chooseTarget(
					function (card, player, target) {
						return (
							target != player &&
							target.countCards("j", function (card) {
								return player.canAddJudge(card);
							}) > 0
						);
					},
					get.prompt(event.skill),
					"将一名其他角色判定区内的任意张牌移动到你的判定区内"
				)
				.forResult();
		},
		async content(event, trigger, player) {
			const target = event.targets[0];
			const result = await player
				.choosePlayerCard(target, "j", true, [1, Infinity])
				.set("filterButton", function (button) {
					return _status.event.player.canAddJudge(button.link);
				})
				.forResult();
			if (result.bool && result.cards) {
				while (result.cards.length) {
					const card = result.cards.shift();
					target.$give(card, player);
					await game.delay();
					const name = card.viewAs || card.name;
					if (card.name != name) {
						await player.addJudge(name, card);
					} else {
						await player.addJudge(card);
					}
				}
			}
		},
	},
	liangjue: {
		audio: 2,
		trigger: {
			player: "loseAfter",
			global: ["equipAfter", "addJudgeAfter", "gainAfter", "loseAsyncAfter", "addToExpansionAfter"],
		},
		forced: true,
		getIndex(event, player, triggername) {
			let num = 0;
			if (event.player == player) {
				if (event.name == "equip" && get.color(event.card, player) == "black") {
					num++;
				}
				if (event.name == "addJudge" && get.color(event.cards[0], player) == "black") {
					num++;
				}
			}
			if (!event.getl) {
				return num;
			}
			let evt = event.getl(player);
			if (evt.es && evt.es.length) {
				for (var i of evt.es) {
					if (get.color(i, player) == "black") {
						num++;
					}
				}
			}
			if (evt.js && evt.js.length) {
				for (var i of evt.js) {
					if (get.color(i, player) == "black") {
						num++;
					}
				}
			}
			return num;
		},
		async content(event, trigger, player) {
			await player.draw(2);
			if (player.hp > 1) {
				await player.loseHp();
			}
		},
	},
	//狼灭
	langmie: {
		audio: 2,
		trigger: { global: "phaseUseEnd" },
		filter(event, player) {
			if (player === event.player || !player.hasCards("he")) {
				return false;
			}
			const map = {};
			const list = event.player.getHistory("useCard", evt => {
				const phaseUseEvent = evt.getParent("phaseUse");
				return phaseUseEvent === event;
			});
			for (const evt of list) {
				const name = get.type2(evt.card, false);
				if (!map[name]) {
					map[name] = true;
					continue;
				}
				return true;
			}
		},
		frequent: true,
		async content(event, trigger, player) {
			await player.draw();
		},
		group: "langmie_damage",
	},
	langmie_damage: {
		audio: "langmie",
		trigger: { global: "phaseEnd" },
		sourceSkill: "langmie",
		filter(event, player) {
			return event.player !== player && (event.player.getStat("damage") || 0) > 1 && player.hasCards("he");
		},
		async cost(event, trigger, player) {
			const next = player
				.chooseToDiscard({
					position: "he",
					chooseonly: true,
					prompt: get.prompt("langmie", trigger.player),
					prompt2: "弃置一张牌并对其造成1点伤害",
					ai: card => {
						if (!_status.event.goon) {
							return 0;
						}
						return 7 - get.value(card);
					},
				})
				.set("goon", get.damageEffect(trigger.player, player, player) > 0);
			event.result = await next.forResult();
			event.result.targets = [trigger.player];
		},
		async content(event, trigger, player) {
			await player.discard(event.cards);
			await trigger.player.damage();
		},
		ai: { expose: 0.2 },
	},
};

export const translate = {
	langmie: "狼灭",
	langmie_damage: "狼灭",
	langmie_info: "其他角色的出牌阶段结束时，若其本阶段内使用过的牌中有类型相同的牌，则你可以摸一张牌；其他角色的结束阶段开始时，若其本回合内造成的伤害大于1，则你可以弃置一张牌并对其造成1点伤害。",
	zhangheng: "张横",
	dangzai: "挡灾",
	dangzai_info: "出牌阶段开始时，你可将一名其他角色判定区内的任意张牌移动至你的判定区内。",
	liangjue: "粮绝",
	liangjue_info: "锁定技，一张黑色牌进入或者离开你的判定区或装备区后，你摸两张牌，然后若你的体力值大于1，你失去1点体力。",
	"#dangzai1": "此处有我，休得放肆！",
	"#dangzai2": "退后，让我来！",
	"#liangjue1": "行军者，切不可无粮！",
	"#liangjue2": "粮尽援绝，须另谋出路。",
	"#zhangheng:die": "军粮匮乏……",
	"#langmie1": "群狼四起，灭其一威众。",
	"#langmie2": "贪狼强力，寡义而趋利。",
};

export const characterTitle = {
	zhangheng: "戾鹘枭鹰",
};

export const characterIntro = {
	zhangheng: "张横，生卒年不详，武威郡姑臧人，东汉末年凉州军阀之一。与梁兴、贾诩、段煨乃是同乡。建安三年（198），张横与梁兴、段煨等斩杀李傕。十六年（211），同韩遂、马超联合，起兵反抗曹操，兵败后不知所终。",
};

export const rank = "b";

export const rarity = "rare";
