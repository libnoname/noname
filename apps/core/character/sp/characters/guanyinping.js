import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	guanyinping: {
		sex: "female",
		group: "shu",
		hp: 3,
		skills: ["huxiao", "xueji", "wuji"],
	},
};

export const skill = {
	wuji: {
		skillAnimation: true,
		animationColor: "orange",
		audio: 2,
		trigger: { player: "phaseJieshuBegin" },
		forced: true,
		juexingji: true,
		filter(event, player) {
			return player.getStat("damage") >= 3;
		},
		async content(event, trigger, player) {
			player.removeSkills("huxiao");
			await player.gainMaxHp();
			const recoverNext = player.recover();
			player.awakenSkill(event.name);
			const card = get.cardPile("qinglong", "field");
			let gainNext;
			if (card) {
				gainNext = player.gain(card, "gain2", "log");
			}
			await recoverNext;
			if (gainNext) {
				await gainNext;
			}
		},
	},
	xueji_old: {
		audio: "xueji",
		enable: "phaseUse",
		usable: 1,
		filter(event, player) {
			return player.hp < player.maxHp && player.countCards("he", { color: "red" }) > 0;
		},
		filterTarget(card, player, target) {
			return player != target && get.distance(player, target, "attack") <= 1;
		},
		selectTarget() {
			return [1, _status.event.player.maxHp - _status.event.player.hp];
		},
		position: "he",
		filterCard(card) {
			return get.color(card) == "red";
		},
		check(card) {
			return 8 - get.useful(card);
		},
		async content(event, trigger, player) {
			const { target } = event;
			await target.damage();
			await target.draw();
		},
		ai: {
			order: 7,
			result: {
				target(player, target) {
					return get.damageEffect(target, player);
				},
			},
			threaten(player, target) {
				if (target.hp == 1) {
					return 2;
				}
				if (target.hp == 2) {
					return 1.5;
				}
				return 0.5;
			},
			maixie: true,
			effect: {
				target(card, player, target) {
					if (get.tag(card, "damage")) {
						if (target.hp == target.maxHp && target.hasFriend()) {
							return [0, 1];
						}
					}
					if (get.tag(card, "recover") && player.hp >= player.maxHp - 1) {
						return [0, 0];
					}
				},
			},
		},
	},
	//FW关银屏
	oldhuxiao: {
		audio: "huxiao",
		trigger: { player: "shaMiss" },
		forced: true,
		async content(event, trigger, player) {
			if (player.stat[player.stat.length - 1].card.sha > 0) {
				player.stat[player.stat.length - 1].card.sha--;
			}
		},
	},
	oldwuji: {
		audio: "wuji",
		trigger: { player: "phaseJieshuBegin" },
		filter(event, player) {
			return player.getStat("damage") >= 3;
		},
		forced: true,
		juexingji: true,
		skillAnimation: true,
		animationColor: "orange",
		async content(event, trigger, player) {
			player.removeSkills("oldhuxiao");
			await player.gainMaxHp();
			await player.recover();
			player.awakenSkill(event.name);
		},
	},
	xueji: {
		audio: 2,
		enable: "phaseUse",
		usable: 1,
		filter(event, player) {
			return player.countCards("he", { color: "red" }) > 0;
		},
		filterTarget: true,
		selectTarget() {
			var player = _status.event.player;
			return [1, Math.max(1, player.getDamagedHp())];
		},
		position: "he",
		filterCard: { color: "red" },
		check(card) {
			return 8 - get.value(card);
		},
		multitarget: true,
		multiline: true,
		line: "fire",
		async content(event, trigger, player) {
			const { targets } = event;
			event.delay = false;
			for (let i = 0; i < targets.length; i++) {
				if (!targets[i].isLinked()) {
					await targets[i].link(true);
					event.delay = true;
				}
			}
			if (event.delay) {
				await game.delay();
			}
			await targets[0].damage("fire", "nocard");
		},
		ai: {
			damage: true,
			fireAttack: true,
			threaten: 1.5,
			order: 7,
			result: {
				target(player, target) {
					var eff = get.damageEffect(target, player, target, "fire");
					if (target.isLinked()) {
						return eff / 10;
					} else {
						return eff;
					}
				},
			},
		},
	},
	huxiao: {
		audio: 2,
		trigger: { source: "damageSource" },
		forced: true,
		filter(event, player) {
			if (event._notrigger.includes(event.player) || !event.player.isIn()) {
				return false;
			}
			return event.hasNature("fire");
		},
		logTarget: "player",
		async content(event, trigger, player) {
			if (!player.storage.huxiao3) {
				player.storage.huxiao3 = [];
			}
			player.storage.huxiao3.add(trigger.player);
			trigger.player.draw();
			player.addTempSkill("huxiao3");
		},
	},
	huxiao3: {
		onremove: true,
		mark: true,
		intro: {
			content: "players",
		},
		mod: {
			cardUsableTarget(card, player, target) {
				if (player.storage.huxiao3 && player.storage.huxiao3.includes(target)) {
					return true;
				}
			},
		},
	},
};

export const translate = {
	guanyinping: "关银屏",
	huxiao: "虎啸",
	huxiao3: "虎啸",
	xueji: "雪恨",
	wuji: "武继",
	wuji_info: `觉醒技，结束阶段开始时，若你于此回合内造成过3点或更多伤害，你加1点体力上限并回复1点体力，失去${get.poptip("huxiao")}，然后从场上、牌堆或弃牌堆中获得【青龙偃月刀】。`,
	xueji_info: "出牌阶段限一次，你可以弃置一张红色牌，然后选择至多X名角色，横置这些角色并对其中一名角色造成1点火焰伤害。（X为你已损失的体力值且至少为1）。",
	huxiao_info: "锁定技，当你造成火焰伤害后，你令受伤角色摸一张牌，然后你于此回合内对其使用牌没有次数限制。",
	xueji_old: "血祭",
	xueji_old_info: "出牌阶段限一次，你可以弃置一张红色牌并对攻击范围内的至多X名角色各造成1点伤害（X为你已损失的体力值），然后这些角色各摸一张牌。",
	oldhuxiao: "虎啸",
	oldhuxiao_info: "锁定技，当你使用的【杀】被【闪】抵消后，你令此【杀】不计入使用次数。",
	oldwuji: "武继",
	oldwuji_info: `觉醒技，结束阶段，若你本回合造成了3点或更多伤害，你加1点体力上限并回复1点体力，并失去技能${get.poptip("oldhuxiao")}。`,
	"#huxiao1": "大仇未报，还不能放弃！",
	"#huxiao2": "虎父无犬女！",
	"#xueji1": "这炽热的鲜血，父亲，你可感觉得到？",
	"#xueji2": "取你首级，祭先父之灵！",
	"#wuji1": "我感受到了，父亲的力量。",
	"#wuji2": "我也要像父亲那样坚强。",
	"#guanyinping:die": "父亲，你来救我了吗……",
};

export const characterTitle = {
	guanyinping: "将门虎女",
};

export const characterIntro = {
	guanyinping: "河东解县（今山西运城）人，美髯公关羽之女。因在关羽的四个子女中排行第三，故又被称作“关三小姐”、“关氏三姐”或“关羽三小姐”。传说她是赵云的弟子、并随同诸葛亮平定南蛮。",
};

export const rank = "b";

export const rarity = "rare";
