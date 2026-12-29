import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	key_noda: {
		sex: "male",
		group: "key",
		hp: 4,
		skills: ["noda_fengcheng", "noda_xunxin"],
		names: "野田|null",
	},
};

export const skill = {
	//野田
	noda_fengcheng: {
		audio: 2,
		trigger: {
			player: "gainAfter",
		},
		forced: true,
		filter(event, player) {
			return get.itemtype(event.source) == "player" && event.bySelf != true;
		},
		check(event, player) {
			return get.attitude(player, event.source) > 0;
		},
		logTarget: "source",
		async content(event, trigger, player) {
			await trigger.source.draw();
		},
		ai: {
			combo: "noda_xunxin",
			halfneg: true,
		},
	},
	noda_xunxin: {
		audio: 2,
		enable: "phaseUse",
		usable(skill, player) {
			return player.hp;
		},
		filter(event, player) {
			return game.hasPlayer(target => lib.skill.noda_xunxin.filterTarget(null, player, target));
		},
		viewAs: {
			name: "juedou",
			isCard: true,
		},
		filterTarget(card, player, target) {
			if (target.hp < player.hp) {
				return false;
			}
			return player.canUse({ name: "juedou" }, target);
		},
		selectCard: -1,
		filterCard: () => false,
		group: "noda_xunxin2",
	},
	noda_xunxin2: {
		trigger: { player: "juedouAfter" },
		popup: false,
		forced: true,
		filter(event, player) {
			if (event.target.isDead()) {
				return false;
			}
			return event.turn && event.turn.countCards("he") > 0;
		},
		async content(event, trigger, player) {
			const giver = trigger.turn;
			const gainner = giver == player ? trigger.target : player;
			const result = await giver.chooseCard("he", true, "交给" + get.translation(gainner) + "一张牌").forResult();
			await giver.give(result.cards, gainner);
		},
	},
};

export const translate = {
	key_noda: "野田",
	noda_fengcheng: "奉承",
	noda_fengcheng_info: "锁定技，其他角色交给你牌后，其摸一张牌。",
	noda_xunxin: "寻衅",
	noda_xunxin2: "寻衅",
	noda_xunxin_info: "出牌阶段限X次，你可以视为对一名体力值不小于你的角色使用【决斗】。若如此做，此【决斗】结算完成后，没赢的角色交给赢的角色一张牌。（X为你的体力值）",
	"#noda_xunxin1": "勝負は！？どっちの勝ちなんだ！？",
	"#noda_xunxin2": "はっ！なら…試してやろう",
	"#noda_fengcheng1": "ゆりっぺ…俺はお前のそばでお前を守りたい",
	"#noda_fengcheng2": "わかった…お前の言葉を信じる",
	"#key_noda:die": "噗啊啊啊啊啊啊啊——",
};

export const rank = "b";

export const rarity = "legend";
