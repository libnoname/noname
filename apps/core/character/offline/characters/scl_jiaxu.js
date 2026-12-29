import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	scl_jiaxu: {
		sex: "male",
		group: "qun",
		hp: 3,
		skills: ["sclwansha", "reluanwu", "reweimu"],
		dieAudios: ["re_jiaxu"],
	},
};

export const skill = {
	//王战贾诩
	sclwansha: {
		audio: "rewansha",
		forced: true,
		trigger: {
			global: "dying",
		},
		filter(event, player) {
			return _status.currentPhase === player && player !== event.player;
		},
		logTarget: "player",
		async content(event, trigger, player) {
			const [target] = event.targets;
			await target.die(trigger.reason);
		},
	},
};

export const translate = {
	scl_jiaxu: "SCL贾诩",
	scl_jiaxu_prefix: "SCL",
	sclwansha: "完杀",
	sclwansha_info: "锁定技，当其他角色于你的回合内进入濒死状态时，你令其死亡。",
};

export const characterTitle = {
	scl_jiaxu: "陈筹画策",
};

export const rank = "a";

export const rarity = "legend";
