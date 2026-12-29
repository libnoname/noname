import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	sunshangxiang: {
		sex: "female",
		group: "wu",
		hp: 3,
		skills: ["xiaoji", "jieyin"],
	},
};

export const skill = {
	xiaoji: {
		audio: 2,
		audioname: ["sp_sunshangxiang", "re_sunshangxiang"],
		trigger: {
			player: "loseAfter",
			global: ["equipAfter", "addJudgeAfter", "gainAfter", "loseAsyncAfter", "addToExpansionAfter"],
		},
		frequent: true,
		getIndex(event, player) {
			const evt = event.getl(player);
			if (evt?.player === player && evt.es) {
				return evt.es.length;
			}
			return false;
		},
		async content(event, trigger, player) {
			await player.draw(2);
		},
		ai: {
			noe: true,
			reverseEquip: true,
			effect: {
				target(card, player, target, current) {
					if (get.type(card) == "equip" && !get.cardtag(card, "gifts")) {
						return [1, 3];
					}
				},
			},
		},
	},
	jieyin: {
		audio: 2,
		enable: "phaseUse",
		filterCard: true,
		usable: 1,
		selectCard: 2,
		check(card) {
			const player = get.owner(card);
			if (player == null) {
				return 0;
			}
			if (player.countCards("h") > player.hp) {
				return 8 - get.value(card);
			}
			if (player.hp < player.maxHp) {
				return 6 - get.value(card);
			}
			return 4 - get.value(card);
		},
		filterTarget(card, player, target) {
			if (!target.hasSex("male")) {
				return false;
			}
			if (target.hp >= target.maxHp) {
				return false;
			}
			if (target === player) {
				return false;
			}
			return true;
		},
		async content(event, trigger, player) {
			await player.recover();
			await event.target.recover();
		},
		ai: {
			order: 5.5,
			result: {
				player(player) {
					if (player.hp < player.maxHp) {
						return 4;
					}
					if (player.countCards("h") > player.hp) {
						return 0;
					}
					return -1;
				},
				target: 4,
			},
			threaten: 2,
		},
	},
};

export const translate = {
	sunshangxiang: "孙尚香",
	xiaoji: "枭姬",
	jieyin: "结姻",
	xiaoji_info: "当你失去一张装备区内的牌后，你可以摸两张牌。",
	jieyin_info: "出牌阶段限一次，你可以弃置两张手牌并选择一名已经受伤的男性角色。你与其各回复1点体力。",
	"#xiaoji1": "哼！",
	"#xiaoji2": "看我的厉害！",
	"#jieyin1": "夫君，身体要紧。",
	"#jieyin2": "他好，我也好。",
	"#sunshangxiang:die": "不！还不可以死！",
};

export const characterTitle = {
	sunshangxiang: "弓腰姬",
};

export const characterIntro = {
	sunshangxiang: "孙夫人，乃孙权之妹。刘备定荆州，孙权进妹与其结姻，重固盟好。孙夫人才捷刚猛，有诸兄之风。后人为其立庙，号曰“枭姬庙”。",
};

export const rank = "c";

export const rarity = "junk";
