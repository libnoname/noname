import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	diaochan: {
		sex: "female",
		group: "qun",
		hp: 3,
		skills: ["lijian", "biyue"],
		names: "null|null",
	},
};

export const skill = {
	lijian: {
		audio: 2,
		audioname: ["re_diaochan"],
		enable: "phaseUse",
		usable: 1,
		filter(event, player) {
			return game.countPlayer(current => current !== player && current.hasSex("male")) > 1;
		},
		check(card) {
			return 10 - get.value(card);
		},
		filterCard: true,
		position: "he",
		filterTarget(card, player, target) {
			if (player === target) {
				return false;
			}
			if (!target.hasSex("male")) {
				return false;
			}
			if (ui.selected.targets.length === 1) {
				return target.canUse({ name: "juedou" }, ui.selected.targets[0]);
			}
			return true;
		},
		targetprompt: ["先出杀", "后出杀"],
		selectTarget: 2,
		multitarget: true,
		async content(event, trigger, player) {
			const next = event.targets[1]
				.useCard({
					card: get.autoViewAs({ name: "juedou", isCard: true }),
					targets: [event.targets[0]],
					nowuxie: true,
					noai: true,
				})
				.set("animate", false);
			await game.delay(0.5);
			return next;
		},
		ai: {
			order: 8,
			result: {
				target(player, target) {
					if (ui.selected.targets.length === 0) {
						return -3;
					} else {
						return get.effect(target, { name: "juedou" }, ui.selected.targets[0], target);
					}
				},
			},
			expose: 0.4,
			threaten: 3,
		},
	},
	biyue: {
		audio: 2,
		trigger: { player: "phaseJieshuBegin" },
		frequent: true,
		preHidden: true,
		async content(event, trigger, player) {
			player.draw();
		},
	},
};

export const translate = {
	diaochan: "貂蝉",
	lijian: "离间",
	biyue: "闭月",
	lijian_info: "出牌阶段限一次，你可以弃置一张牌，视为一名男性角色对另一名男性角色使用一张【决斗】（不可被【无懈可击】响应）。",
	biyue_info: "结束阶段，你可以摸一张牌。",
	"#lijian1": "嗯呵呵~~呵呵~~",
	"#lijian2": "夫君，你要替妾身做主啊……",
	"#biyue1": "失礼了~",
	"#biyue2": "羡慕吧~",
	"#diaochan:die": "父亲大人，对不起……",
};

export const characterTitle = {
	diaochan: "绝世的舞姬",
};

export const characterIntro = {
	diaochan: "中国古代四大美女之一，有闭月羞花之貌。司徒王允之义女，由王允授意施行连环计，离间董卓、吕布，借布手除卓。后貂蝉成为吕布的妾。",
};

export const rank = "c";

export const rarity = "junk";
