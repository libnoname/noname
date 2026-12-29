import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	xusheng: {
		sex: "male",
		group: "wu",
		hp: 4,
		skills: ["xinpojun"],
	},
};

export const skill = {
	xinpojun: {
		trigger: { player: "useCardToPlayered" },
		filter(event, player) {
			return event.card.name == "sha" && player.isPhaseUsing() && event.target.hp > 0 && event.target.countCards("he") > 0;
		},
		audio: "pojun",
		async cost(event, trigger, player) {
			event.result = await player
				.choosePlayerCard({
					prompt: get.prompt("xinpojun", trigger.target),
					target: trigger.target,
					selectButton: [1, Math.min(trigger.target.countCards("he"), trigger.target.hp)],
					allowChooseAll: true,
				})
				.set("forceAuto", true)
				.forResult();

			event.result.cards = event.result.links;
		},
		logTarget(event) {
			return event?.target;
		},
		async content(event, trigger, player) {
			const target = trigger.target;
			await target.addToExpansion({
				cards: event.cards,
				source: target,
				animate: "giveAuto",
				gaintag: ["xinpojun2"],
			});
			target.addSkill("xinpojun2");
		},
		ai: {
			unequip_ai: true,
			directHit_ai: true,
			skillTagFilter(player, tag, arg) {
				if (get.attitude(player, arg.target) > 0 || !player.isPhaseUsing()) {
					return false;
				}
				if (tag == "directHit_ai") {
					return arg.target.hp >= Math.max(1, arg.target.countCards("h") - 1);
				}
				if (arg && arg.name == "sha" && arg.target.getEquip(2)) {
					return true;
				}
				return false;
			},
		},
	},
	xinpojun2: {
		trigger: { global: "phaseEnd" },
		forced: true,
		popup: false,
		charlotte: true,
		sourceSkill: "xinpojun",
		filter(event, player) {
			return player.getExpansions("xinpojun2").length > 0;
		},
		async content(event, trigger, player) {
			const cards = player.getExpansions("xinpojun2");
			await player.gain({
				cards,
				animate: "draw",
			});
			game.log(player, "收回了" + get.cnNumber(cards.length) + "张“破军”牌");
			player.removeSkill("xinpojun2");
		},
		intro: {
			markcount: "expansion",
			mark(dialog, storage, player) {
				var cards = player.getExpansions("xinpojun2");
				if (player.isUnderControl(true)) {
					dialog.addAuto(cards);
				} else {
					return "共有" + get.cnNumber(cards.length) + "张牌";
				}
			},
		},
	},
	pojun: {
		audio: 2,
		trigger: { source: "damageSource" },
		check(event, player) {
			if (event.player.isTurnedOver()) {
				return get.attitude(player, event.player) > 0;
			}
			if (event.player.hp < 3) {
				return get.attitude(player, event.player) < 0;
			}
			return get.attitude(player, event.player) > 0;
		},
		filter(event) {
			if (event._notrigger.includes(event.player)) {
				return false;
			}
			return event.card && event.card.name == "sha" && event.player.isIn();
		},
		logTarget: "player",
		async content(event, trigger, player) {
			await trigger.player.draw(Math.min(5, trigger.player.hp));
			await trigger.player.turnOver();
		},
	},
};

export const translate = {
	xusheng: "徐盛",
	xinpojun: "破军",
	xinpojun2: "破军",
	xinpojun_info: "当你于出牌阶段内使用【杀】指定一个目标后，你可以将其至多X张牌扣置于该角色的武将牌旁（X为其体力值）。若如此做，当前回合结束后，该角色获得其武将牌旁的所有牌。",
	pojun: "破军",
	pojun_info: "当你使用【杀】造成伤害后，你可以令受伤角色摸X张牌，然后其翻面（X为该角色的体力值且至多为5）。",
	"#pojun1": "大军在此！汝等休想前进一步！",
	"#pojun2": "敬请，养精蓄锐！",
	"#xusheng:die": "盛不能奋身出命，不亦辱乎……",
};

export const characterTitle = {
	xusheng: "江东的铁壁",
};

export const characterIntro = {
	xusheng: "字文向，琅邪莒县人。三国时期吴将。徐盛最初因讨伐山贼有功而被加为中郎将，后于濡须口之战中表现出色，得到孙权的赞赏。魏文帝曹丕伐吴时，徐盛以疑城之计退去魏军。",
};

export const rank = "c";

export const rarity = "junk";
