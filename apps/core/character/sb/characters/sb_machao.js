import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	sb_machao: {
		sex: "male",
		group: "shu",
		hp: 4,
		skills: ["mashu", "sbtieji"],
	},
};

export const skill = {
	//马超
	sbtieji: {
		audio: 4,
		trigger: { player: "useCardToPlayered" },
		logTarget: "target",
		logAudio: () => 1,
		filter(event, player) {
			return player !== event.target && event.card.name === "sha" && event.target.isIn();
		},
		check(event, player) {
			return get.attitude(player, event.target) < 0;
		},
		async content(event, trigger, player) {
			const target = trigger.target;
			event.target = target;
			target.addTempSkill("fengyin");
			trigger.directHit.add(target);
			const result = await player
				.chooseToDuiben(target)
				.set("title", "谋弈")
				.set("namelist", ["出阵迎战", "拱卫中军", "直取敌营", "扰阵疲敌"])
				.set("translationList", [`以防止${get.translation(player)}摸两张牌`, `以防止${get.translation(player)}获得你一张牌`, `若成功，你获得${get.translation(target)}一张牌`, `若成功，你摸两张牌`])
				.set("ai", button => {
					const source = get.event().getParent().player;
					const target = get.event().getParent().target;
					if (!target.countCards("he") && button.link[2] === "db_def2") {
						return 10;
					}
					if (!target.countCards("he") && get.attitude(target, source) <= 0 && button.link[2] === "db_atk1") {
						return 10;
					}
					return 1 + Math.random();
				})
				.forResult();
			if (!result.bool) {
				return;
			}
			if (result.player === "db_def1") {
				await player.gainPlayerCard({ target, position: "he", forced: true });
				return;
			}
			await player.draw(2);
		},
		ai: {
			ignoreSkill: true,
			skillTagFilter(player, tag, arg) {
				if (tag === "directHit_ai") {
					return arg?.target && get.attitude(player, arg.target) <= 0;
				}
				if (!arg || arg.isLink || !arg.card || arg.card.name !== "sha") {
					return false;
				}
				if (!arg.target || get.attitude(player, arg.target) >= 0) {
					return false;
				}
				if (!arg.skill || !lib.skill[arg.skill] || lib.skill[arg.skill].charlotte || lib.skill[arg.skill].persevereSkill || get.is.locked(arg.skill) || !arg.target.getSkills(true, false).includes(arg.skill)) {
					return false;
				}
			},
			directHit_ai: true,
		},
		subSkill: {
			true1: {
				audio: "sbtieji2.mp3",
			},
			true2: {
				audio: "sbtieji3.mp3",
			},
			false: {
				audio: "sbtieji4.mp3",
			},
		},
	},
};

export const translate = {
	sb_machao_prefix: "谋",
	sb_machao: "谋马超",
	sbtieji: "铁骑",
	sbtieji_info: "当你使用【杀】指定其他角色为目标后，你可以令目标角色不能响应此【杀】，且其所有非锁定技失效直到回合结束。然后你与其进行谋弈。若你赢，且你选择的选项为：“直取敌营”，则你获得其一张牌；“扰阵疲敌”，你摸两张牌。",
	"#sbtieji1": "厉马秣兵，只待今日！",
	"#sbtieji2": "敌军防备空虚，出击直取敌营！",
	"#sbtieji3": "敌军早有防备，先行扰阵疲敌！",
	"#sbtieji4": "全军速撤回营，以期再觅良机！",
	"#sb_machao:die": "父亲！不能为汝报仇雪恨矣……",
};

export const characterTitle = {
	sb_machao: "阻戎负勇",
};

export const rank = "b";

export const rarity = "rare";
