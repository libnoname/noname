import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	zhangliao: {
		sex: "male",
		group: "wei",
		hp: 4,
		skills: ["tuxi"],
	},
};

export const skill = {
	tuxi: {
		audio: 2,
		trigger: { player: "phaseDrawBegin1" },
		filter(event, player) {
			return !event.numFixed;
		},
		async cost(event, trigger, player) {
			let num = game.countPlayer(current => current !== player && get.attitude(player, current) <= 0 && current.hasCards("h"));
			let check = num >= 2;
			event.result = await player
				.chooseTarget({
					prompt: get.prompt(event.skill),
					prompt2: "获得其他一至两名角色的各一张手牌",
					filterTarget(card, player, target) {
						return player !== target && target.hasCards("h");
					},
					selectTarget: [1, 2],
					ai(target) {
						const { player, aicheck } = get.event();
						if (!aicheck) {
							return 0;
						}
						const att = get.attitude(player, target);
						if (target.hasSkill("tuntian")) {
							return att / 10;
						}
						return 1 - att;
					},
				})
				.set("aicheck", check)
				.forResult();
		},
		async content(event, trigger, player) {
			await player.gainMultiple(event.targets);
			trigger.changeToZero();
			await game.delay();
		},
		ai: {
			threaten: 2,
			expose: 0.3,
		},
	},
};

export const translate = {
	zhangliao: "张辽",
	tuxi: "突袭",
	tuxi_info: "摸牌阶段，你可以改为获得至多两名其他角色的各一张手牌。",
	"#tuxi1": "哼，没想到吧！",
	"#tuxi2": "拿来吧！",
	"#zhangliao:die": "真的没想到……",
};

export const characterTitle = {
	zhangliao: "前将军",
};

export const characterIntro = {
	zhangliao: "字文远，魏雁门马邑人。官至前将军、征东将军、晋阳侯。武功高强，又谋略过人，多次建立奇功，以800人突袭孙权十万大军，皆望风披靡。",
};

export const rank = "c";

export const rarity = "rare";
