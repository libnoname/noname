import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	key_godan: {
		sex: "male",
		group: "key",
		hp: 6,
		skills: ["godan_yuanyi", "godan_feiqu", "godan_xiaoyuan"],
		names: "松下|护驒",
	},
};

export const skill = {
	//松下五段
	godan_yuanyi: {
		trigger: { player: "phaseBegin" },
		forced: true,
		async content(event, trigger, player) {
			const num = game.roundNumber;
			if (num && typeof num == "number") {
				await player.draw(Math.min(3, num));
			}
			trigger.phaseList.splice(trigger.num, 0, `phaseUse|${event.name}`);
		},
	},
	godan_feiqu: {
		inherit: "doruji_feiqu",
	},
	godan_xiaoyuan: {
		trigger: { player: "changeHp" },
		forced: true,
		juexingji: true,
		skillAnimation: true,
		animationColor: "soil",
		filter(event, player) {
			return event.num < 0 && player.hp < 4;
		},
		async content(event, trigger, player) {
			player.awakenSkill(event.name);
			await player.loseMaxHp(3);
			await player.draw(3);
			await player.removeSkills("godan_feiqu");
		},
		ai: {
			combo: "godan_feiqu",
			halfneg: true,
		},
	},
};

export const translate = {
	key_godan: "松下护騨",
	godan_yuanyi: "远忆",
	godan_yuanyi_info: "锁定技，回合开始时，你摸X张牌并进行一个额外的出牌阶段（X为游戏轮数且至多为3）。",
	godan_feiqu: "肥躯",
	godan_feiqu_info: "锁定技，当你使用【杀】时，或你成为【杀】的目标后，你令此【杀】不可被响应。",
	godan_xiaoyuan: "消元",
	godan_xiaoyuan_info: "觉醒技，当你扣减体力时，若你的体力值小于4，则你减3点体力上限并摸三张牌，失去【肥躯】。",
};

export const rank = "am";

export const rarity = "legend";
