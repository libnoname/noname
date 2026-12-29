import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	ol_liubiao: {
		sex: "male",
		group: "qun",
		hp: 3,
		skills: ["olzishou", "olzongshi"],
	},
};

export const skill = {
	//OL界刘表（袁术
	olzishou: {
		audio: 2,
		trigger: { player: "phaseDrawBegin2" },
		filter(event, player) {
			return !event.numFixed;
		},
		check(event, player) {
			return (
				player.countCards("h") <= (player.hasSkill("olzongshi") ? player.maxHp : player.hp - 2) ||
				player.skipList.includes("phaseUse") ||
				!player.countCards("h", function (card) {
					return get.tag(card, "damage") && player.hasUseTarget(card);
				})
			);
		},
		async content(event, trigger, player) {
			trigger.num += game.countGroup();
			player
				.when("phaseJieshuBegin")
				.filter(evt => evt.getParent() == trigger.getParent())
				.step(async () => {
					if (player.hasHistory("useCard", evtx => get.is.damageCard(evtx.card)) && player.countDiscardableCards(player, "he")) {
						await player.chooseToDiscard("he", game.countGroup(), true);
					}
				});
		},
		ai: { threaten: 1.5 },
	},
	olzongshi: {
		mod: {
			maxHandcard(player, num) {
				return num + game.countGroup();
			},
		},
		audio: 2,
		trigger: {
			player: "damageBegin4",
		},
		filter(event, player) {
			const source = event.source;
			if (!source || source == player || !source.isIn()) {
				return false;
			}
			return !player.getStorage("olzongshi_record").includes(source.group);
		},
		forced: true,
		logTarget: "source",
		async content(event, trigger, player) {
			const target = trigger.source;
			trigger.cancel();
			player.addSkill("olzongshi_record");
			player.markAuto("olzongshi_record", [target.group]);
			if (player.countGainableCards(target, "hej")) {
				await target.gainPlayerCard(player, "hej", true);
			}
		},
		ai: {
			filterDamage: true,
			skillTagFilter(player, tag, arg) {
				if (arg && arg.player && player.getStorage("olzongshi_record").includes(arg.player.group)) {
					return true;
				}
				return false;
			},
		},
		subSkill: {
			record: {
				charlotte: true,
				intro: {
					content: (storage, player) => `已记录势力：${get.translation(storage)}`,
				},
			},
		},
	},
};

export const translate = {
	ol_liubiao: "OL界刘表",
	ol_liubiao_prefix: "OL界",
	olzishou: "自守",
	olzishou_info: "摸牌阶段，你可以多摸X张牌，你以此法摸牌的结束阶段，若你本回合使用过伤害牌，你弃置X张牌（X为全场势力数）。",
	olzongshi: "宗室",
	olzongshi_info: "锁定技。①你的手牌上限+X（X为全场势力数）。②每种势力限一次，当其他角色对你造成伤害时，你防止此伤害并令其获得你区域内一张牌。",
	"#olzishou1": "九州烽烟起，此地犹姓刘。",
	"#olzishou2": "守一方水土，定乱世太平。",
	"#olzongshi1": "非刘姓者，不可为王。",
	"#olzongshi2": "万千志士，皆为一姓天下。",
	"#ol_liubiao:die": "乱世无义，尽是失德之徒。",
};

export const characterTitle = {
	ol_liubiao: "儁才秀拔",
};

export const rank = "am";

export const rarity = "epic";
