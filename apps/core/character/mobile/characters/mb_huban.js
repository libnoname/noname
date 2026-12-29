import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	mb_huban: {
		sex: "male",
		group: "wei",
		hp: 4,
		skills: ["mbyilie"],
	},
};

export const skill = {
	//胡班
	mbyilie: {
		audio: 3,
		trigger: { global: "phaseBefore", player: "enterGame" },
		filter(event, player) {
			return !player.storage.mbyilie2 && (event.name != "phase" || game.phaseNumber == 0);
		},
		forced: true,
		async content(event, trigger, player) {
			const { targets } = await player
				.chooseTarget(get.prompt2("mbyilie"), lib.filter.notMe, true)
				.set("ai", function (target) {
					let player = _status.event.player;
					return Math.max(1 + get.attitude(player, target) * get.threaten(target), Math.random());
				})
				.set("animate", false)
				.forResult();
			if (targets) {
				const target = targets[0];
				player.line(target, "green");
				player.storage.mbyilie2 = target;
				player.addSkill("mbyilie2");

				const func = (player, target) => {
					target.markSkillCharacter("mbyilie2", player, "义烈", `${get.translation(player)}决定追随于你`, true);
				};
				if (event.isMine()) {
					func(player, target);
				} else if (player.isOnline2()) {
					player.send(func, player, target);
				}
			}
		},
		marktext: "烈",
		intro: {
			name2: "烈",
			content: "mark",
		},
		group: "mbyilie3",
	},
	mbyilie2: {
		charlotte: true,
		audio: "mbyilie",
		trigger: { global: ["damageBegin4", "damageSource"] },
		sourceSkill: "mbyilie",
		filter(event, player, name) {
			var target = player.storage.mbyilie2;
			if (name == "damageSource") {
				return event.source == target && event.player != player && player.isDamaged();
			}
			return event.player == target && !player.countMark("mbyilie");
		},
		forced: true,
		logTarget(event, player) {
			return player.storage.mbyilie2;
		},
		async content(event, trigger, player) {
			if (event.triggername == "damageSource") {
				await player.recover();
			} else {
				event.targets[0].markSkillCharacter("mbyilie2", player, "义烈", `${get.translation(player)}决定追随于你`);
				player.addMark("mbyilie", trigger.num);
				trigger.cancel();
			}
		},
	},
	mbyilie3: {
		audio: "mbyilie",
		trigger: { player: "phaseEnd" },
		sourceSkill: "mbyilie",
		filter(event, player) {
			return player.hasMark("mbyilie");
		},
		forced: true,
		async content(event, trigger, player) {
			await player.draw();
			const num = player.countMark("mbyilie");
			if (num) {
				await player.loseHp(num);
				player.removeMark("mbyilie", num);
			}
		},
	},
};

export const translate = {
	mb_huban: "手杀胡班",
	mb_huban_prefix: "手杀",
	mbyilie: "义烈",
	mbyilie2: "义烈",
	mbyilie3: "义烈",
	mbyilie_info: "锁定技。①游戏开始时，你选择一名其他角色，然后你获得以下效果：其受到伤害时，若你没有“烈”，则你获得等同于伤害值的“烈”标记，然后防止此伤害；其对其他角色造成伤害后，你回复1点体力。②结束阶段，若你拥有“烈”标记，你摸一张牌并失去X点体力，然后移去所有“烈”（X为你拥有的“烈”标记数）。",
	"#mbyilie1": "禽兽尚且知义，而况于人乎？",
	"#mbyilie2": "班虽无名，亦有忠义在骨！",
	"#mbyilie3": "身不慕生，宁比泰山之重！",
	"#mb_huban:die": "生虽微而志不可改，位虽卑而节不可夺……",
};

export const characterTitle = {
	mb_huban: "昭义烈勇",
};

export const rank = "bm";

export const rarity = "junk";
