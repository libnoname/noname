import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	sunshao: {
		sex: "male",
		group: "wu",
		hp: 3,
		skills: ["bizheng", "yidian"],
	},
};

export const skill = {
	//孙邵
	bizheng: {
		trigger: { player: "phaseDrawEnd" },
		direct: true,
		audio: 2,
		async content(event, trigger, player) {
			const result = await player
				.chooseTarget(get.prompt2("bizheng"), lib.filter.notMe)
				.set("ai", function (target) {
					var player = _status.event.player;
					if (player.countCards("h") > player.maxHp) {
						return 0;
					}
					var att = get.attitude(player, target);
					if (att <= 0 || target.hasSkillTag("nogain")) {
						return 0;
					}
					if (target.maxHp - target.countCards("h") >= 2) {
						return att;
					}
					return att / 2;
				})
				.forResult();
			if (result.bool) {
				var target = result.targets[0];
				event.target = target;
				player.logSkill("bizheng", target);
				await target.draw(2);
			} else {
				event.finish();
				return;
			}
			if (player.countCards("h") > player.maxHp) {
				await player.chooseToDiscard(2, "he", true);
			}
			if (target.countCards("h") > target.maxHp) {
				await target.chooseToDiscard(2, "he", true);
			}
		},
		ai: {
			expose: 0.25,
		},
	},
	yidian: {
		audio: 2,
		trigger: { player: "useCard2" },
		filter(event, player) {
			var info = get.info(event.card);
			if (info.allowMultiple == false) {
				return false;
			}
			if (event.targets && !info.multitarget) {
				for (var i = 0; i < ui.discardPile.childElementCount; i++) {
					if (ui.discardPile.childNodes[i].name == event.card.name) {
						return false;
					}
				}
				if (
					game.hasPlayer(function (current) {
						return lib.filter.targetEnabled2(event.card, player, current) && !event.targets.includes(current);
					})
				) {
					return true;
				}
			}
			return false;
		},
		direct: true,
		async content(event, trigger, player) {
			const prompt2 = "为" + get.translation(trigger.card) + "增加一个目标";
			const result = await player
				.chooseTarget(get.prompt("yidian"), function (card, player, target) {
					var player = _status.event.player;
					if (_status.event.targets.includes(target)) {
						return false;
					}
					return lib.filter.targetEnabled2(_status.event.card, player, target);
				})
				.set("prompt2", prompt2)
				.set("ai", function (target) {
					var trigger = _status.event.getTrigger();
					var player = _status.event.player;
					return get.effect(target, trigger.card, player, player);
				})
				.set("targets", trigger.targets)
				.set("card", trigger.card)
				.forResult();
			if (result.bool) {
				if (!event.isMine() && !event.isOnline()) {
					await game.delayx();
				}
				event.targets = result.targets;
			} else {
				event.finish();
				return;
			}
			if (event.targets) {
				player.logSkill("yidian", event.targets);
				trigger.targets.addArray(event.targets);
			}
		},
		ai: {
			expose: 0.25,
		},
	},
};

export const translate = {
	sunshao: "孙邵",
	bizheng: "弼政",
	bizheng_info: "摸牌阶段结束时，你可以令一名其他角色摸两张牌。然后，若你的手牌数大于体力上限，你弃置两张牌。若其的手牌数大于体力上限，其弃置两张牌。",
	yidian: "佚典",
	yidian_info: "当你使用牌选择目标时，若弃牌堆中没有与此牌名称相同的牌，则你可以为此牌增加一个目标（无距离限制）。",
	"#bizheng1": "弼亮四世，正色率下。",
	"#bizheng2": "弼佐辅君，国事政法。",
	"#yidian1": "无传书卷记，功过自有评。",
	"#yidian2": "佚以典传，千秋谁记？",
	"#sunshao:die": "此去一别，难见文举……",
};

export const characterTitle = {
	sunshao: "廊庙才",
};

export const characterIntro = {
	sunshao: "孙邵（163年－225年），字长绪，青州北海国人（今山东潍坊市昌乐县西）。原为北海相孔融的功曹，被孔融称赞为可任朝廷要职的人才，后随刘繇到达江东，继而辅佐孙权。孙权称吴王后，孙邵成为吴国首任丞相，数年后病逝。由于孙邵和当时吴国史官的关系并不是很好，因此在史书中并没有详细的记载。",
};

export const rank = "d";

export const rarity = "junk";
