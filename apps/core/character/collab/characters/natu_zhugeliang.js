import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	natu_zhugeliang: {
		sex: "male",
		group: "shu",
		hp: 3,
		skills: ["natuxing", "natufu"],
		names: "诸葛|亮",
		clans: ["琅琊诸葛氏"],
	},
};

export const skill = {
	natuxing: {
		audio: 2,
		locked: false,
		forced: true,
		trigger: {
			player: ["enterGame", "useCard"],
			global: "phaseBefore",
		},
		isXing(card) {
			const info = lib.card[card.name];
			if (!info || (info.type != "trick" && info.type != "delay")) {
				return false;
			}
			if (info.notarget) {
				return false;
			}
			return info.selectTarget != undefined;
		},
		filter(event, player) {
			if (event.name == "useCard") {
				return !player.hasCards("h", card => card.hasGaintag("natuxing"));
			}
			return event.name != "phase" || game.phaseNumber == 0;
		},
		async content(event, trigger, player) {
			if (trigger.name == "useCard") {
				trigger.directHit.addArray(game.players);
				game.log(trigger.card, "不可被响应");
			} else {
				const cards = [];
				for (let i = 0; i < ui.cardPile.childNodes.length; i++) {
					const card = ui.cardPile.childNodes[i];
					if (get.info(event.name).isXing(card) && !cards.map(card => get.name(card)).includes(card.name)) {
						cards.push(card);
					}
				}
				if (cards.length) {
					await player.gain({ cards, animate: "draw", gaintag: [event.name] });
				}
			}
		},
		mod: {
			ignoredHandcard(card, player) {
				if (card.hasGaintag("natuxing")) {
					return true;
				}
			},
			cardDiscardable(card, player, name) {
				if (card.hasGaintag("natuxing")) {
					return false;
				}
			},
			cardEnabled(card, player) {
				const cards = [card];
				if (Array.isArray(card.cards)) {
					cards.addArray(card.cards);
				}
				if (cards?.some(card => card.hasGaintag("natuxing"))) {
					return false;
				}
			},
			cardUsable(card, player) {
				if (!player.hasCards("h", card => card.hasGaintag("natuxing"))) {
					return Infinity;
				}
			},
			targetInRange(card, player) {
				if (!player.hasCards("h", card => card.hasGaintag("natuxing"))) {
					return true;
				}
			},
		},
		group: "natuxing_clear",
		subSkill: {
			clear: {
				audio: "natuxing",
				forced: true,
				trigger: { source: "damageSource" },
				usable(skill, player) {
					return player.countHistory("useCard", evt => get.is.damageCard(evt.card));
				},
				filter(event, player) {
					return player.hasCards("h", card => card.hasGaintag("natuxing"));
				},
				async content(event, trigger, player) {
					const card = player.getCards("h", card => card.hasGaintag("natuxing")).randomGet();
					player.removeGaintag("natuxing", card);
				},
			},
		},
	},
	natufu: {
		audio: 2,
		trigger: { player: "useCardAfter" },
		filter(event, player) {
			if (get.type2(event.card) != "trick") {
				return false;
			}
			const bool1 = !player.hasCards("h", card => card.hasGaintag("natuxing") && card.name == event.card.name) && game.hasPlayer(current => current.isMinHp(true) && current.isDamaged());
			const bool2 = !game.hasPlayer(current => {
				if (current == player) {
					return false;
				}
				return current.hasAllHistory("useCard", evt => evt.card.name == event.card.name);
			});
			return bool1 || bool2;
		},
		prompt2(event, player) {
			let str = "",
				num = 1;
			const bool11 = !player.hasCards("h", card => card.hasGaintag("natuxing") && card.name == event.card.name);
			const bool1 = bool11 && game.hasPlayer(current => current.isMinHp(true) && current.isDamaged());
			const bool2 = !game.hasPlayer(current => {
				if (current == player) {
					return false;
				}
				return current.hasAllHistory("useCard", evt => evt.card.name == event.card.name);
			});
			if (bool11 && bool2) {
				num++;
			}
			if (bool1) {
				str += `令体力值唯一最小的角色回复${num}点体力`;
			}
			if (bool2) {
				str += `对一名角色造成${num}点火焰伤害`;
			}
			return str;
		},
		check(event, player) {
			let num = 1;
			let effect = 0;
			const bool11 = !player.hasCards("h", card => card.hasGaintag("natuxing") && card.name == event.card.name);
			const bool1 = bool11 && game.hasPlayer(current => current.isMinHp(true) && current.isDamaged());
			const bool2 = !game.hasPlayer(current => {
				if (current == player) {
					return false;
				}
				return current.hasAllHistory("useCard", evt => evt.card.name == event.card.name);
			});
			if (bool11 && bool2) {
				num++;
			}
			if (bool1) {
				const target = game.findPlayer(current => current.isMinHp(true) && current.isDamaged());
				effect += get.recoverEffect(target, player, player) * num;
			}
			if (bool2) {
				const nums = game.filterPlayer().map(current => get.damageEffect(current, player, player, "fire") * 2);
				nums.sort((a, b) => b - a);
				effect += nums[0];
			}
			return effect;
		},
		async content(event, trigger, player) {
			let num = 1;
			const bool11 = !player.hasCards("h", card => card.hasGaintag("natuxing") && card.name == trigger.card.name);
			const bool1 = bool11 && game.hasPlayer(current => current.isMinHp(true) && current.isDamaged());
			const bool2 = !game.hasPlayer(current => {
				if (current == player) {
					return false;
				}
				return current.hasAllHistory("useCard", evt => evt.card.name == trigger.card.name);
			});
			if (bool11 && bool2) {
				player.popup("乘势");
				num++;
			}
			if (bool1) {
				const target = game.findPlayer(current => current.isMinHp(true) && current.isDamaged());
				if (target?.isIn()) {
					await target.recover(num);
				}
			}
			if (bool2) {
				const result = await player
					.chooseTarget({
						forced: true,
						prompt: `抚：对一名角色造成${num}点火焰伤害`,
						ai(target) {
							const player = get.player();
							return get.event().num * get.damageEffect(target, player, player, "fire");
						},
					})
					.set("num", num)
					.forResult();
				if (result?.bool && result.targets?.length) {
					const target = result.targets[0];
					player.line(target);
					await target.damage(num, "fire");
				}
			}
		},
	},
};

export const translate = {
	natu_zhugeliang: "那兔诸葛亮",
	natu_zhugeliang_prefix: "那兔",
	natuxing: "兴",
	natuxing_info: "游戏开始时，你获得牌堆中所有牌名的能够指定目标的锦囊牌各一张，称为“兴”（不可使用或弃置且不计入手牌上限）。每回合限X次（X为你本回合使用伤害牌数），你造成伤害后，随机令一张“兴”可使用。若你的手牌中没有不可使用的“兴”，你使用牌无距离次数限制且不可被响应。",
	natufu: "抚",
	natufu_info: `你使用锦囊牌后，可发动此技能。若此牌：1.与你手牌中的“兴”牌名均不同，你令体力值唯一最小的角色回复1点体力；2.本局游戏仅你使用过此牌名的牌，你对一名角色造成1点火属性伤害。${get.poptip("rule_chengshi")}：本次执行效果中所有数字+1。`,
	"#natuxing1": "每一次谋划，都是为了更好的明天。",
	"#natuxing2": "为了汉室兴复，为了天下九州。",
	"#natufu1": "天下百姓安乐，种花家才会太平。",
	"#natufu2": "为了亲们的太平，我愿穷尽此生。",
	"#natu_zhugeliang:die": "美好的明夫，亲们还要更努力呀。",
};

export const characterTitle = {
	natu_zhugeliang: "鞠躬尽瘁",
};

export const characterIntro = {
	natu_zhugeliang: "那年乱世，诸葛亮兔手握最弱剧本，却玩出最燃逆袭。摇羽扇，定天下，联合江东鼠酱，一举击碎刺猬家的野心。草船借箭是他的腹黑，六出祁山是他的执念。即便最后一刻血条见底，他也从未放弃。这只傲骨免子，用一生擦亮了蜀兔家的招牌！",
};

export const rank = "a";

export const rarity = "legend";
