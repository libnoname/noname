import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	yuanhuan: {
		sex: "male",
		group: "wei",
		hp: 3,
		skills: ["qingjue", "fengjie"],
	},
};

export const skill = {
	//袁涣
	qingjue: {
		audio: 2,
		trigger: { global: "useCardToPlayer" },
		logTarget: "player",
		round: 1,
		filter(event, player) {
			return event.player !== player && event.target !== player && event.player !== event.target && event.player.hp > event.target.hp && event.targets.length === 1 && event.player.hasCards("h") && !event.target.isDying() && !event.player.hasSkillTag("noCompareTarget") && !player.hasSkillTag("noCompareSource");
		},
		check(event, player) {
			const target = event.target;
			const source = event.player;
			const eff1 = get.effect(target, event.card, source, player);
			if (eff1 >= 0) {
				return false;
			}
			const eff2 = get.effect(player, event.card, source, player);
			if (eff2 >= 0) {
				return true;
			}
			if (eff2 > eff1 / 3) {
				return player.hasCard(card => (card.number >= 9 && get.value(card) <= 5) || get.value(card) <= 3);
			}
			if (eff2 > eff1 / 2) {
				return player.hasCard(card => card.number > 10 && get.value(card) <= 5);
			}
			return player.hasCard(card => card.number > 11 && get.value(card) <= 5);
		},
		async content(event, trigger, player) {
			await player.draw();
			if (!player.canCompare(trigger.player)) {
				return;
			}
			const result = await player.chooseToCompare(trigger.player).forResult();
			trigger.targets.remove(trigger.target);
			trigger.getParent()?.triggeredTargets1.remove(trigger.target);
			trigger.untrigger();
			if (!result.bool) {
				trigger.targets.push(player);
			}
		},
	},
	fengjie: {
		audio: 2,
		trigger: { player: "phaseZhunbeiBegin" },
		forced: true,
		filter(event, player) {
			return game.hasPlayer(current => current !== player);
		},
		async content(event, trigger, player) {
			const result = await player
				.chooseTarget({
					prompt: "请选择【奉节】的目标",
					prompt2: "选择一名其他角色并获得如下效果直到你下回合开始：一名角色的结束阶段开始时，你将手牌摸至（至多摸至四张）或弃置至与其体力值相等。",
					filterTarget: lib.filter.notMe,
					forced: true,
					ai(target) {
						return (target.hp - player.countCards("h")) / get.threaten(target);
					},
				})
				.forResult();
			if (!result.bool || !result.targets?.length) {
				return;
			}
			const target = result.targets[0];
			player.line(target, "green");
			game.log(player, "选择了", target);
			player.storage.fengjie2 = target;
			player.addTempSkill("fengjie2", { player: "phaseBegin" });
			await game.delayx();
		},
	},
	fengjie2: {
		audio: "fengjie",
		trigger: { global: "phaseJieshuBegin" },
		forced: true,
		charlotte: true,
		onremove: true,
		sourceSkill: "fengjie",
		filter(event, player) {
			if (!player.storage.fengjie2 || !player.storage.fengjie2.isIn()) {
				return false;
			}
			const num1 = player.countCards("h");
			const num2 = player.storage.fengjie2.hp;
			return num1 !== num2;
		},
		logTarget(event, player) {
			return player?.storage.fengjie2;
		},
		async content(event, trigger, player) {
			const num1 = player.countCards("h");
			const num2 = player.storage.fengjie2.hp;
			if (num1 > num2) {
				await player.chooseToDiscard({
					selectCard: num1 - num2,
					position: "h",
					forced: true,
					allowChooseAll: true,
				});
				return;
			}
			await player.drawTo(Math.min(4, num2));
		},
	},
};

export const translate = {
	yuanhuan: "袁涣",
	qingjue: "请决",
	qingjue_info: "每轮限一次。当有其他角色A使用牌指定另一名体力值小于A且不处于濒死状态的其他角色B为唯一目标时，你可以摸一张牌，然后与A拼点。若你赢，你取消此目标。若你没赢，你将此牌的目标改为自己。",
	fengjie: "奉节",
	fengjie2: "奉节",
	fengjie_info: "锁定技，准备阶段开始时，你选择一名其他角色并获得如下效果直到你下回合开始：一名角色的结束阶段开始时，你将手牌摸至（至多摸至四张）或弃置至与其体力值相等。",
	"#qingjue1": "兵者，凶器也，宜不得已而用之。",
	"#qingjue2": "鼓之以道德，征之以仁义，才可得百姓之心。",
	"#fengjie1": "见贤思齐，内自省也。",
	"#fengjie2": "立本于道，置身于正。",
	"#yuanhuan:die": "乱世之中，有礼无用啊……",
};

export const characterTitle = {
	yuanhuan: "随车致雨",
};

export const characterIntro = {
	yuanhuan: "袁涣，字曜卿，陈郡扶乐（今河南省周口市太康县）人。东汉末年官员，出身陈郡袁氏，为东汉司徒袁滂之子。袁涣早年曾任郡功曹，后被公府征辟，相继被举为高第、秀才。汉末战乱时，袁涣流寓江淮一带，初为袁术所用，后投吕布。建安三年（198年），曹操率兵剿灭了吕布，袁涣又转投曹操，拜沛南部都尉，后又任谏议大夫、郎中令等职，在任上尽心尽责，以敢谏直言称名。袁涣恕思而后行，外表温柔而内心能断，处危难则勇气极大。汉末三国时期，唯有程昱、曹仁、袁涣三人被评价为勇冠贲育。",
};

export const rank = "d";

export const rarity = "junk";
