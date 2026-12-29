import { lib, game, ui, get, ai, _status } from "noname";

export const character = {
	liuyu: {
		sex: "male",
		group: "qun",
		hp: 2,
		skills: ["zhige", "zongzuo", "twchongwang"],
		isZhugong: true,
	},
};

export const skill = {
	zongzuo: {
		trigger: {
			global: "phaseBefore",
			player: "enterGame",
		},
		forced: true,
		audio: 2,
		filter(event, player) {
			return event.name != "phase" || game.phaseNumber == 0;
		},
		async content(event, trigger, player) {
			const num = game.countGroup();
			await player.gainMaxHp({ num });
			await player.recover({ num });
			//player.update();
		},
		group: "zongzuo_lose",
		subSkill: {
			lose: {
				trigger: { global: "dieAfter" },
				forced: true,
				audio: "zongzuo",
				filter(event, player) {
					if (!lib.group.includes(event.player.group)) {
						return false;
					}
					if (
						game.hasPlayer(function (current) {
							return current.group == event.player.group;
						})
					) {
						return false;
					}
					return true;
				},
				async content(event, trigger, player) {
					await player.loseMaxHp();
				},
			},
		},
	},
	zhige: {
		enable: "phaseUse",
		usable: 1,
		audio: 2,
		filter(event, player) {
			return player.countCards("h") > player.hp;
		},
		filterTarget(card, player, target) {
			return player !== target && target.inRange(player);
		},
		async content(event, trigger, player) {
			const { target } = event;
			let result;
			result = await target
				.chooseToUse({
					prompt: `止戈：使用一张杀，或将装备区里的一张牌交给${get.translation(player)}`,
					filterCard: get.filter({ name: "sha" }),
				})
				.forResult();
			if (result.bool || !target.countCards("e")) {
				return;
			}

			result = await target
				.chooseCard({
					prompt: `将装备区里的一张牌交给${get.translation(player)}`,
					position: "e",
					forced: true,
				})
				.forResult();
			if (result.bool && result.cards?.length) {
				await target.give(result.cards, player);
			}
		},
		ai: {
			expose: 0.2,
			order: 5,
			result: {
				target: -1,
				player(player, target) {
					if (target.countCards("h") == 0) {
						return 0;
					}
					if (target.countCards("h") == 1) {
						return -0.1;
					}
					if (player.hp <= 2) {
						return -2;
					}
					if (player.countCards("h", "shan") == 0) {
						return -1;
					}
					return -0.5;
				},
			},
		},
	},
};

export const translate = {
	liuyu: "刘虞",
	zhige: "止戈",
	zhige_info: "出牌阶段限一次，若你的手牌数大于你的体力值，你可以选择攻击范围内含有你的一名其他角色，其选择一项：1.使用一张【杀】；2.将装备区里的一张牌交给你。",
	zongzuo: "宗祚",
	zongzuo_info: "锁定技，游戏的第一个回合开始前，你加X点体力上限并回复X点体力（X为全场势力数）；当一名角色死亡后，若没有与其势力相同的角色，你减1点体力上限。",
	"#zhige1": "天下和而平乱，神器宁而止戈。",
	"#zhige2": "刀兵纷争既止，国运福祚绵长。",
	"#zongzuo1": "尽死生之力，保大厦不倾。",
	"#zongzuo2": "乾坤倒，黎民苦，高祖后，岂任之？",
	"#liuyu:die": "怀柔之计，终非良策……",
};

export const characterTitle = {
	liuyu: "甘棠永固",
};

export const characterIntro = {
	liuyu: "伯安，幽州牧，汉室宗亲。在幽州两度任职，颇有威望。张纯、张举叛乱，刘虞恩威并施将其平定，又鼓励农商，大大改善了当地经济民生，青徐二州流民纷纷前来避难。后坚拒袁绍等人立其为帝的请求，派兵迎接献帝，却为袁术所扣，并因此事激化了与公孙瓒的矛盾，最终被击败，为其所害。",
};

export const rank = "c";

export const rarity = "junk";
