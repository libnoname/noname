import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	lisu: {
		sex: "male",
		group: "qun",
		hp: 2,
		skills: ["lslixun", "lskuizhu"],
	},
};

export const skill = {
	lslixun: {
		audio: 2,
		forced: true,
		trigger: { player: "damageBegin4" },
		marktext: "珠",
		intro: {
			name2: "珠",
			content: "共有#个“珠”",
		},
		async content(event, trigger, player) {
			trigger.cancel();
			player.addMark("lslixun", trigger.num);
		},
		group: "lslixun_fate",
	},
	lslixun_fate: {
		audio: "lslixun",
		trigger: { player: "phaseUseBegin" },
		forced: true,
		sourceSkill: "lslixun",
		filter(event, player) {
			return player.countMark("lslixun") > 0;
		},
		async content(event, trigger, player) {
			event.forceDie = true;
			_status.lslixun = player.countMark("lslixun");
			const judgeResult = await player
				.judge({
					judge: card => {
						if (get.number(card) < _status.lslixun) {
							return -_status.lslixun;
						}
						return 1;
					},
					judge2: result => result.bool,
				})
				.forResult();
			delete _status.lslixun;
			if (judgeResult.bool) {
				return;
			}

			const discardResult = await player
				.chooseToDiscard({
					selectCard: [1, player.countMark("lslixun")],
					position: "h",
					ai: lib.skill.qiangxi.check,
				})
				.forResult();
			let num = player.countMark("lslixun");
			if (discardResult.cards?.length) {
				num -= discardResult.cards.length;
			}
			if (num) {
				await player.loseHp(num);
			}
		},
	},
	lskuizhu: {
		audio: 2,
		trigger: { player: "phaseUseEnd" },
		filter(event, player) {
			return !player.isMaxHp(true);
		},
		async cost(event, trigger, player) {
			event.result = await player
				.chooseTarget({
					prompt: get.prompt2("lskuizhu"),
					filterTarget: (_card, player, target) => target !== player && target.isMaxHp(),
					ai: target => {
						const targetHandCount = Math.min(5, target.countCards("h"));
						const delta = targetHandCount - player.countCards("h");
						if (delta <= 0) {
							return 0;
						}
						if (get.attitude(player, target) < 1) {
							return false;
						}
						return target.countCards("he", card => lib.skill.zhiheng.check(card) > 0) > 1 ? delta : 0;
					},
				})
				.forResult();
		},
		async content(event, trigger, player) {
			const target = event.targets[0];
			await player.drawTo(Math.min(5, target.countCards("h")));
			if (!player.hasCards("h")) {
				return;
			}
			await target.viewHandcards(player);
			if (!target.hasCards("h")) {
				return;
			}
			const result = await target
				.chooseToDiscard({
					forced: true,
					position: "h",
					selectCard: [0, player.countCards("h")],
					prompt: `弃置至多${get.cnNumber(player.countCards("h"))}张手牌，并获得${get.translation(player)}等量的手牌`,
					allowChooseAll: true,
					ai: card => {
						if (ui.selected.cards.length > 1) {
							return -1;
						}
						return lib.skill.zhiheng.check(card);
					},
				})
				.forResult();
			let result2 = result;
			if (result.bool && result.cards?.length && player.hasGainableCards(target, "h")) {
				result2 = await target
					.gainPlayerCard({
						target: player,
						position: "h",
						forced: true,
						selectButton: result.cards.length,
						visible: true,
					})
					.forResult();
			}
			if (!result2.bool || !result2.cards || result2.cards.length <= 1) {
				return;
			}
			const forced = !(player.storage.lslixun > 0);
			const result3 = await player
				.chooseTarget({
					forced,
					prompt: `令${get.translation(target)}对其攻击范围内的一名角色造成1点伤害${forced ? "" : "，或点「取消」移去一个“珠”"}`,
					filterTarget: (_card, _player, damageTarget) => damageTarget !== target && target.inRange(damageTarget),
					ai: damageTarget => get.damageEffect(damageTarget, target, player),
				})
				.forResult();
			if (!result3.bool || !result3.targets?.length) {
				player.removeMark("lslixun", 1);
				return;
			}
			const target2 = result3.targets[0];
			player.line(target2);
			await target2.damage({ source: target });
		},
		ai: {
			expose: 0.25,
		},
	},
};

export const translate = {
	lisu: "李肃",
	lslixun: "利熏",
	lslixun_fate: "利熏",
	lslixun_info: "锁定技，当你受到伤害时，你防止此伤害，然后获得等同于伤害值的“珠”标记。出牌阶段开始时，你进行判定，若结果点数小于“珠”的数量，你弃置等同于“珠”数量的手牌（若弃牌的牌数不够，则失去剩余数量的体力值）。",
	lskuizhu: "馈珠",
	lskuizhu_info: "出牌阶段结束时，你可以选择体力值为全场最多的一名其他角色，将手牌摸至与该角色相同（最多摸至五张），然后该角色观看你的手牌，弃置任意张手牌并从观看的牌中获得等量的牌。若其得到的牌大于一张，则你选择一项：移去一个“珠”；或令其对其攻击范围内的一名角色造成1点伤害。",
	"#lslixun1": "利欲熏心，财权保命。",
	"#lslixun2": "利益当前，岂不心动？",
	"#lskuizhu1": "与君同谋，赠君金珠。",
	"#lskuizhu2": "金珠熠熠，都归将军了。",
	"#lisu:die": "金银珠宝再多，也难买命啊……",
};

export const characterTitle = {
	lisu: "魔使",
};

export const characterIntro = {
	lisu: "李肃（？－192年），五原（治今内蒙古包头西北）人。永汉三年四月，司徒王允、尚书仆射士孙瑞、卓将吕布共谋诛卓。是时，天子有疾新愈，大会未央殿。布使同郡骑都尉肃等、将亲兵十馀人，伪著卫士服守掖门。布怀诏书。卓至，肃等格卓。卓惊呼布所在。布曰“有诏”，遂杀卓，夷三族。后卓女婿中郎将牛辅典兵别屯陕，分遣校尉李傕、郭汜、张济略陈留、颍川诸县。卓死，吕布使李肃至陕，欲以诏命诛辅。辅等逆与肃战，肃败走弘农，布诛肃。",
};

export const rank = "bm";

export const rarity = "rare";
