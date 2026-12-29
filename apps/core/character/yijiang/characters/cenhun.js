import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	cenhun: {
		sex: "male",
		group: "wu",
		hp: 4,
		skills: ["jishe", "lianhuo"],
	},
};

export const skill = {
	jishe: {
		audio: 2,
		enable: "phaseUse",
		filter(event, player) {
			return player.getHandcardLimit() > 0;
		},
		usable: 20,
		locked: false,
		delay: false,
		async content(event, trigger, player) {
			await player.draw({ nodelay: true });
			player.addTempSkill("jishe2");
			player.addMark("jishe2", 1, false);
		},
		ai: {
			order: 10,
			result: {
				player(player) {
					if (!player.needsToDiscard(1)) {
						return 1;
					}
					return 0;
				},
			},
		},
		group: ["jishe3"],
	},
	jishe2: {
		mod: {
			maxHandcard(player, num) {
				return num - player.countMark("jishe2");
			},
		},
		onremove: true,
		charlotte: true,
		marktext: "奢",
		intro: { content: "手牌上限-#" },
	},
	jishe3: {
		audio: "jishe",
		trigger: { player: "phaseJieshuBegin" },
		sourceSkill: "jishe",
		filter(event, player) {
			if (player.countCards("h")) {
				return false;
			}
			return game.hasPlayer(current => !current.isLinked());
		},
		async cost(event, trigger, player) {
			const num = game.countPlayer(current => !current.isLinked());
			event.result = await player
				.chooseTarget({
					prompt: get.prompt("jishe"),
					prompt2: `横置至多${get.cnNumber(Math.min(num, player.hp))}名未横置的角色`,
					filterTarget(card, player, target) {
						return !target.isLinked();
					},
					selectTarget: [1, Math.min(num, player.hp)],
					ai(target) {
						return -get.attitude(get.player(), target);
					},
				})
				.forResult();
		},
		logTarget: "targets",
		async content(event, trigger, player) {
			await game.doAsyncInOrder(event.targets, target => target.link());
		},
		ai: {
			expose: 0.3,
		},
	},
	lianhuo: {
		audio: 2,
		trigger: { player: "damageBegin3" },
		forced: true,
		filter(event, player) {
			return player.isLinked() && event.notLink() && event.hasNature("fire");
		},
		async content(event, trigger, player) {
			trigger.num++;
		},
		ai: {
			neg: true,
		},
	},
};

export const translate = {
	cenhun: "岑昏",
	jishe: "极奢",
	jishe2: "极奢",
	jishe_info: "①出牌阶段限20次，若你的手牌上限大于0，你可以摸一张牌，然后你本回合的手牌上限-1。②结束阶段开始时，若你没有手牌，则你可以横置至多X名角色的武将牌（X为你的体力值）。",
	lianhuo: "链祸",
	lianhuo_info: "锁定技，当你受到火焰伤害时，若你的武将牌处于横置状态且此伤害不为连环伤害，则此伤害+1。",
	"#jishe1": "孙吴正当盛世，兴些土木又何妨？",
	"#jishe2": "当再建新殿，扬我国威！",
	"#lianhuo1": "用那剩下的铁石，正好做些工事。",
	"#lianhuo2": "筑下这铁链，江东天险牢不可破！",
	"#cenhun:die": "我为主上出过力！！！呃啊！",
};

export const characterTitle = {
	cenhun: "伐梁倾瓴",
};

export const characterIntro = {
	cenhun: "岑昏为宦官，官列中常侍，孙皓即位后得到宠幸。280年，晋龙骧将军王濬率军伐吴，岑昏建议以铁锁链封锁长江，阻挡晋军进攻。王濬以火船烧锁链破其计，沿途东吴将士或死或降。群臣上奏东吴衰败之因在于岑昏，将他与蜀汉的黄皓并列为误国之奸臣。",
};

export const rank = "bp";

export const rarity = "epic";
