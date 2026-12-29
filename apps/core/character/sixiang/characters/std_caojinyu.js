import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	std_caojinyu: {
		sex: "female",
		group: "wei",
		hp: 3,
		skills: ["stdyuqi", "stdshanshen"],
	},
};

export const skill = {
	//曹金玉
	stdyuqi: {
		audio: "yuqi",
		trigger: {
			global: ["damageEnd"],
		},
		filter(event, player) {
			return get.distance(event.player, player) <= player.getHp() && event.player.isIn();
		},
		logTarget: "player",
		check(event, player) {
			return get.effect(event.player, { name: "draw" }, player, player) > 0;
		},
		async content(event, trigger, player) {
			await event.targets[0].draw();
		},
	},
	stdshanshen: {
		audio: "shanshen",
		trigger: {
			global: ["die"],
		},
		filter(event, player) {
			return !event.reserveOut && event.reason?.source != player && player.isDamaged();
		},
		logTarget: "player",
		check: () => true,
		async content(event, trigger, player) {
			await player.recover();
		},
	},
};

export const translate = {
	std_caojinyu_prefix: "标",
	std_caojinyu: "标曹金玉",
	stdyuqi: "隅泣",
	stdyuqi_info: "与你距离小于等于你当前体力的角色受到伤害后，你可以令其摸一张牌。",
	stdshanshen: "善身",
	stdshanshen_info: "当一名角色死亡时，若伤害来源不是你，你可以回复1点体力。",
};

export const rank = "bp";
