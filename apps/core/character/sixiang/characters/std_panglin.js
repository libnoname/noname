import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	std_panglin: {
		sex: "male",
		group: "shu",
		hp: 3,
		skills: ["stdzhuying", "stdzhongshi"],
	},
};

export const skill = {
	//庞林
	stdzhuying: {
		trigger: { global: "damageBegin3" },
		filter(event, player) {
			return event.player != player && !event.hasNature() && !event.player.isLinked();
		},
		check(event, player) {
			return get.effect(event.player, { name: "tiesuo" }, player, player) > 0;
		},
		logTarget: "player",
		async content(event, trigger, player) {
			const target = trigger.player;
			await target.link(true);
		},
	},
	stdzhongshi: {
		forced: true,
		trigger: { source: "damageBegin1" },
		filter(event, player) {
			return player.isLinked() != event.player.isLinked();
		},
		logTarget: "player",
		async content(event, trigger, player) {
			trigger.num++;
		},
	},
};

export const translate = {
	std_panglin: "标庞林",
	std_panglin_prefix: "标",
	stdzhuying: "驻营",
	stdzhongshi: "忠事",
	stdzhuying_info: "当其他角色受到非属性伤害时，若其未横置，你可以令其横置。",
	stdzhongshi_info: "锁定技，你横置/未横置时对未横置/横置角色造成伤害时，此伤害+1。",
};

export const characterTitle = {
	std_panglin: "随军御敌",
};

export const rank = "bm";

export const rarity = "rare";
